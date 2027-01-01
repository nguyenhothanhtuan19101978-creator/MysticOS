using System.ComponentModel;
using System.IO.Pipes;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;

namespace MysticOS.WindowsSupervisor;

internal sealed class WindowsDiagnosticOutputCapture : IDisposable
{
    private const int MaximumCapturedBytes = 1024 * 1024;
    private const int StartfUseStdHandles = 0x00000100;
    private const uint CreateSuspended = 0x00000004;
    private const uint ExtendedStartupInfoPresent = 0x00080000;
    private const int ProcThreadAttributeHandleList = 0x00020002;
    private const int ErrorInsufficientBuffer = 122;
    private const uint WaitObject0 = 0;
    private const uint WaitTimeout = 258;
    private const string ChildSmokeSwitch = "--windows-user32-stage2-output-capture-child-smoke";
    private const string StdoutMarker = "USER32_STAGE2_CAPTURE_CHILD_STDOUT=PASS";
    private const string StderrMarker = "USER32_STAGE2_CAPTURE_CHILD_STDERR=PASS";
    private const string StdinEofMarker = "USER32_STAGE2_CAPTURE_CHILD_STDIN_EOF=PASS";

    private readonly AnonymousPipeServerStream outputPipe;
    private readonly AnonymousPipeServerStream inputPipe;
    private int childHandlesClosed;
    private int disposed;

    internal WindowsDiagnosticOutputCapture()
    {
        outputPipe = new AnonymousPipeServerStream(PipeDirection.In, HandleInheritability.Inheritable);
        try
        {
            inputPipe = new AnonymousPipeServerStream(PipeDirection.Out, HandleInheritability.Inheritable);
        }
        catch
        {
            outputPipe.Dispose();
            throw;
        }
    }

    internal IntPtr StandardInputHandle => inputPipe.ClientSafePipeHandle.DangerousGetHandle();
    internal IntPtr StandardOutputHandle => outputPipe.ClientSafePipeHandle.DangerousGetHandle();

    internal void CloseParentChildHandles()
    {
        if (Interlocked.Exchange(ref childHandlesClosed, 1) != 0)
            return;

        inputPipe.DisposeLocalCopyOfClientHandle();
        inputPipe.Dispose();
        outputPipe.DisposeLocalCopyOfClientHandle();
    }

    internal Task<WindowsDiagnosticOutputResult> ReadOutputAsync()
    {
        ObjectDisposedException.ThrowIf(Volatile.Read(ref disposed) != 0, this);
        return ReadBoundedAsync(outputPipe, MaximumCapturedBytes);
    }

    private static async Task<WindowsDiagnosticOutputResult> ReadBoundedAsync(
        Stream source, int maximumCapturedBytes)
    {
        ArgumentNullException.ThrowIfNull(source);
        if (maximumCapturedBytes <= 0)
            throw new ArgumentOutOfRangeException(nameof(maximumCapturedBytes));

        using var captured = new MemoryStream(Math.Min(maximumCapturedBytes, 81920));
        var buffer = new byte[8192];
        long totalBytes = 0;

        while (true)
        {
            var bytesRead = await source.ReadAsync(buffer.AsMemory()).ConfigureAwait(false);
            if (bytesRead == 0)
                break;

            totalBytes = checked(totalBytes + bytesRead);
            var remaining = maximumCapturedBytes - (int)captured.Length;
            var bytesToCapture = Math.Min(bytesRead, remaining);
            if (bytesToCapture > 0)
                captured.Write(buffer, 0, bytesToCapture);
        }

        var bytes = captured.ToArray();
        return new WindowsDiagnosticOutputResult(
            totalBytes,
            bytes.Length,
            Encoding.UTF8.GetString(bytes),
            totalBytes > bytes.Length);
    }

    internal static int RunSmoke()
    {
        var sample = Encoding.UTF8.GetBytes("diagnostic-host-trace");
        using var source = new MemoryStream(sample);
        var result = ReadBoundedAsync(source, 10).GetAwaiter().GetResult();
        if (result.TotalBytes != sample.Length ||
            result.CapturedBytes != 10 ||
            !StringComparer.Ordinal.Equals(result.Text, "diagnostic") ||
            !result.Truncated)
            throw new InvalidOperationException("USER32_STAGE2_OUTPUT_BOUNDING_MISMATCH");

        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The diagnostic output handles require Windows.");

        using var handles = new WindowsDiagnosticOutputCapture();
        if (handles.StandardInputHandle == IntPtr.Zero ||
            handles.StandardOutputHandle == IntPtr.Zero)
            throw new InvalidOperationException("USER32_STAGE2_STANDARD_HANDLES_INVALID");

        var childOutput = RunInheritedHandleChildSmoke(handles);
        handles.CloseParentChildHandles();
        handles.CloseParentChildHandles();

        if (childOutput.Truncated ||
            childOutput.TotalBytes != childOutput.CapturedBytes ||
            !childOutput.Text.Contains(StdoutMarker, StringComparison.Ordinal) ||
            !childOutput.Text.Contains(StderrMarker, StringComparison.Ordinal) ||
            !childOutput.Text.Contains(StdinEofMarker, StringComparison.Ordinal))
            throw new InvalidOperationException("USER32_STAGE2_STANDARD_HANDLE_PIPE_ROUNDTRIP_MISMATCH");

        try
        {
            RunCreateProcessWithTokenBaselineSmoke();
            Console.WriteLine("USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE=PASS");
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE=FAIL:{error.GetType().Name};" +
                $"WIN32_ERROR={(error is Win32Exception win32 ? win32.NativeErrorCode : 0)}");
            return 1;
        }

        WindowsDiagnosticOutputResult tokenApiOutput;
        try
        {
            tokenApiOutput = RunCreateProcessWithTokenChildSmoke();
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(
                $"USER32_STAGE2_CREATEPROCESSWITHTOKEN_STD_HANDLES=FAIL:{error.GetType().Name};" +
                $"WIN32_ERROR={(error is Win32Exception win32 ? win32.NativeErrorCode : 0)}");
            return 1;
        }

        if (tokenApiOutput.Truncated ||
            tokenApiOutput.TotalBytes != tokenApiOutput.CapturedBytes ||
            !tokenApiOutput.Text.Contains(StdoutMarker, StringComparison.Ordinal) ||
            !tokenApiOutput.Text.Contains(StderrMarker, StringComparison.Ordinal) ||
            !tokenApiOutput.Text.Contains(StdinEofMarker, StringComparison.Ordinal))
            throw new InvalidOperationException("USER32_STAGE2_CREATEPROCESSWITHTOKEN_PIPE_ROUNDTRIP_MISMATCH");

        Console.WriteLine("USER32_STAGE2_CREATEPROCESSWITHTOKENW_STD_HANDLES=PASS");
        Console.WriteLine("USER32_STAGE2_OUTPUT_CAPTURE_BOUND=PASS");
        Console.WriteLine("USER32_STAGE2_ANONYMOUS_STANDARD_HANDLES=PASS");
        Console.WriteLine("USER32_STAGE2_STANDARD_HANDLE_CLOSE_IDEMPOTENT=PASS");
        Console.WriteLine("USER32_STAGE2_CHILD_STDOUT_PIPE=PASS");
        Console.WriteLine("USER32_STAGE2_CHILD_STDERR_PIPE=PASS");
        Console.WriteLine("USER32_STAGE2_CHILD_STDIN_EOF=PASS");
        Console.WriteLine("USER32_STAGE2_CHILD_OUTPUT_EOF=PASS");
        return 0;
    }

    internal static int RunChildSmoke()
    {
        try
        {
            using (var standardInput = Console.OpenStandardInput())
            {
                var buffer = new byte[1024];
                while (standardInput.Read(buffer, 0, buffer.Length) != 0) { }
            }

            WriteStandardHandle(-11, StdoutMarker);
            WriteStandardHandle(-12, StderrMarker);
            WriteStandardHandle(-11, StdinEofMarker);
            return 0;
        }
        catch (Exception error)
        {
            try
            {
                Console.Error.WriteLine(
                    "USER32_STAGE2_CAPTURE_CHILD=FAIL:" + error.GetType().Name + ":" + error.Message);
            }
            catch
            {
                // The standard error handle is the diagnostic channel under test.
            }

            return 1;
        }
    }

    private static WindowsDiagnosticOutputResult RunInheritedHandleChildSmoke(
        WindowsDiagnosticOutputCapture capture)
    {
        var applicationPath = Environment.ProcessPath
            ?? throw new InvalidOperationException("USER32_STAGE2_CAPTURE_SMOKE_PROCESS_PATH_UNAVAILABLE");
        var commandLineArguments = new List<string> { QuoteCommandLineArgument(applicationPath) };
        if (StringComparer.OrdinalIgnoreCase.Equals(
                Path.GetFileNameWithoutExtension(applicationPath), "dotnet"))
        {
            var entryAssemblyPath = Assembly.GetEntryAssembly()?.Location;
            if (string.IsNullOrWhiteSpace(entryAssemblyPath) || !File.Exists(entryAssemblyPath))
                throw new InvalidOperationException("USER32_STAGE2_CAPTURE_SMOKE_ENTRY_ASSEMBLY_UNAVAILABLE");
            commandLineArguments.Add(QuoteCommandLineArgument(entryAssemblyPath));
        }
        commandLineArguments.Add(ChildSmokeSwitch);

        var commandLine = new StringBuilder(string.Join(" ", commandLineArguments));
        IntPtr attributeList = IntPtr.Zero;
        IntPtr handleList = IntPtr.Zero;
        var attributeListInitialized = false;
        SafeKernelHandle? childProcess = null;
        SafeKernelHandle? childThread = null;

        try
        {
            nuint attributeListSize = 0;
            if (InitializeProcThreadAttributeList(
                    IntPtr.Zero, 1, 0, ref attributeListSize))
                throw new InvalidOperationException("USER32_STAGE2_CAPTURE_ATTRIBUTE_SIZE_QUERY_UNEXPECTED_SUCCESS");

            var sizeQueryError = Marshal.GetLastWin32Error();
            if (sizeQueryError != ErrorInsufficientBuffer || attributeListSize == 0)
                throw new Win32Exception(sizeQueryError,
                    "USER32_STAGE2_CAPTURE_ATTRIBUTE_SIZE_QUERY_FAILED");

            attributeList = Marshal.AllocHGlobal(checked((int)attributeListSize));
            if (!InitializeProcThreadAttributeList(attributeList, 1, 0, ref attributeListSize))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_CAPTURE_ATTRIBUTE_LIST_INITIALIZATION_FAILED");
            attributeListInitialized = true;

            handleList = Marshal.AllocHGlobal(2 * IntPtr.Size);
            Marshal.WriteIntPtr(handleList, 0, capture.StandardInputHandle);
            Marshal.WriteIntPtr(handleList, IntPtr.Size, capture.StandardOutputHandle);
            if (!UpdateProcThreadAttribute(
                    attributeList,
                    0,
                    new IntPtr(ProcThreadAttributeHandleList),
                    handleList,
                    (nuint)(2 * IntPtr.Size),
                    IntPtr.Zero,
                    IntPtr.Zero))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_CAPTURE_HANDLE_LIST_CONFIGURATION_FAILED");

            var startup = new StartupInfoEx
            {
                StartupInfo = new StartupInfo
                {
                    Size = Marshal.SizeOf<StartupInfoEx>(),
                    Flags = StartfUseStdHandles,
                    StdInput = capture.StandardInputHandle,
                    StdOutput = capture.StandardOutputHandle,
                    StdError = capture.StandardOutputHandle
                },
                AttributeList = attributeList
            };

            if (!CreateProcessWithHandleList(
                    applicationPath,
                    commandLine,
                    IntPtr.Zero,
                    IntPtr.Zero,
                    true,
                    CreateSuspended | ExtendedStartupInfoPresent,
                    IntPtr.Zero,
                    Environment.CurrentDirectory,
                    ref startup,
                    out var processInformation))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_CAPTURE_SMOKE_CHILD_CREATE_FAILED");

            childProcess = new SafeKernelHandle(processInformation.Process);
            childThread = new SafeKernelHandle(processInformation.Thread);

            capture.CloseParentChildHandles();
            var outputReadTask = capture.ReadOutputAsync();

            var previousSuspendCount = Native.ResumeThread(childThread);
            if (previousSuspendCount == uint.MaxValue)
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_CAPTURE_SMOKE_CHILD_RESUME_FAILED");
            if (previousSuspendCount != 1)
                throw new InvalidOperationException(
                    "USER32_STAGE2_CAPTURE_SMOKE_CHILD_SUSPEND_COUNT_INVALID");

            childThread.Dispose();
            childThread = null;

            var waitResult = Native.WaitForSingleObject(childProcess, 10_000);
            if (waitResult == WaitTimeout)
            {
                if (!Native.TerminateProcess(childProcess, 0xE006))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CAPTURE_SMOKE_CHILD_TIMEOUT_TERMINATION_FAILED");
                if (Native.WaitForSingleObject(childProcess, 5_000) != WaitObject0)
                    throw new TimeoutException("USER32_STAGE2_CAPTURE_SMOKE_CHILD_TERMINATION_UNOBSERVED");
                throw new TimeoutException("USER32_STAGE2_CAPTURE_SMOKE_CHILD_TIMEOUT");
            }

            if (waitResult != WaitObject0)
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_CAPTURE_SMOKE_CHILD_WAIT_FAILED");
            if (!Native.GetExitCodeProcess(childProcess, out var exitCode))
                throw new Win32Exception(Marshal.GetLastWin32Error(),
                    "USER32_STAGE2_CAPTURE_SMOKE_CHILD_EXIT_CODE_QUERY_FAILED");
            if (exitCode != 0)
                throw new InvalidOperationException(
                    "USER32_STAGE2_CAPTURE_SMOKE_CHILD_EXIT_NONZERO:" + exitCode);

            return outputReadTask.WaitAsync(TimeSpan.FromSeconds(5))
                .GetAwaiter()
                .GetResult();
        }
        finally
        {
            try
            {
                if (childProcess is not null)
                {
                    var childWait = Native.WaitForSingleObject(childProcess, 0);
                    if (childWait == WaitTimeout)
                    {
                        if (!Native.TerminateProcess(childProcess, 0xE007))
                            throw new Win32Exception(Marshal.GetLastWin32Error(),
                                "USER32_STAGE2_CAPTURE_SMOKE_CHILD_CLEANUP_TERMINATION_FAILED");
                        if (Native.WaitForSingleObject(childProcess, 5_000) != WaitObject0)
                            throw new TimeoutException(
                                "USER32_STAGE2_CAPTURE_SMOKE_CHILD_CLEANUP_UNOBSERVED");
                    }
                    else if (childWait != WaitObject0)
                    {
                        throw new Win32Exception(Marshal.GetLastWin32Error(),
                            "USER32_STAGE2_CAPTURE_SMOKE_CHILD_CLEANUP_WAIT_FAILED");
                    }
                }
            }
            finally
            {
                childThread?.Dispose();
                childProcess?.Dispose();
                capture.CloseParentChildHandles();
                if (attributeListInitialized)
                    DeleteProcThreadAttributeList(attributeList);
                if (handleList != IntPtr.Zero)
                    Marshal.FreeHGlobal(handleList);
                if (attributeList != IntPtr.Zero)
                    Marshal.FreeHGlobal(attributeList);
            }
        }
    }

    private static void RunCreateProcessWithTokenBaselineSmoke()
    {
        const uint tokenAccess = 0x0001 | 0x0002 | 0x0008; // TOKEN_ASSIGN_PRIMARY | TOKEN_DUPLICATE | TOKEN_QUERY
        if (!OpenProcessToken(Native.GetCurrentProcess(), tokenAccess, out var currentToken))
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_TOKEN_OPEN_FAILED");

        using (currentToken)
        {
            var systemDirectory = Environment.GetFolderPath(Environment.SpecialFolder.System);
            var applicationPath = Path.Combine(systemDirectory, "cmd.exe");
            if (!File.Exists(applicationPath))
                throw new FileNotFoundException(
                    "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_CMD_MISSING", applicationPath);

            var commandLine = new StringBuilder(QuoteCommandLineArgument(applicationPath) + " /c exit 0");
            var startup = new StartupInfo { Size = Marshal.SizeOf<StartupInfo>() };
            SafeKernelHandle? childProcess = null;
            SafeKernelHandle? childThread = null;

            try
            {
                if (!Native.CreateProcessWithTokenW(
                        currentToken, 0, applicationPath, commandLine, CreateSuspended,
                        IntPtr.Zero, systemDirectory, ref startup, out var processInformation))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_CREATE_FAILED");

                childProcess = new SafeKernelHandle(processInformation.Process);
                childThread = new SafeKernelHandle(processInformation.Thread);

                var previousSuspendCount = Native.ResumeThread(childThread);
                if (previousSuspendCount == uint.MaxValue)
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_RESUME_FAILED");
                if (previousSuspendCount != 1)
                    throw new InvalidOperationException(
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_SUSPEND_COUNT_INVALID");

                childThread.Dispose();
                childThread = null;

                var waitResult = Native.WaitForSingleObject(childProcess, 10_000);
                if (waitResult == WaitTimeout)
                    throw new TimeoutException("USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_TIMEOUT");
                if (waitResult != WaitObject0)
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_WAIT_FAILED");
                if (!Native.GetExitCodeProcess(childProcess, out var exitCode))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_EXIT_CODE_FAILED");
                if (exitCode != 0)
                    throw new InvalidOperationException(
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_EXIT_NONZERO:" + exitCode);
            }
            finally
            {
                try
                {
                    if (childProcess is not null)
                    {
                        var waitResult = Native.WaitForSingleObject(childProcess, 0);
                        if (waitResult == WaitTimeout)
                        {
                            if (!Native.TerminateProcess(childProcess, 0xE00A))
                                throw new Win32Exception(Marshal.GetLastWin32Error(),
                                    "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_CLEANUP_TERMINATE_FAILED");
                            if (Native.WaitForSingleObject(childProcess, 5_000) != WaitObject0)
                                throw new TimeoutException(
                                    "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_CLEANUP_UNOBSERVED");
                        }
                        else if (waitResult != WaitObject0)
                        {
                            throw new Win32Exception(Marshal.GetLastWin32Error(),
                                "USER32_STAGE2_CREATEPROCESSWITHTOKEN_BASELINE_CLEANUP_WAIT_FAILED");
                        }
                    }
                }
                finally
                {
                    childThread?.Dispose();
                    childProcess?.Dispose();
                }
            }
        }
    }

    private static WindowsDiagnosticOutputResult RunCreateProcessWithTokenChildSmoke()
    {
        using var capture = new WindowsDiagnosticOutputCapture();
        const uint tokenAccess = 0x0001 | 0x0002 | 0x0008; // TOKEN_ASSIGN_PRIMARY | TOKEN_DUPLICATE | TOKEN_QUERY
        if (!OpenProcessToken(Native.GetCurrentProcess(), tokenAccess, out var currentToken))
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CURRENT_TOKEN_OPEN_FAILED");
        using (currentToken)
        {
            var applicationPath = Environment.ProcessPath
                ?? throw new InvalidOperationException("USER32_STAGE2_CAPTURE_SMOKE_PROCESS_PATH_UNAVAILABLE");
            var commandLineArguments = new List<string> { QuoteCommandLineArgument(applicationPath) };
            if (StringComparer.OrdinalIgnoreCase.Equals(
                    Path.GetFileNameWithoutExtension(applicationPath), "dotnet"))
            {
                var entryAssemblyPath = Assembly.GetEntryAssembly()?.Location;
                if (string.IsNullOrWhiteSpace(entryAssemblyPath) || !File.Exists(entryAssemblyPath))
                    throw new InvalidOperationException("USER32_STAGE2_CAPTURE_SMOKE_ENTRY_ASSEMBLY_UNAVAILABLE");
                commandLineArguments.Add(QuoteCommandLineArgument(entryAssemblyPath));
            }
            commandLineArguments.Add(ChildSmokeSwitch);

            var commandLine = new StringBuilder(string.Join(" ", commandLineArguments));
            var startup = new StartupInfo
            {
                Size = Marshal.SizeOf<StartupInfo>(),
                Flags = StartfUseStdHandles,
                StdInput = capture.StandardInputHandle,
                StdOutput = capture.StandardOutputHandle,
                StdError = capture.StandardOutputHandle
            };

            SafeKernelHandle? childProcess = null;
            SafeKernelHandle? childThread = null;
            Task<WindowsDiagnosticOutputResult>? outputReadTask = null;
            try
            {
                if (!Native.CreateProcessWithTokenW(
                        currentToken, 0, applicationPath, commandLine, CreateSuspended,
                        IntPtr.Zero, Environment.CurrentDirectory, ref startup,
                        out var processInformation))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_CREATE_FAILED");

                childProcess = new SafeKernelHandle(processInformation.Process);
                childThread = new SafeKernelHandle(processInformation.Thread);

                capture.CloseParentChildHandles();
                outputReadTask = capture.ReadOutputAsync();

                var previousSuspendCount = Native.ResumeThread(childThread);
                if (previousSuspendCount == uint.MaxValue)
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_RESUME_FAILED");
                if (previousSuspendCount != 1)
                    throw new InvalidOperationException(
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_SUSPEND_COUNT_INVALID");

                childThread.Dispose();
                childThread = null;

                var waitResult = Native.WaitForSingleObject(childProcess, 10_000);
                if (waitResult == WaitTimeout)
                {
                    if (!Native.TerminateProcess(childProcess, 0xE008))
                        throw new Win32Exception(Marshal.GetLastWin32Error(),
                            "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_TIMEOUT_TERMINATION_FAILED");
                    if (Native.WaitForSingleObject(childProcess, 5_000) != WaitObject0)
                        throw new TimeoutException(
                            "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_TERMINATION_UNOBSERVED");
                    throw new TimeoutException("USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_TIMEOUT");
                }

                if (waitResult != WaitObject0)
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_WAIT_FAILED");
                if (!Native.GetExitCodeProcess(childProcess, out var exitCode))
                    throw new Win32Exception(Marshal.GetLastWin32Error(),
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_EXIT_CODE_QUERY_FAILED");
                if (exitCode != 0)
                    throw new InvalidOperationException(
                        "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_EXIT_NONZERO:" + exitCode);

                return (outputReadTask ?? throw new InvalidOperationException(
                    "USER32_STAGE2_CREATEPROCESSWITHTOKEN_OUTPUT_READER_NOT_STARTED"))
                    .WaitAsync(TimeSpan.FromSeconds(5))
                    .GetAwaiter()
                    .GetResult();
            }
            finally
            {
                try
                {
                    if (childProcess is not null)
                    {
                        var childWait = Native.WaitForSingleObject(childProcess, 0);
                        if (childWait == WaitTimeout)
                        {
                            if (!Native.TerminateProcess(childProcess, 0xE009))
                                throw new Win32Exception(Marshal.GetLastWin32Error(),
                                    "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_CLEANUP_TERMINATION_FAILED");
                            if (Native.WaitForSingleObject(childProcess, 5_000) != WaitObject0)
                                throw new TimeoutException(
                                    "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_CLEANUP_UNOBSERVED");
                        }
                        else if (childWait != WaitObject0)
                        {
                            throw new Win32Exception(Marshal.GetLastWin32Error(),
                                "USER32_STAGE2_CREATEPROCESSWITHTOKEN_CHILD_CLEANUP_WAIT_FAILED");
                        }
                    }
                }
                finally
                {
                    childThread?.Dispose();
                    childProcess?.Dispose();
                    capture.CloseParentChildHandles();
                }
            }
        }
    }

    [DllImport("advapi32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool OpenProcessToken(
        IntPtr processHandle, uint desiredAccess, out SafeKernelHandle tokenHandle);

    private static string QuoteCommandLineArgument(string value) => "\"" + value + "\"";

    private static void WriteStandardHandle(int standardHandle, string marker)
    {
        var handle = GetStdHandle(standardHandle);
        if (handle == IntPtr.Zero || handle == new IntPtr(-1))
            throw new InvalidOperationException("USER32_STAGE2_CAPTURE_CHILD_STANDARD_HANDLE_INVALID");

        var bytes = Encoding.UTF8.GetBytes(marker + "\n");
        if (!WriteFile(handle, bytes, (uint)bytes.Length, out var bytesWritten, IntPtr.Zero))
            throw new Win32Exception(Marshal.GetLastWin32Error(),
                "USER32_STAGE2_CAPTURE_CHILD_STANDARD_HANDLE_WRITE_FAILED");
        if (bytesWritten != (uint)bytes.Length)
            throw new IOException("USER32_STAGE2_CAPTURE_CHILD_STANDARD_HANDLE_SHORT_WRITE");
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct StartupInfoEx
    {
        public StartupInfo StartupInfo;
        public IntPtr AttributeList;
    }

    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool InitializeProcThreadAttributeList(
        IntPtr attributeList, uint attributeCount, uint flags, ref nuint requiredSize);

    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool UpdateProcThreadAttribute(
        IntPtr attributeList, uint flags, IntPtr attribute, IntPtr value,
        nuint size, IntPtr previousValue, IntPtr returnedSize);

    [DllImport("kernel32.dll")]
    private static extern void DeleteProcThreadAttributeList(IntPtr attributeList);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true, EntryPoint = "CreateProcessW")]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool CreateProcessWithHandleList(
        string applicationPath, StringBuilder commandLine, IntPtr processAttributes,
        IntPtr threadAttributes, [MarshalAs(UnmanagedType.Bool)] bool inheritHandles,
        uint creationFlags, IntPtr environment, string? currentDirectory,
        ref StartupInfoEx startupInfo, out ProcessInformation processInformation);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GetStdHandle(int standardHandle);

    [DllImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool WriteFile(
        IntPtr file, byte[] buffer, uint bytesToWrite, out uint bytesWritten, IntPtr overlapped);

    public void Dispose()
    {
        if (Interlocked.Exchange(ref disposed, 1) != 0)
            return;

        try { CloseParentChildHandles(); }
        finally
        {
            outputPipe.Dispose();
            inputPipe.Dispose();
        }
    }
}

internal sealed record WindowsDiagnosticOutputResult(
    long TotalBytes,
    int CapturedBytes,
    string Text,
    bool Truncated);

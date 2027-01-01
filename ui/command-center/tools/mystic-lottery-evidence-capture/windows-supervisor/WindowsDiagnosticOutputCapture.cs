using System.IO.Pipes;
using System.Text;

namespace MysticOS.WindowsSupervisor;

internal sealed class WindowsDiagnosticOutputCapture : IDisposable
{
    private const int MaximumCapturedBytes = 1024 * 1024;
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
        handles.CloseParentChildHandles();
        handles.CloseParentChildHandles();

        Console.WriteLine("USER32_STAGE2_OUTPUT_CAPTURE_BOUND=PASS");
        Console.WriteLine("USER32_STAGE2_ANONYMOUS_STANDARD_HANDLES=PASS");
        Console.WriteLine("USER32_STAGE2_STANDARD_HANDLE_CLOSE_IDEMPOTENT=PASS");
        return 0;
    }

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

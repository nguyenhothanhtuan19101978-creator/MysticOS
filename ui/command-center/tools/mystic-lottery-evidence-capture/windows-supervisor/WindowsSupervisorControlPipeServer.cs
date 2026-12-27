using System.IO.Pipes;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Text.RegularExpressions;

namespace MysticOS.WindowsSupervisor;

/// <summary>
/// A single-use, service-SID-only loopback control channel.
/// Both endpoints are owned by the Supervisor process; no worker or external
/// process is admitted. Request framing and dispatch remain the caller's job.
/// </summary>
internal sealed class WindowsSupervisorControlPipeServer : IDisposable
{
    private static readonly Regex PipeNamePattern = new(
        "^MysticOS\\.LotteryEvidenceCapture\\.SupervisorControl\\.v1\\.[A-Za-z0-9-]{16,64}$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    private static readonly SecurityIdentifier SupervisorSid =
        WindowsTrustAclPolicy.CreateServiceSid(WindowsSupervisorServiceHost.ServiceName);

    private NamedPipeServerStream? server;

    internal WindowsSupervisorControlPipeServer()
    {
        if (!OperatingSystem.IsWindows())
            throw new PlatformNotSupportedException("The Supervisor control pipe requires Windows.");

        VerifyCurrentProcessIdentity();
        var pipeName = CreatePipeName();
        server = CreateServer(pipeName);
        PipeName = pipeName;
    }

    internal string PipeName { get; }

    internal static string CreatePipeName() =>
        "MysticOS.LotteryEvidenceCapture.SupervisorControl.v1." + Guid.NewGuid().ToString("N");

    internal async Task<WindowsSupervisorControlPipeConnection> ConnectLoopbackAsync(
        CancellationToken cancellationToken)
    {
        var listener = Interlocked.Exchange(ref server, null)
            ?? throw new ObjectDisposedException(nameof(WindowsSupervisorControlPipeServer));
        NamedPipeClientStream? client = null;
        try
        {
            client = new NamedPipeClientStream(
                ".",
                PipeName,
                PipeDirection.InOut,
                PipeOptions.Asynchronous,
                TokenImpersonationLevel.Impersonation);

            var acceptTask = listener.WaitForConnectionAsync(cancellationToken);
            var connectTask = client.ConnectAsync(cancellationToken);
            await Task.WhenAll(acceptTask, connectTask).ConfigureAwait(false);

            AuthenticateLoopbackClient(listener);
            return new WindowsSupervisorControlPipeConnection(listener, client);
        }
        catch
        {
            client?.Dispose();
            listener.Dispose();
            throw;
        }
    }

    private static NamedPipeServerStream CreateServer(string pipeName)
    {
        if (!PipeNamePattern.IsMatch(pipeName))
            throw new ArgumentException("SUPERVISOR_CONTROL_PIPE_NAME_INVALID", nameof(pipeName));

        var security = new PipeSecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new PipeAccessRule(
            SupervisorSid,
            PipeAccessRights.ReadWrite,
            AccessControlType.Allow));

        return NamedPipeServerStreamAcl.Create(
            pipeName,
            PipeDirection.InOut,
            maxNumberOfServerInstances: 1,
            PipeTransmissionMode.Byte,
            PipeOptions.Asynchronous,
            16 * 1024,
            16 * 1024,
            security,
            HandleInheritability.None);
    }

    private static void VerifyCurrentProcessIdentity()
    {
        using var identity = WindowsIdentity.GetCurrent();
        if (!StringComparer.Ordinal.Equals(identity.User?.Value, SupervisorSid.Value))
            throw new UnauthorizedAccessException("SUPERVISOR_CONTROL_PIPE_HOST_IDENTITY_REJECTED");
    }

    private static void AuthenticateLoopbackClient(NamedPipeServerStream pipe)
    {
        if (!Native.GetNamedPipeClientProcessId(pipe.SafePipeHandle, out var clientProcessId) ||
            clientProcessId != (uint)Environment.ProcessId)
            throw new UnauthorizedAccessException("SUPERVISOR_CONTROL_PIPE_CLIENT_PID_REJECTED");

        string? clientSid = null;
        pipe.RunAsClient(() =>
        {
            using var identity = WindowsIdentity.GetCurrent();
            clientSid = identity.User?.Value;
        });

        if (!StringComparer.Ordinal.Equals(clientSid, SupervisorSid.Value))
            throw new UnauthorizedAccessException("SUPERVISOR_CONTROL_PIPE_CLIENT_SID_REJECTED");

        VerifyCurrentProcessIdentity();
    }

    internal static int RunSecurityDescriptorSmoke()
    {
        var expectedSid = new SecurityIdentifier(
            "S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504");
        if (!SupervisorSid.Equals(expectedSid))
            throw new InvalidOperationException("SUPERVISOR_CONTROL_PIPE_SERVICE_SID_MISMATCH");

        var security = new PipeSecurity();
        security.SetAccessRuleProtection(isProtected: true, preserveInheritance: false);
        security.AddAccessRule(new PipeAccessRule(
            SupervisorSid,
            PipeAccessRights.ReadWrite,
            AccessControlType.Allow));

        if (!security.AreAccessRulesProtected)
            throw new InvalidOperationException("SUPERVISOR_CONTROL_PIPE_DACL_NOT_PROTECTED");

        var rules = security.GetAccessRules(true, true, typeof(SecurityIdentifier));
        // PipeAccessRule automatically adds Synchronize to an Allow ACE.
        var expectedRights = PipeAccessRights.ReadWrite | PipeAccessRights.Synchronize;
        if (rules.Count != 1 ||
            rules[0] is not PipeAccessRule rule ||
            rule.AccessControlType != AccessControlType.Allow ||
            rule.IsInherited ||
            rule.PipeAccessRights != expectedRights ||
            rule.IdentityReference is not SecurityIdentifier sid ||
            !sid.Equals(SupervisorSid))
            throw new InvalidOperationException("SUPERVISOR_CONTROL_PIPE_DACL_NOT_EXACT");

        Console.WriteLine("SUPERVISOR_CONTROL_PIPE_SERVICE_SID=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PIPE_PROTECTED_DACL=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PIPE_EXACT_PRINCIPAL=PASS");
        Console.WriteLine("SUPERVISOR_CONTROL_PIPE_NO_BROAD_ALLOWLIST=PASS");
        return 0;
    }

    public void Dispose() => Interlocked.Exchange(ref server, null)?.Dispose();

    private static class Native
    {
        [System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
        [return: System.Runtime.InteropServices.MarshalAs(System.Runtime.InteropServices.UnmanagedType.Bool)]
        internal static extern bool GetNamedPipeClientProcessId(
            Microsoft.Win32.SafeHandles.SafePipeHandle pipe, out uint clientProcessId);
    }
}

internal sealed class WindowsSupervisorControlPipeConnection : IDisposable
{
    internal WindowsSupervisorControlPipeConnection(
        NamedPipeServerStream server,
        NamedPipeClientStream client)
    {
        Server = server;
        Client = client;
    }

    internal NamedPipeServerStream Server { get; }
    internal NamedPipeClientStream Client { get; }

    public void Dispose()
    {
        Client.Dispose();
        Server.Dispose();
    }
}

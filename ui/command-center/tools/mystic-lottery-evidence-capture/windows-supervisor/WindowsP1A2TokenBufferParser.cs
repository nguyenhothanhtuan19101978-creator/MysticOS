using System.Buffers.Binary;
using System.Globalization;

namespace MysticOS.WindowsSupervisor;

internal sealed record WindowsP1A2ParsedTokenSnapshot(
    string TokenUserSid,
    IReadOnlyList<WindowsP1A2TokenGroup> TokenGroups);

/// <summary>
/// Platform-independent parser for bounded TOKEN_USER and TOKEN_GROUPS snapshots.
/// Native acquisition and Windows IsValidSid checks belong to the native adapter.
/// </summary>
internal static class WindowsP1A2TokenBufferParser
{
    internal const int MaximumBufferLength = 1024 * 1024;
    internal const uint MaximumGroupCount = 2048;

    internal static WindowsP1A2ParsedTokenSnapshot Parse(
        ReadOnlySpan<byte> tokenUserBuffer,
        int tokenUserReturnedLength,
        ulong tokenUserBufferAddress,
        ReadOnlySpan<byte> tokenGroupsBuffer,
        int tokenGroupsReturnedLength,
        ulong tokenGroupsBufferAddress,
        int pointerSize,
        Func<ulong, int, bool>? validateSid = null)
    {
        var userSid = ParseTokenUser(
            tokenUserBuffer, tokenUserReturnedLength, tokenUserBufferAddress, pointerSize, validateSid);
        var groups = ParseTokenGroups(
            tokenGroupsBuffer, tokenGroupsReturnedLength, tokenGroupsBufferAddress, pointerSize, validateSid);
        return new WindowsP1A2ParsedTokenSnapshot(userSid, groups);
    }

    internal static string ParseTokenUser(
        ReadOnlySpan<byte> buffer,
        int returnedLength,
        ulong bufferAddress,
        int pointerSize,
        Func<ulong, int, bool>? validateSid = null)
    {
        ValidateBuffer(buffer, returnedLength, bufferAddress);
        ValidatePointerSize(pointerSize);
        var entrySize = GetEntryStride(pointerSize);
        if (returnedLength < entrySize)
            throw Invalid("TOKEN_USER_TRUNCATED");

        var sidPointer = ReadPointer(buffer, 0, pointerSize);
        return ReadSid(buffer, returnedLength, bufferAddress, sidPointer, validateSid);
    }

    internal static IReadOnlyList<WindowsP1A2TokenGroup> ParseTokenGroups(
        ReadOnlySpan<byte> buffer,
        int returnedLength,
        ulong bufferAddress,
        int pointerSize,
        Func<ulong, int, bool>? validateSid = null)
    {
        ValidateBuffer(buffer, returnedLength, bufferAddress);
        ValidatePointerSize(pointerSize);
        if (returnedLength < sizeof(uint))
            throw Invalid("TOKEN_GROUPS_HEADER_TRUNCATED");

        var count = BinaryPrimitives.ReadUInt32LittleEndian(buffer);
        if (count > MaximumGroupCount)
            throw Invalid("TOKEN_GROUP_COUNT_EXCEEDED");

        var firstEntryOffset = AlignUp(sizeof(uint), pointerSize);
        var entryStride = GetEntryStride(pointerSize);
        int entriesLength;
        int entriesEnd;
        try
        {
            entriesLength = checked((int)count * entryStride);
            entriesEnd = checked(firstEntryOffset + entriesLength);
        }
        catch (OverflowException)
        {
            throw Invalid("TOKEN_GROUP_LAYOUT_OVERFLOW");
        }

        if (entriesEnd > returnedLength)
            throw Invalid("TOKEN_GROUPS_ENTRIES_TRUNCATED");

        var groups = new WindowsP1A2TokenGroup[(int)count];
        for (var index = 0; index < groups.Length; index++)
        {
            var entryOffset = checked(firstEntryOffset + index * entryStride);
            var sidPointer = ReadPointer(buffer, entryOffset, pointerSize);
            var attributesOffset = checked(entryOffset + pointerSize);
            var attributes = BinaryPrimitives.ReadUInt32LittleEndian(
                buffer.Slice(attributesOffset, sizeof(uint)));
            var sid = ReadSid(buffer, returnedLength, bufferAddress, sidPointer, validateSid);
            groups[index] = new WindowsP1A2TokenGroup(sid, attributes);
        }

        return Array.AsReadOnly(groups);
    }

    private static void ValidateBuffer(
        ReadOnlySpan<byte> buffer,
        int returnedLength,
        ulong bufferAddress)
    {
        if (returnedLength <= 0 ||
            returnedLength > buffer.Length ||
            returnedLength > MaximumBufferLength ||
            bufferAddress == 0 ||
            bufferAddress > ulong.MaxValue - (ulong)returnedLength)
            throw Invalid("TOKEN_BUFFER_LENGTH_INVALID");
    }

    private static void ValidatePointerSize(int pointerSize)
    {
        if (pointerSize is not (4 or 8))
            throw Invalid("TOKEN_POINTER_SIZE_INVALID");
    }

    private static int GetEntryStride(int pointerSize) =>
        AlignUp(checked(pointerSize + sizeof(uint)), pointerSize);

    private static int AlignUp(int value, int alignment)
    {
        try
        {
            return checked((value + alignment - 1) / alignment * alignment);
        }
        catch (OverflowException)
        {
            throw Invalid("TOKEN_LAYOUT_OVERFLOW");
        }
    }

    private static ulong ReadPointer(
        ReadOnlySpan<byte> buffer,
        int offset,
        int pointerSize)
    {
        if (offset < 0 || offset > buffer.Length - pointerSize)
            throw Invalid("TOKEN_POINTER_FIELD_TRUNCATED");

        return pointerSize == 8
            ? BinaryPrimitives.ReadUInt64LittleEndian(buffer.Slice(offset, 8))
            : BinaryPrimitives.ReadUInt32LittleEndian(buffer.Slice(offset, 4));
    }

    private static string ReadSid(
        ReadOnlySpan<byte> buffer,
        int returnedLength,
        ulong bufferAddress,
        ulong sidAddress,
        Func<ulong, int, bool>? validateSid)
    {
        if (sidAddress < bufferAddress)
            throw Invalid("TOKEN_SID_POINTER_BEFORE_BUFFER");

        var relativeAddress = sidAddress - bufferAddress;
        if (relativeAddress >= (ulong)returnedLength ||
            relativeAddress > int.MaxValue)
            throw Invalid("TOKEN_SID_POINTER_OUT_OF_RANGE");

        var sidOffset = (int)relativeAddress;
        EnsureRange(sidOffset, 8, returnedLength, "TOKEN_SID_HEADER_TRUNCATED");

        var revision = buffer[sidOffset];
        var subAuthorityCount = buffer[sidOffset + 1];
        if (revision != 1 || subAuthorityCount > 15)
            throw Invalid("TOKEN_SID_HEADER_INVALID");

        int sidLength;
        try
        {
            sidLength = checked(8 + subAuthorityCount * sizeof(uint));
        }
        catch (OverflowException)
        {
            throw Invalid("TOKEN_SID_LENGTH_OVERFLOW");
        }

        EnsureRange(sidOffset, sidLength, returnedLength, "TOKEN_SID_TRUNCATED");
        if (validateSid is not null && !validateSid(sidAddress, sidLength))
            throw Invalid("TOKEN_SID_NATIVE_VALIDATION_FAILED");

        ulong authority = 0;
        for (var index = 0; index < 6; index++)
            authority = (authority << 8) | buffer[sidOffset + 2 + index];

        var parts = new string[3 + subAuthorityCount];
        parts[0] = "S";
        parts[1] = revision.ToString(CultureInfo.InvariantCulture);
        parts[2] = authority.ToString(CultureInfo.InvariantCulture);
        for (var index = 0; index < subAuthorityCount; index++)
        {
            var value = BinaryPrimitives.ReadUInt32LittleEndian(
                buffer.Slice(sidOffset + 8 + index * sizeof(uint), sizeof(uint)));
            parts[index + 3] = value.ToString(CultureInfo.InvariantCulture);
        }

        return string.Join("-", parts);
    }

    private static void EnsureRange(
        int offset,
        int length,
        int limit,
        string failureCode)
    {
        int end;
        try
        {
            end = checked(offset + length);
        }
        catch (OverflowException)
        {
            throw Invalid("TOKEN_BUFFER_RANGE_OVERFLOW");
        }

        if (offset < 0 || length < 0 || end > limit)
            throw Invalid(failureCode);
    }

    private static FormatException Invalid(string failureCode) => new(failureCode);
}

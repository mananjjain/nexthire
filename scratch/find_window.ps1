Add-Type @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinSearch {
    [DllImport("user32.dll")]
    public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll", CharSet = CharSet.Auto, SetLastError = true)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")]
    public static extern bool PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
}
'@

[WinSearch]::EnumWindows({
    param($hwnd, $lparam)
    if ([WinSearch]::IsWindowVisible($hwnd)) {
        $sb = New-Object System.Text.StringBuilder 256
        [WinSearch]::GetWindowText($hwnd, $sb, 256) | Out-Null
        $title = $sb.ToString()
        if ($title -like "*Open*" -or $title -like "*Responding*") {
            $processId = 0
            [WinSearch]::GetWindowThreadProcessId($hwnd, [ref]$processId) | Out-Null
            $proc = Get-Process -Id $processId -ErrorAction SilentlyContinue
            Write-Output "HWND: $hwnd | PID: $processId | Process: $($proc.ProcessName) | Title: $title"
        }
    }
    return $true
}, [IntPtr]::Zero)

using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

// Read a batch of paths from stdin. Return one PNG (or an empty line) per path.
internal static class ShellIcons
{
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct FileInfo
    {
        public IntPtr Icon;
        public int Index;
        public uint Attributes;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string DisplayName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 80)] public string TypeName;
    }

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr SHGetFileInfo(string path, uint attributes, out FileInfo info, uint size, uint flags);

    [DllImport("user32.dll")]
    private static extern bool DestroyIcon(IntPtr icon);

    private static string ReadIcon(string path)
    {
        const uint smallIcon = 0x1, getIcon = 0x100;
        FileInfo info;
        SHGetFileInfo(path, 0, out info, (uint)Marshal.SizeOf(typeof(FileInfo)), getIcon | smallIcon);
        if (info.Icon == IntPtr.Zero) return "";
        try
        {
            using (Icon icon = Icon.FromHandle(info.Icon))
            using (Bitmap bitmap = icon.ToBitmap())
            using (MemoryStream stream = new MemoryStream())
            {
                bitmap.Save(stream, ImageFormat.Png);
                return Convert.ToBase64String(stream.ToArray());
            }
        }
        finally { DestroyIcon(info.Icon); }
    }

    [STAThread]
    private static void Main(string[] args)
    {
        if (args.Length == 1 && args[0] == "--list-drives")
        {
            foreach (string drive in Environment.GetLogicalDrives()) Console.WriteLine(drive);
            return;
        }
        string line;
        while ((line = Console.ReadLine()) != null)
        {
            try { Console.WriteLine(ReadIcon(Encoding.UTF8.GetString(Convert.FromBase64String(line)))); }
            catch (Exception) { Console.WriteLine(); }
        }
    }
}

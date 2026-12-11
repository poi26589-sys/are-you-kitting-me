# Turns the hand-drawn source PNGs (art-source/*.png, ~2-3 MB each; not deployed) into
# web-sized JPEGs in assets/images/ (what the game actually loads).
# - trims the white margin around each drawing, then resizes;
# - og-image is cropped to 1200x630 for LINE / Facebook / X previews.
# Usage (Windows PowerShell 5.1):  powershell -ExecutionPolicy Bypass -File tools/optimize-images.ps1
param(
  [string]$Source = (Join-Path $PSScriptRoot '..\art-source'),
  [string]$Target = (Join-Path $PSScriptRoot '..\assets\images')
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class KittingImages {
  // Bounding box of pixels darker than `threshold` on any channel.
  public static Rectangle Content(Bitmap bmp, int threshold) {
    var rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
    var data = bmp.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
    int stride = data.Stride; var bytes = new byte[stride * bmp.Height];
    Marshal.Copy(data.Scan0, bytes, 0, bytes.Length); bmp.UnlockBits(data);
    int minX = bmp.Width, minY = bmp.Height, maxX = -1, maxY = -1;
    for (int y = 0; y < bmp.Height; y++) {
      int row = y * stride;
      for (int x = 0; x < bmp.Width; x++) {
        int i = row + x * 3;
        if (bytes[i] < threshold || bytes[i + 1] < threshold || bytes[i + 2] < threshold) {
          if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return rect;
    return Rectangle.FromLTRB(minX, minY, maxX + 1, maxY + 1);
  }
  public static void Save(string src, string dst, int maxW, int maxH, bool trim, int cropW, int cropH, long quality) {
    using (var original = new Bitmap(src)) {
      Rectangle box = new Rectangle(0, 0, original.Width, original.Height);
      if (trim) {
        box = Content(original, 236);
        int pad = (int)Math.Round(Math.Max(box.Width, box.Height) * 0.03);
        box = Rectangle.FromLTRB(Math.Max(0, box.Left - pad), Math.Max(0, box.Top - pad), Math.Min(original.Width, box.Right + pad), Math.Min(original.Height, box.Bottom + pad));
      }
      double scale = Math.Min(1.0, Math.Min((double)maxW / box.Width, (double)maxH / box.Height));
      if (cropW > 0) scale = Math.Max((double)cropW / box.Width, (double)cropH / box.Height);
      int w = (int)Math.Round(box.Width * scale), h = (int)Math.Round(box.Height * scale);
      int outW = cropW > 0 ? cropW : w, outH = cropH > 0 ? cropH : h;
      using (var output = new Bitmap(outW, outH, PixelFormat.Format24bppRgb))
      using (var g = Graphics.FromImage(output)) {
        g.Clear(Color.White);
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
        g.SmoothingMode = SmoothingMode.HighQuality;
        g.DrawImage(original, new Rectangle((outW - w) / 2, (outH - h) / 2, w, h), box, GraphicsUnit.Pixel);
        var codec = Array.Find(ImageCodecInfo.GetImageEncoders(), c => c.MimeType == "image/jpeg");
        var args = new EncoderParameters(1); args.Param[0] = new EncoderParameter(Encoder.Quality, quality);
        output.Save(dst, codec, args);
      }
    }
  }
}
'@
New-Item -ItemType Directory -Force $Target | Out-Null
$jobs = @()
foreach ($n in 1..21) { $jobs += ,@(('level-{0:D2}' -f $n), 1100, 800, $true, 0, 0) }
foreach ($n in 1..21) { $jobs += ,@(('mech-{0:D2}' -f $n), 1100, 800, $true, 0, 0) }
foreach ($n in 1..21) { $jobs += ,@(('win-{0:D2}' -f $n), 1100, 800, $true, 0, 0) }
$jobs += ,@('cat-idle', 760, 520, $true, 0, 0)
$jobs += ,@('cat-celebrate', 620, 560, $true, 0, 0)
$jobs += ,@('cat-shocked', 600, 600, $true, 0, 0)
foreach ($face in 'idle','shy','annoyed','shocked') { $jobs += ,@("google-$face", 320, 320, $false, 0, 0) }
$jobs += ,@('og-image', 0, 0, $false, 1200, 630)
$jobs += ,@('hero-banner', 1200, 676, $false, 0, 0)
# Home-screen / app icons come from app-icon.png (the crowned cat medallion).
$jobs += ,@('apple-touch-icon', 180, 180, $false, 180, 180)
$jobs += ,@('app-icon', 512, 512, $false, 512, 512)
$sourceOf = @{ 'apple-touch-icon' = 'app-icon' }
foreach ($job in $jobs) {
  $name = $job[0]
  $src = Join-Path $Source ($(if ($sourceOf.ContainsKey($name)) { $sourceOf[$name] } else { $name }) + '.png')
  if (-not (Test-Path $src)) { Write-Warning "missing $src"; continue }
  $dst = Join-Path $Target "$name.jpg"
  if (Test-Path $dst) { Remove-Item $dst -Force }  # GDI+ cannot overwrite in place
  [KittingImages]::Save((Resolve-Path $src).Path, $dst, $job[1], $job[2], $job[3], $job[4], $job[5], 82)
  '{0,-18} {1,6} KB' -f $name, [math]::Round((Get-Item $dst).Length / 1KB)
}

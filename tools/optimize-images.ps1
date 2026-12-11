# Turns the hand-drawn source PNGs (art-source/*.png, ~2-3 MB each; not deployed) into
# web-sized images in assets/images/ (what the game actually loads):
# - board pictures (level-/mech-/win-NN) and the cat poses become TRANSPARENT PNGs: near-white
#   background (brightness > 242, low saturation) that touches the picture edge gets alpha 0, a
#   2px ring is feathered (color-to-alpha against white) so lines stay smooth, and white inside
#   the drawing (eyes, highlights) is kept. Colors are reduced to a 256-entry palette (PNG-8 +
#   tRNS) so the files stay about JPEG-sized;
# - Google faces, og-image, hero-banner and the app icons stay JPEG (they sit in opaque frames).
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
using System.IO;
using System.IO.Compression;
using System.Collections.Generic;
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
  // ---- Transparent PNG-8 output ----
  static uint[] crcTable;
  static uint Crc(byte[] type, byte[] data) {
    if (crcTable == null) { crcTable = new uint[256]; for (uint n = 0; n < 256; n++) { uint c = n; for (int k = 0; k < 8; k++) c = (c & 1) != 0 ? 0xEDB88320u ^ (c >> 1) : c >> 1; crcTable[n] = c; } }
    uint crc = 0xFFFFFFFFu;
    foreach (byte b in type) crc = crcTable[(crc ^ b) & 0xFF] ^ (crc >> 8);
    foreach (byte b in data) crc = crcTable[(crc ^ b) & 0xFF] ^ (crc >> 8);
    return crc ^ 0xFFFFFFFFu;
  }
  static void Chunk(Stream s, string type, byte[] data) {
    byte[] t = System.Text.Encoding.ASCII.GetBytes(type);
    WriteBE(s, (uint)data.Length); s.Write(t, 0, 4); s.Write(data, 0, data.Length); WriteBE(s, Crc(t, data));
  }
  static void WriteBE(Stream s, uint v) { s.WriteByte((byte)(v >> 24)); s.WriteByte((byte)(v >> 16)); s.WriteByte((byte)(v >> 8)); s.WriteByte((byte)v); }
  // Background -> alpha. rgb is 3 bytes/pixel (no stride padding); returns 4 bytes/pixel RGBA.
  public static byte[] Cutout(byte[] rgb, int w, int h, int bright) {
    int n = w * h; var bg = new bool[n]; var q = new Queue<int>();
    Func<int, bool> isBg = i => { int r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2]; int lum = (r * 299 + g * 587 + b * 114) / 1000; int mx = Math.Max(r, Math.Max(g, b)), mn = Math.Min(r, Math.Min(g, b)); return (lum > bright && mx - mn < 24) || (mn >= 228 && mx - mn < 14); };
    for (int x = 0; x < w; x++) { foreach (int y in new[] { 0, h - 1 }) { int i = y * w + x; if (!bg[i] && isBg(i)) { bg[i] = true; q.Enqueue(i); } } }
    for (int y = 0; y < h; y++) { foreach (int x in new[] { 0, w - 1 }) { int i = y * w + x; if (!bg[i] && isBg(i)) { bg[i] = true; q.Enqueue(i); } } }
    while (q.Count > 0) { int i = q.Dequeue(), x = i % w, y = i / w;
      if (x > 0 && !bg[i - 1] && isBg(i - 1)) { bg[i - 1] = true; q.Enqueue(i - 1); }
      if (x < w - 1 && !bg[i + 1] && isBg(i + 1)) { bg[i + 1] = true; q.Enqueue(i + 1); }
      if (y > 0 && !bg[i - w] && isBg(i - w)) { bg[i - w] = true; q.Enqueue(i - w); }
      if (y < h - 1 && !bg[i + w] && isBg(i + w)) { bg[i + w] = true; q.Enqueue(i + w); } }
    // Distance (in px, chessboard) from the background, capped at 3, for the feathered ring.
    var dist = new byte[n]; for (int i = 0; i < n; i++) dist[i] = bg[i] ? (byte)0 : (byte)3;
    for (int pass = 1; pass <= 2; pass++) for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int i = y * w + x; if (dist[i] != 3) continue;
      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { int xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; if (dist[yy * w + xx] == pass - 1) { dist[i] = (byte)pass; dx = 2; dy = 2; } } }
    var rgba = new byte[n * 4];
    for (int i = 0; i < n; i++) {
      int r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2], a = 255;
      if (bg[i]) { a = 0; r = g = b = 0; }
      else if (dist[i] <= 2) {
        // color-to-alpha against white: the lightest channel decides how much ink is there.
        int mn = Math.Min(r, Math.Min(g, b)); double al = Math.Min(1.0, (255 - mn) / 85.0);
        if (dist[i] == 2) al = Math.Max(al, 0.5);
        a = (int)Math.Round(al * 255);
        if (a < 8) { a = 0; r = g = b = 0; }
        else if (a < 255) { Func<int, int> un = c => Math.Max(0, Math.Min(255, (int)Math.Round(255 - (255 - c) / al))); r = un(r); g = un(g); b = un(b); }
      }
      rgba[i * 4] = (byte)r; rgba[i * 4 + 1] = (byte)g; rgba[i * 4 + 2] = (byte)b; rgba[i * 4 + 3] = (byte)a;
    }
    return rgba;
  }
  // Median-cut palette (255 colors + index 0 fully transparent) and an 8-bit indexed PNG with tRNS.
  public static void WritePng8(string dst, byte[] rgba, int w, int h) {
    int n = w * h; var hist = new Dictionary<int, long[]>();
    Func<int, int> key = i => ((rgba[i * 4] >> 2) << 16) | ((rgba[i * 4 + 1] >> 2) << 10) | ((rgba[i * 4 + 2] >> 2) << 4) | (rgba[i * 4 + 3] >> 4);
    for (int i = 0; i < n; i++) { if (rgba[i * 4 + 3] == 0) continue; int k = key(i); long[] e; if (!hist.TryGetValue(k, out e)) { e = new long[5]; hist[k] = e; } e[0] += rgba[i * 4]; e[1] += rgba[i * 4 + 1]; e[2] += rgba[i * 4 + 2]; e[3] += rgba[i * 4 + 3]; e[4]++; }
    var colors = new List<long[]>(hist.Values);
    var boxes = new List<List<long[]>> { colors };
    Func<long[], int, double> ch = (e, c) => (double)e[c] / e[4];
    while (boxes.Count < 255) {
      int best = -1, bestCh = 0; double bestScore = 0;
      for (int bi = 0; bi < boxes.Count; bi++) { var bx = boxes[bi]; if (bx.Count < 2) continue; long cnt = 0; foreach (var e in bx) cnt += e[4];
        for (int c = 0; c < 4; c++) { double lo = 1e9, hi = -1e9; foreach (var e in bx) { double v = ch(e, c); if (v < lo) lo = v; if (v > hi) hi = v; }
          double score = (hi - lo) * Math.Sqrt(cnt) * (c == 3 ? 1.5 : 1); if (score > bestScore) { bestScore = score; best = bi; bestCh = c; } } }
      if (best < 0) break;
      var box = boxes[best]; int cc = bestCh; box.Sort((p, q2) => ch(p, cc).CompareTo(ch(q2, cc)));
      long total = 0; foreach (var e in box) total += e[4]; long acc = 0; int cut = 1;
      for (int i = 0; i < box.Count - 1; i++) { acc += box[i][4]; if (acc * 2 >= total) { cut = i + 1; break; } }
      boxes[best] = box.GetRange(0, cut); boxes.Add(box.GetRange(cut, box.Count - cut));
    }
    int pn = boxes.Count + 1; var pal = new int[pn, 4];
    for (int bi = 0; bi < boxes.Count; bi++) { double[] sum = new double[5]; foreach (var e in boxes[bi]) for (int c = 0; c < 5; c++) sum[c] += e[c];
      for (int c = 0; c < 4; c++) pal[bi + 1, c] = (int)Math.Round(sum[c] / sum[4]); }
    var cache = new Dictionary<int, byte>(); var idx = new byte[n];
    for (int i = 0; i < n; i++) {
      if (rgba[i * 4 + 3] == 0) { idx[i] = 0; continue; }
      int k = key(i); byte v;
      if (!cache.TryGetValue(k, out v)) { int r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2], a = rgba[i * 4 + 3]; long bd = long.MaxValue;
        for (int p = 1; p < pn; p++) { long dr = r - pal[p, 0], dg = g - pal[p, 1], db = b - pal[p, 2], da = a - pal[p, 3]; long d = dr * dr * 3 + dg * dg * 4 + db * db * 2 + da * da * 5; if (d < bd) { bd = d; v = (byte)p; } }
        cache[k] = v; }
      idx[i] = v;
    }
    byte[] plte = new byte[pn * 3], trns = new byte[pn];
    for (int p = 0; p < pn; p++) { plte[p * 3] = (byte)pal[p, 0]; plte[p * 3 + 1] = (byte)pal[p, 1]; plte[p * 3 + 2] = (byte)pal[p, 2]; trns[p] = (byte)(p == 0 ? 0 : pal[p, 3]); }
    byte[] raw = new byte[(w + 1) * h];
    for (int y = 0; y < h; y++) { raw[y * (w + 1)] = 0; Buffer.BlockCopy(idx, y * w, raw, y * (w + 1) + 1, w); }
    byte[] z; using (var ms = new MemoryStream()) { ms.WriteByte(0x78); ms.WriteByte(0xDA);
      using (var ds = new DeflateStream(ms, CompressionLevel.Optimal, true)) ds.Write(raw, 0, raw.Length);
      uint s1 = 1, s2 = 0; foreach (byte b in raw) { s1 = (s1 + b) % 65521; s2 = (s2 + s1) % 65521; } WriteBE(ms, (s2 << 16) | s1); z = ms.ToArray(); }
    using (var fs = File.Create(dst)) {
      fs.Write(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }, 0, 8);
      var ihdr = new byte[13]; ihdr[0] = (byte)(w >> 24); ihdr[1] = (byte)(w >> 16); ihdr[2] = (byte)(w >> 8); ihdr[3] = (byte)w; ihdr[4] = (byte)(h >> 24); ihdr[5] = (byte)(h >> 16); ihdr[6] = (byte)(h >> 8); ihdr[7] = (byte)h; ihdr[8] = 8; ihdr[9] = 3;
      Chunk(fs, "IHDR", ihdr); Chunk(fs, "PLTE", plte); Chunk(fs, "tRNS", trns); Chunk(fs, "IDAT", z); Chunk(fs, "IEND", new byte[0]);
    }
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
        if (dst.EndsWith(".png")) {
          var data = output.LockBits(new Rectangle(0, 0, outW, outH), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
          var raw = new byte[data.Stride * outH]; Marshal.Copy(data.Scan0, raw, 0, raw.Length); output.UnlockBits(data);
          var rgb = new byte[outW * outH * 3];
          for (int y = 0; y < outH; y++) for (int x = 0; x < outW; x++) { int s = y * data.Stride + x * 3, t = (y * outW + x) * 3; rgb[t] = raw[s + 2]; rgb[t + 1] = raw[s + 1]; rgb[t + 2] = raw[s]; }
          WritePng8(dst, Cutout(rgb, outW, outH, 242), outW, outH);
          return;
        }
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
foreach ($n in 1..21) { $jobs += ,@(('level-{0:D2}' -f $n), 1000, 728, $true, 0, 0) }
foreach ($n in 1..21) { $jobs += ,@(('mech-{0:D2}' -f $n), 1000, 728, $true, 0, 0) }
foreach ($n in 1..21) { $jobs += ,@(('win-{0:D2}' -f $n), 1000, 728, $true, 0, 0) }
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
  $ext = $(if ($name -match '^(level|mech|win)-\d\d$|^cat-(idle|celebrate|shocked)$') { 'png' } else { 'jpg' })
  $dst = Join-Path $Target "$name.$ext"
  $stale = Join-Path $Target ("$name." + $(if ($ext -eq 'png') { 'jpg' } else { 'png' }))
  if (Test-Path $stale) { try { Remove-Item $stale -Force -ErrorAction Stop } catch { Write-Warning "delete stale $stale by hand" } }
  if (Test-Path $dst) { Remove-Item $dst -Force }  # GDI+ cannot overwrite in place
  [KittingImages]::Save((Resolve-Path $src).Path, $dst, $job[1], $job[2], $job[3], $job[4], $job[5], 82)
  '{0,-18} {1,6} KB' -f $name, [math]::Round((Get-Item $dst).Length / 1KB)
}

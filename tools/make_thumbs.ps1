# =====================================================================
# MHR Deck Lab — pembuat thumbnail kartu (v7.81)
# =====================================================================
# Membuat versi kecil (lebar 240 px, JPEG) dari setiap gambar kartu:
#     images\BP01-001.jpg      ->  images\t\BP01-001.jpg
#     images\en\BP01-001.jpg   ->  images\en\t\BP01-001.jpg
# Thumbnail dipakai situs di tempat kartu tampil kecil (<= ~115 px): Beranda,
# daftar deck mode grid, sampul kecil deck, kartu terkait, Performance, dst.
# Grid kartu utama dan lightbox tetap memakai gambar penuh.
#
# JALANKAN SETIAP KALI menambah atau MENGGANTI gambar kartu (sebelum push):
#     powershell -ExecutionPolicy Bypass -File tools\make_thumbs.ps1
# Hanya thumbnail yang belum ada atau lebih lama dari gambar aslinya yang
# dibuat ulang. Kalau thumbnail belum ada, situs otomatis memakai gambar penuh
# (lihat penangan error "/t/" di index.html), jadi lupa menjalankan skrip ini
# tidak merusak tampilan — hanya kehilangan penghematannya.
# Tambah -All untuk membuat ulang semuanya.
# =====================================================================
param([switch]$All, [int]$Width = 240, [int]$Quality = 82)
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)
$made = 0; $skip = 0; $fail = 0; $before = 0; $after = 0
foreach ($dir in @('images', 'images\en')) {
  $src = Join-Path $root $dir
  $dst = Join-Path $src 't'
  if (-not (Test-Path $dst)) { New-Item -ItemType Directory -Path $dst | Out-Null }
  foreach ($f in Get-ChildItem -Path $src -Filter *.jpg -File) {
    $out = Join-Path $dst $f.Name
    if (-not $All -and (Test-Path $out) -and ((Get-Item $out).LastWriteTime -ge $f.LastWriteTime)) { $skip++; continue }
    try {
      $img = [System.Drawing.Image]::FromFile($f.FullName)
      $w = [Math]::Min($Width, $img.Width)
      $h = [int][Math]::Round($img.Height * $w / $img.Width)
      $bmp = New-Object System.Drawing.Bitmap($w, $h)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $attr = New-Object System.Drawing.Imaging.ImageAttributes
      $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)   # tanpa garis tepi gelap
      $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), 0, 0, $img.Width, $img.Height, [System.Drawing.GraphicsUnit]::Pixel, $attr)
      $bmp.Save($out, $codec, $ep)
      $g.Dispose(); $bmp.Dispose(); $img.Dispose(); $attr.Dispose()
      $made++; $before += $f.Length; $after += (Get-Item $out).Length
    } catch {
      $fail++; Write-Warning ("Gagal: " + $f.FullName + " - " + $_.Exception.Message)
      if ($img) { $img.Dispose() }
    }
  }
}
$kb = { param($b) [Math]::Round($b / 1KB) }
"Thumbnail dibuat: $made, dilewati (sudah terbaru): $skip, gagal: $fail"
if ($made) { "Ukuran: $(& $kb $before) KB asli -> $(& $kb $after) KB thumbnail" }

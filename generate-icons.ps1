Add-Type -AssemblyName System.Drawing

function New-RoundedRectPath([System.Drawing.Drawing2D.GraphicsPath]$path, [float]$x, [float]$y, [float]$w, [float]$h, [float]$radius) {
    $d = $radius * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
}

function New-Icon([int]$size, [string]$outPath) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    $bg = [System.Drawing.Color]::FromArgb(255, 13, 148, 136)
    $fg = [System.Drawing.Color]::FromArgb(255, 255, 255, 255)

    $shape = New-Object System.Drawing.Drawing2D.GraphicsPath
    $margin = [float]($size * 0.06)
    $radius = [float]($size * 0.20)
    New-RoundedRectPath $shape $margin $margin ($size - 2 * $margin) ($size - 2 * $margin) $radius

    $brush = New-Object System.Drawing.SolidBrush($bg)
    $g.FillPath($brush, $shape)

    $pen = New-Object System.Drawing.Pen($fg, [float]($size * 0.085))
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    $m = [float]($size * 0.30)
    foreach ($y in @(0.38, 0.50, 0.62)) {
        $cy = [float]($y * $size)
        $g.DrawLine($pen, $m, $cy, $size - $m, $cy)
    }

    $pen.Dispose()
    $brush.Dispose()
    $shape.Dispose()
    $g.Dispose()

    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

$outDir = Join-Path $PSScriptRoot "icons"
if (-not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

foreach ($size in @(16, 32, 48, 128)) {
    $file = Join-Path $outDir ("icon{0}.png" -f $size)
    New-Icon $size $file
    Write-Host "generated $file"
}
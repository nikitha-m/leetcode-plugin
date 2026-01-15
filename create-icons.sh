#!/bin/bash
# Script to create simple PNG icons using ImageMagick or sips

ICON_DIR="icons"
mkdir -p "$ICON_DIR"

# Check for ImageMagick
if command -v convert &> /dev/null; then
    echo "Using ImageMagick..."
    for size in 16 48 128; do
        convert -size ${size}x${size} xc:'#4ade80' -gravity center -pointsize $((size*3/5)) -font Arial-Bold -fill '#1a1a1a' -annotate +0+0 'L' "$ICON_DIR/icon${size}.png"
    done
    echo "Icons created successfully!"
# Check for sips (macOS)
elif command -v sips &> /dev/null; then
    echo "Using sips (macOS)..."
    # Create a temporary SVG and convert
    for size in 16 48 128; do
        cat > /tmp/icon${size}.svg << EOF
<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#4ade80" rx="2"/>
  <text x="50%" y="50%" font-family="Arial" font-size="$((size*3/5))" font-weight="bold" fill="#1a1a1a" text-anchor="middle" dominant-baseline="central">L</text>
</svg>
EOF
        # Note: sips doesn't directly convert SVG, but we can try
        # For now, create a simple colored square
        sips -s format png -z ${size} ${size} --setProperty format png /tmp/icon${size}.svg --out "$ICON_DIR/icon${size}.png" 2>/dev/null || \
        echo "Note: sips may not support SVG. Please use an online converter or ImageMagick."
    done
else
    echo "Neither ImageMagick nor sips found."
    echo "Please install ImageMagick: brew install imagemagick"
    echo "Or convert the SVG files in icons/ folder using an online tool:"
    echo "  https://cloudconvert.com/svg-to-png"
fi


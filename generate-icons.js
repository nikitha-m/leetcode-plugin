// Simple script to generate extension icons
// Run with: node generate-icons.js

const fs = require('fs');
const path = require('path');

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

// Simple SVG icons that can be converted to PNG
// For now, we'll create a note that users need to add icons
// Or use an online tool to convert SVG to PNG

const svgTemplate = (size) => `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#4ade80" rx="2"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="${size * 0.6}" font-weight="bold" fill="#1a1a1a" text-anchor="middle" dominant-baseline="middle">L</text>
</svg>`;

// Create SVG files (users can convert these to PNG using online tools)
[16, 48, 128].forEach(size => {
  const svg = svgTemplate(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.svg`), svg);
  console.log(`Created icon${size}.svg`);
});

console.log('\nNote: You need to convert the SVG files to PNG format.');
console.log('You can use an online tool like: https://cloudconvert.com/svg-to-png');
console.log('Or install ImageMagick and run:');
console.log('  for size in 16 48 128; do convert icons/icon${size}.svg icons/icon${size}.png; done');


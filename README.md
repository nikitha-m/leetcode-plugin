# LeetCode Problem Tracker

A browser extension for Chrome and Firefox that tracks your LeetCode problem-solving progress with customizable daily goals. Similar to LeetCode's built-in tracker, but with configurable problem counts per day.

## Features

- 🎯 **Customizable Goals**: 2 problems on weekdays, 4 problems on weekends
- 📅 **Calendar Visualization**: See your progress with green indicators (like LeetCode's tracker)
- 🔄 **Auto-tracking**: Automatically detects when you solve problems on LeetCode
- 📊 **Daily Stats**: View today's progress and required problems
- 💾 **Local Storage**: All data stored locally in your browser

## Installation

### Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `leetcode-plugin` folder
5. The extension icon should appear in your toolbar

### Firefox

1. Open Firefox and navigate to `about:debugging`
2. Click "This Firefox" in the left sidebar
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file from the `leetcode-plugin` folder
5. The extension icon should appear in your toolbar

## How It Works

1. **Automatic Detection**: The extension monitors LeetCode pages and detects when you successfully submit a solution
2. **Problem Counting**: Each unique problem solved per day is counted
3. **Visual Feedback**: Days turn green when you meet your goal:
   - **Weekdays** (Mon-Fri): Green after 2 problems
   - **Weekends** (Sat-Sun): Green after 4 problems
4. **Calendar View**: Click the extension icon to see your monthly calendar with progress indicators

## Usage

1. Solve problems on LeetCode as usual
2. The extension automatically tracks your submissions
3. Click the extension icon to view your progress calendar
4. Green squares indicate days where you met your goal
5. Hover over any day to see the problem count

## Files Structure

```
leetcode-plugin/
├── manifest.json       # Extension manifest
├── background.js        # Service worker for data storage
├── content.js          # Script that runs on LeetCode pages
├── popup.html          # Extension popup UI
├── popup.css           # Popup styles
├── popup.js            # Popup logic
├── icons/              # Extension icons (PNG and SVG)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── generate-icons.js   # Script to generate SVG icons
├── create-icons.sh     # Script to convert SVG to PNG (requires ImageMagick)
└── README.md           # This file
```

### Icon Generation

The extension includes placeholder PNG icons. To generate better icons:

1. **Using SVG files**: The `icons/` folder contains SVG files. Convert them to PNG using:
   - Online tool: https://cloudconvert.com/svg-to-png
   - Or use ImageMagick: `./create-icons.sh`

2. **The placeholder icons work fine** for testing, but you may want custom icons for production.

## Customization

To change the problem requirements, edit the `popup.js` file:

```javascript
// In popup.js, find the isWeekendDay function usage
const required = isWeekend ? 4 : 2;  // Change these numbers
```

And in `background.js`:

```javascript
function getRequiredProblems(dateString) {
  return isWeekend(dateString) ? 4 : 2;  // Change these numbers
}
```

## Notes

- The extension only tracks problems solved while the extension is installed
- Data is stored locally in your browser
- Each problem is counted only once per day (duplicate submissions are ignored)
- The extension works on leetcode.com

## Troubleshooting

If problems aren't being tracked:
1. Make sure you're on leetcode.com
2. Refresh the page after installing the extension
3. Check the browser console for any errors
4. Try solving a problem and check if it appears in the popup

## License

MIT


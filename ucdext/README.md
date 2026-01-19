# Website Tracker & Blocker Chrome Extension

A Chrome extension that tracks websites you visit and allows you to schedule blocking for specific websites.

## Features

- Tracks all websites you visit
- Shows detailed statistics and usage patterns
- Colorful dashboard with charts and graphs
- Schedule-based website blocking
- Blocks entire domains and all their subdomains
- Easy-to-use interface

## Installation

1. Download or clone this repository
2. Open Google Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension icon should now appear in your toolbar

## Usage

### Tracking Websites
The extension automatically tracks all websites you visit. No setup required.

### Viewing Statistics
Click the extension icon in your toolbar to see today's statistics, or click "View Full Dashboard" for detailed analytics.

### Blocking Websites
1. Click the extension icon
2. Enter the website URL you want to block (e.g., youtube.com)
3. Select the days you want to block the website
4. Set the start and end times
5. Click "Block Website"

**Note**: When you block a domain (e.g., youtube.com), it will also block all subdomains (e.g., www.youtube.com, music.youtube.com, etc.) and all paths (e.g., youtube.com/watch, youtube.com/feed).

### Enhanced Dashboard
The dashboard now features:
- **Vertical Navigation Bar** for easy section switching
- **Multiple Sections**:
  - Overview: Core statistics and charts
  - User Behavior: Productivity analysis and focus patterns
  - Usage Patterns: Weekly trends and time distribution
  - All Websites: Complete list of tracked sites
- **Beautiful Charts and Visualizations**:
  - Bar charts with gradient fills and animations
  - Line charts with smooth curves
  - Pie and doughnut charts with hover effects
  - Radar charts for multi-dimensional data
  - Polar area charts for proportional data
- **Advanced D3.js Visualizations**:
  - Interactive website relationship network
  - Activity timeline with tooltips
  - Page usage patterns with multiple data dimensions
- **Full Visualization Mode**: Dedicated fullscreen view for detailed data exploration
- **Animations and Interactions**:
  - Bounce and pulse animations for key elements
  - Interactive charts with tooltips
  - Hover effects on all visual elements

## Privacy

All data is stored locally in your browser. No data is sent to any external servers.

## Permissions

- `storage`: To save your tracking data and blocked sites
- `tabs`: To track website visits
- `activeTab`: To monitor active tab
- `scripting`: To manage website blocking
- `alarms`: To check blocking schedules
- `<all_urls>`: To track visits to all websites

## Support

For issues or feature requests, please open an issue on this repository.
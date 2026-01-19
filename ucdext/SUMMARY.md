# Website Tracker & Blocker Chrome Extension - Summary

## Overview
This Chrome extension provides comprehensive website tracking and scheduled blocking capabilities with a visually appealing dashboard for analyzing browsing habits.

## Key Features Implemented

### 1. Website Tracking
- Automatically tracks all websites visited
- Records visit count, time spent, and timestamps
- Stores data locally using Chrome's storage API

### 2. Scheduled Website Blocking
- Block websites based on customizable schedules
- Set specific days and time ranges for blocking
- Blocks entire domains and all their subdomains (e.g., blocking youtube.com also blocks www.youtube.com, music.youtube.com, etc.)
- Redirects to a custom blocked page when accessing restricted sites

### 3. Enhanced Dashboard with Advanced Visualizations
- **Vertical Navigation Bar**: Easy navigation between different dashboard sections
- **Multiple Dashboard Sections**:
  - Overview: Core statistics and charts
  - User Behavior: Productivity analysis, focus patterns, session metrics
  - Usage Patterns: Weekly trends, productivity tracking, time distribution
  - All Websites: Complete list of tracked websites
- **Beautiful Charts and Pie Visualizations**:
  - Bar charts with gradient fills and rounded corners
  - Line charts with smooth curves and animated points
  - Pie and doughnut charts with hover effects
  - Radar charts for multi-dimensional data
  - Polar area charts for proportional data
- **Advanced Chart Libraries**:
  - Chart.js for traditional charts (bar, line, pie, doughnut, radar, polar area)
  - D3.js for interactive visualizations (network graphs, timelines, page usage patterns)
- **Full Visualization Mode**: Dedicated fullscreen view for detailed data exploration
- **Colorful and Interactive UI**:
  - Modern gradient backgrounds
  - Responsive design for all screen sizes
  - Animated transitions between sections
  - Interactive charts with tooltips and animations
  - Bounce and pulse animations for key elements

### 4. User Interface
- Popup interface for quick access to blocking features
- Full dashboard for detailed analytics
- Responsive design that works on different screen sizes
- Modern, colorful UI with gradient backgrounds

## Technical Implementation

### Files Created:
1. **manifest.json** - Extension configuration
2. **background.js** - Core tracking and blocking logic
3. **popup.html/js** - Extension popup interface
4. **dashboard.html/js** - Full analytics dashboard with charts
5. **blocked.html** - Page shown when accessing blocked sites
6. **icons/** - Extension icons in multiple sizes
7. **README.md** - Installation and usage instructions

### Technologies Used:
- Chrome Extension APIs (storage, tabs, scripting, alarms)
- Chart.js for data visualization
- D3.js for advanced interactive visualizations
- Modern CSS (Flexbox, Grid, Gradients)
- JavaScript ES6+

### Permissions Requested:
- `storage` - For saving tracking data and blocked sites
- `tabs` - For tracking website visits
- `activeTab` - For monitoring active tab
- `scripting` - For managing website blocking
- `alarms` - For checking blocking schedules
- `<all_urls>` - For tracking visits to all websites

## How It Works

1. **Tracking**: The background script listens for tab updates and records visits to websites
2. **Blocking**: When a user visits a blocked site (or its subdomains) during scheduled hours, they are redirected to a blocked page
3. **Scheduling**: Users can set specific days and times for website blocking
4. **Analytics**: Data is visualized in the dashboard with interactive charts
5. **Storage**: All data is stored locally in the user's browser

## Privacy
All data is stored locally in the user's browser. No data is transmitted to external servers.
// Background script for Website Tracker & Blocker Extension

// Track website visits
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Extract domain from URL
    const url = new URL(tab.url);
    const domain = url.hostname;
    
    // Don't track chrome:// or extension pages
    if (!tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
      // Save visit data
      saveVisitData(domain, tab.url, new Date().toISOString());
    }
  }
});

// Listen for tab activation to track active time
chrome.tabs.onActivated.addListener(activeInfo => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (chrome.runtime.lastError) {
      console.log(chrome.runtime.lastError.message);
      return;
    }
    
    if (tab.url) {
      const url = new URL(tab.url);
      const domain = url.hostname;
      
      if (!tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
        updateActiveTime(domain);
      }
    }
  });
});

// Function to save visit data
async function saveVisitData(domain, fullUrl, timestamp) {
  try {
    // Get existing data
    const data = await chrome.storage.local.get(['visits', 'blockedSites']);
    
    // Check if site is blocked
    const blockedSites = data.blockedSites || {};
    const now = new Date();
    
    // Check if this domain or any of its patterns is blocked right now
    for (const [blockedDomain, schedule] of Object.entries(blockedSites)) {
      if (isDomainMatch(domain, blockedDomain) && isInSchedule(schedule, now)) {
        // Redirect to blocked page with domain info
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          chrome.tabs.update(tabs[0].id, {url: chrome.runtime.getURL(`blocked.html?domain=${encodeURIComponent(domain)}&blockedDomain=${encodeURIComponent(blockedDomain)}`)});
        });
        return;
      }
    }
    
    // Update visits data
    const visits = data.visits || {};
    
    if (!visits[domain]) {
      visits[domain] = {
        count: 0,
        urls: [],
        firstVisit: timestamp,
        totalTime: 0,
        lastVisit: timestamp
      };
    }
    
    visits[domain].count += 1;
    visits[domain].lastVisit = timestamp;
    
    // Store unique URLs
    if (!visits[domain].urls.includes(fullUrl)) {
      visits[domain].urls.push(fullUrl);
    }
    
    // Save updated data
    await chrome.storage.local.set({ visits });
  } catch (error) {
    console.error('Error saving visit data:', error);
  }
}

// Function to check if a domain matches a blocked domain pattern
function isDomainMatch(currentDomain, blockedDomain) {
  // Exact match
  if (currentDomain === blockedDomain) {
    return true;
  }
  
  // Check for subdomain matches (e.g., www.youtube.com matches youtube.com)
  if (currentDomain.endsWith('.' + blockedDomain)) {
    return true;
  }
  
  return false;
}

// Function to update active time for a domain
async function updateActiveTime(domain) {
  try {
    const data = await chrome.storage.local.get(['visits']);
    const visits = data.visits || {};
    
    if (visits[domain]) {
      // Simple approach: increment by 1 minute for each activation
      visits[domain].totalTime = (visits[domain].totalTime || 0) + 1;
      await chrome.storage.local.set({ visits });
    }
  } catch (error) {
    console.error('Error updating active time:', error);
  }
}

// Function to check if current time is within scheduled block time
function isInSchedule(schedule, now) {
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTime = currentHour * 60 + currentMinute;
  
  // Check if schedule exists for today
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = dayNames[currentDay];
  
  if (schedule.days && schedule.days.includes(today)) {
    // Convert start time to minutes
    const [startHour, startMinute] = schedule.startTime.split(':').map(Number);
    const startTime = startHour * 60 + startMinute;
    
    // Convert end time to minutes
    const [endHour, endMinute] = schedule.endTime.split(':').map(Number);
    const endTime = endHour * 60 + endMinute;
    
    // Check if current time is within schedule
    return currentTime >= startTime && currentTime <= endTime;
  }
  
  return false;
}

// Listen for alarms to check blocking schedules
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'checkBlockingSchedule') {
    const data = await chrome.storage.local.get(['blockedSites']);
    const blockedSites = data.blockedSites || {};
    
    // Get current active tab
    chrome.tabs.query({active: true, currentWindow: true}, async (tabs) => {
      if (tabs.length > 0 && tabs[0].url) {
        try {
          const url = new URL(tabs[0].url);
          const domain = url.hostname;
          
          // Check if this domain or any of its patterns is blocked right now
          for (const [blockedDomain, schedule] of Object.entries(blockedSites)) {
            if (isDomainMatch(domain, blockedDomain) && isInSchedule(schedule, new Date())) {
              chrome.tabs.update(tabs[0].id, {url: chrome.runtime.getURL(`blocked.html?domain=${encodeURIComponent(domain)}&blockedDomain=${encodeURIComponent(blockedDomain)}`)});
              return;
            }
          }
        } catch (error) {
          console.error('Error checking blocking schedule:', error);
        }
      }
    });
  }
});

// Create alarm to check blocking schedule every minute
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create('checkBlockingSchedule', {
    periodInMinutes: 1
  });
});

// Also create alarm when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create('checkBlockingSchedule', {
    periodInMinutes: 1
  });
  
  // Initialize with some dummy data for testing
  initializeDummyData();
});

// Function to initialize dummy data for testing
async function initializeDummyData() {
  try {
    // Check if we already have data
    const data = await chrome.storage.local.get(['visits', 'blockedSites']);
    
    // Only add dummy data if there's no existing data
    if (!data.visits || Object.keys(data.visits).length === 0) {
      const dummyVisits = {
        'google.com': {
          count: 120,
          urls: ['https://google.com', 'https://google.com/search'],
          firstVisit: '2023-01-01T10:00:00Z',
          totalTime: 45,
          lastVisit: '2023-01-10T15:30:00Z'
        },
        'youtube.com': {
          count: 95,
          urls: ['https://youtube.com', 'https://youtube.com/watch'],
          firstVisit: '2023-01-02T11:00:00Z',
          totalTime: 90,
          lastVisit: '2023-01-10T16:45:00Z'
        },
        'facebook.com': {
          count: 80,
          urls: ['https://facebook.com', 'https://facebook.com/feed'],
          firstVisit: '2023-01-03T12:00:00Z',
          totalTime: 30,
          lastVisit: '2023-01-09T14:20:00Z'
        },
        'github.com': {
          count: 65,
          urls: ['https://github.com', 'https://github.com/repo'],
          firstVisit: '2023-01-04T09:00:00Z',
          totalTime: 65,
          lastVisit: '2023-01-08T11:15:00Z'
        },
        'stackoverflow.com': {
          count: 55,
          urls: ['https://stackoverflow.com', 'https://stackoverflow.com/questions'],
          firstVisit: '2023-01-05T13:00:00Z',
          totalTime: 55,
          lastVisit: '2023-01-07T17:30:00Z'
        }
      };
      
      const dummyBlockedSites = {
        'twitter.com': {
          days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          startTime: '09:00',
          endTime: '17:00'
        },
        'reddit.com': {
          days: ['saturday', 'sunday'],
          startTime: '00:00',
          endTime: '23:59'
        }
      };
      
      await chrome.storage.local.set({
        visits: dummyVisits,
        blockedSites: dummyBlockedSites
      });
      
      console.log('Dummy data initialized successfully');
    }
  } catch (error) {
    console.error('Error initializing dummy data:', error);
  }
}
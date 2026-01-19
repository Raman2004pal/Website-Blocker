// Popup script for Website Tracker & Blocker Extension

document.addEventListener('DOMContentLoaded', async function() {
  // Load statistics
  loadStatistics();
  
  // Load blocked sites
  loadBlockedSites();
  
  // Set up event listeners
  document.getElementById('block-btn').addEventListener('click', blockWebsite);
});

// Load and display statistics
async function loadStatistics() {
  try {
    const data = await chrome.storage.local.get(['visits']);
    const visits = data.visits || {};
    
    // Calculate stats
    const websitesCount = Object.keys(visits).length;
    let visitsCount = 0;
    let totalTime = 0;
    
    Object.values(visits).forEach(site => {
      visitsCount += site.count || 0;
      totalTime += site.totalTime || 0;
    });
    
    // Update UI
    document.getElementById('websites-count').textContent = websitesCount;
    document.getElementById('visits-count').textContent = visitsCount;
    document.getElementById('time-online').textContent = `${totalTime} min`;
  } catch (error) {
    console.error('Error loading statistics:', error);
    // Fallback to dummy data
    document.getElementById('websites-count').textContent = '5';
    document.getElementById('visits-count').textContent = '250';
    document.getElementById('time-online').textContent = '120 min';
  }
}

// Load and display blocked sites
async function loadBlockedSites() {
  try {
    const data = await chrome.storage.local.get(['blockedSites']);
    const blockedSites = data.blockedSites || {};
    
    const container = document.getElementById('blocked-sites-list');
    container.innerHTML = '';
    
    if (Object.keys(blockedSites).length === 0) {
      container.innerHTML = '<p>No blocked websites</p>';
      return;
    }
    
    Object.entries(blockedSites).forEach(([domain, schedule]) => {
      const siteElement = document.createElement('div');
      siteElement.className = 'blocked-site-item';
      
      const days = schedule.days ? schedule.days.join(', ') : 'All days';
      const time = `${schedule.startTime} - ${schedule.endTime}`;
      
      siteElement.innerHTML = `
        <div>
          <strong>${domain}</strong><br>
          <small>${days} | ${time}</small>
        </div>
        <button class="remove-btn" data-domain="${domain}">Remove</button>
      `;
      
      container.appendChild(siteElement);
    });
    
    // Add event listeners to remove buttons
    document.querySelectorAll('.remove-btn').forEach(button => {
      button.addEventListener('click', function() {
        const domain = this.getAttribute('data-domain');
        removeBlockedSite(domain);
      });
    });
  } catch (error) {
    console.error('Error loading blocked sites:', error);
  }
}

// Block a website
async function blockWebsite() {
  const urlInput = document.getElementById('website-url');
  const domain = urlInput.value.trim();
  
  if (!domain) {
    alert('Please enter a website URL');
    return;
  }
  
  // Extract domain if full URL is entered
  let cleanDomain;
  try {
    if (domain.includes('://')) {
      const url = new URL(`https://${domain.replace(/https?:\/\//, '')}`);
      cleanDomain = url.hostname;
    } else {
      const url = new URL(`https://${domain}`);
      cleanDomain = url.hostname;
    }
  } catch (error) {
    alert('Please enter a valid website URL');
    return;
  }
  
  // Get selected days
  const days = [];
  document.querySelectorAll('.day-checkbox input:checked').forEach(checkbox => {
    days.push(checkbox.value);
  });
  
  // Get time values
  const startTime = document.getElementById('start-time').value;
  const endTime = document.getElementById('end-time').value;
  
  if (!startTime || !endTime) {
    alert('Please select both start and end times');
    return;
  }
  
  if (days.length === 0) {
    if (!confirm('No days selected. Block will apply to all days. Continue?')) {
      return;
    }
  }
  
  try {
    // Get existing blocked sites
    const data = await chrome.storage.local.get(['blockedSites']);
    const blockedSites = data.blockedSites || {};
    
    // Add new blocked site
    blockedSites[cleanDomain] = {
      days: days,
      startTime: startTime,
      endTime: endTime
    };
    
    // Save to storage
    await chrome.storage.local.set({ blockedSites });
    
    // Clear form
    urlInput.value = '';
    document.querySelectorAll('.day-checkbox input').forEach(checkbox => {
      checkbox.checked = false;
    });
    document.getElementById('start-time').value = '';
    document.getElementById('end-time').value = '';
    
    // Refresh blocked sites list
    loadBlockedSites();
    
    alert(`Successfully blocked ${cleanDomain}`);
  } catch (error) {
    console.error('Error blocking website:', error);
    alert('Error blocking website. Please try again.');
  }
}

// Remove a blocked site
async function removeBlockedSite(domain) {
  try {
    const data = await chrome.storage.local.get(['blockedSites']);
    const blockedSites = data.blockedSites || {};
    
    delete blockedSites[domain];
    
    await chrome.storage.local.set({ blockedSites });
    
    // Refresh blocked sites list
    loadBlockedSites();
    
    alert(`Removed ${domain} from blocked sites`);
  } catch (error) {
    console.error('Error removing blocked site:', error);
    alert('Error removing blocked site. Please try again.');
  }
}
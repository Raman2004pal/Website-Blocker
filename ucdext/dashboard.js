// Dashboard script for Website Tracker & Blocker Extension

let visitsChart, timeChart, hourlyChart, productivityChart, focusChart, categoryChart;
let weeklyChart, productivityTrendChart, timeDistributionChart;
let pagePatternChart;

document.addEventListener('DOMContentLoaded', async function() {
  // Set up navigation
  setupNavigation();
  
  // Set up full visualization mode
  setupFullVizMode();
  
  // Load and display all data
  await loadDashboardData();
  
  // Create dummy visualizations for behavior and patterns sections
  createBehaviorVisualizations();
  createPatternVisualizations();
});

// Set up vertical navigation
function setupNavigation() {
  const navLinks = document.querySelectorAll('.nav-links li');
  const sections = document.querySelectorAll('.section');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      const sectionId = this.getAttribute('data-section');
      
      // Update active nav link
      navLinks.forEach(nav => nav.classList.remove('active'));
      this.classList.add('active');
      
      // Show selected section
      sections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
          section.classList.add('active');
          
          // Load D3 visualizations for specific sections if needed
          if (sectionId === 'behavior' || sectionId === 'patterns') {
            chrome.storage.local.get(['visits']).then(data => {
              const visits = data.visits || {};
              if (sectionId === 'behavior') {
                createNetworkVisualization(visits);
              } else if (sectionId === 'patterns') {
                createTimelineVisualization(visits);
                createPagePatternVisualization(visits);
              }
            }).catch(error => {
              console.error('Error loading data for D3 visualizations:', error);
              // Use empty data for visualizations
              if (sectionId === 'behavior') {
                createNetworkVisualization({});
              } else if (sectionId === 'patterns') {
                createTimelineVisualization({});
                createPagePatternVisualization({});
              }
            });
          }
        }
      });
    });
  });
}

// Set up full visualization mode
async function setupFullVizMode() {
  const fullVizBtn = document.getElementById('full-viz-btn');
  const closeVizBtn = document.getElementById('close-viz-btn');
  const fullVizModal = document.getElementById('full-viz-modal');
  
  if (fullVizBtn) {
    fullVizBtn.addEventListener('click', async function() {
      fullVizModal.style.display = 'flex';
      const data = await chrome.storage.local.get(['visits']);
      const visits = data.visits || {};
      createFullPagePatternVisualization(visits);
    });
  }
  
  if (closeVizBtn) {
    closeVizBtn.addEventListener('click', function() {
      fullVizModal.style.display = 'none';
    });
  }
}

// Load all dashboard data
async function loadDashboardData() {
  try {
    const data = await chrome.storage.local.get(['visits']);
    const visits = data.visits || {};
    
    if (Object.keys(visits).length > 0) {
      // If we have real data, update the charts
      updateSummaryStats(visits);
      createVisitsChart(visits);
      createTimeChart(visits);
      createHourlyChart(visits);
      populateWebsitesTable(visits);
      await createD3Visualizations(visits);
    } else {
      // Fallback to dummy data if there's no real data
      createVisitsChartWithDummyData();
      createTimeChartWithDummyData();
      createHourlyChartWithDummyData();
      populateWebsitesTable({});
      // Create D3 visualizations with dummy data
      await createD3Visualizations({});
    }
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    // Fallback to dummy data if there's an error
    createVisitsChartWithDummyData();
    createTimeChartWithDummyData();
    createHourlyChartWithDummyData();
    populateWebsitesTable({});
    // Create D3 visualizations with dummy data
    await createD3Visualizations({});
  }
}

// Update summary statistics
function updateSummaryStats(visits) {
  const websitesCount = Object.keys(visits).length;
  let visitsCount = 0;
  let totalTime = 0;
  let mostVisitedSite = '-';
  let maxVisits = 0;
  
  Object.entries(visits).forEach(([domain, siteData]) => {
    visitsCount += siteData.count || 0;
    totalTime += siteData.totalTime || 0;
    
    if ((siteData.count || 0) > maxVisits) {
      maxVisits = siteData.count || 0;
      mostVisitedSite = domain;
    }
  });
  
  document.getElementById('total-websites').textContent = websitesCount;
  document.getElementById('total-visits').textContent = visitsCount;
  document.getElementById('time-today').textContent = `${totalTime} min`;
  document.getElementById('most-visited').textContent = mostVisitedSite;
}

// Create visits chart with real data
function createVisitsChart(visits) {
  const ctx = document.getElementById('visitsChart').getContext('2d');
  
  // Sort websites by visit count and take top 10
  const sortedWebsites = Object.entries(visits)
    .sort((a, b) => (b[1].count || 0) - (a[1].count || 0))
    .slice(0, 10);
  
  const labels = sortedWebsites.map(([domain]) => domain);
  const data = sortedWebsites.map(([_, siteData]) => siteData.count || 0);
  
  // Destroy existing chart if it exists
  if (visitsChart) {
    visitsChart.destroy();
  }
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(106, 176, 76, 1)');
  gradient.addColorStop(1, 'rgba(106, 176, 76, 0.2)');
  
  visitsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Number of Visits',
        data: data,
        backgroundColor: gradient,
        borderColor: 'rgba(106, 176, 76, 1)',
        borderWidth: 2,
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(106, 176, 76, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(106, 176, 76, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
}

// Create visits chart with dummy data
function createVisitsChartWithDummyData() {
  const ctx = document.getElementById('visitsChart').getContext('2d');
  
  // Dummy data
  const labels = ['google.com', 'youtube.com', 'facebook.com', 'github.com', 'stackoverflow.com', 'twitter.com', 'reddit.com', 'amazon.com', 'wikipedia.org', 'linkedin.com'];
  const data = [120, 95, 80, 65, 55, 50, 45, 40, 35, 30];
  
  // Destroy existing chart if it exists
  if (visitsChart) {
    visitsChart.destroy();
  }
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(106, 176, 76, 1)');
  gradient.addColorStop(1, 'rgba(106, 176, 76, 0.2)');
  
  visitsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Number of Visits',
        data: data,
        backgroundColor: gradient,
        borderColor: 'rgba(106, 176, 76, 1)',
        borderWidth: 2,
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(106, 176, 76, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(106, 176, 76, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
}

// Create time chart with real data
function createTimeChart(visits) {
  const ctx = document.getElementById('timeChart').getContext('2d');
  
  // Sort websites by time spent and take top 10
  const sortedWebsites = Object.entries(visits)
    .sort((a, b) => (b[1].totalTime || 0) - (a[1].totalTime || 0))
    .slice(0, 10);
  
  const labels = sortedWebsites.map(([domain]) => domain);
  const data = sortedWebsites.map(([_, siteData]) => siteData.totalTime || 0);
  
  // Destroy existing chart if it exists
  if (timeChart) {
    timeChart.destroy();
  }
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(243, 156, 18, 1)');
  gradient.addColorStop(1, 'rgba(243, 156, 18, 0.2)');
  
  timeChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Time Spent (minutes)',
        data: data,
        backgroundColor: gradient,
        borderColor: 'rgba(243, 156, 18, 1)',
        borderWidth: 2,
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(243, 156, 18, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(243, 156, 18, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
}

// Create time chart with dummy data
function createTimeChartWithDummyData() {
  const ctx = document.getElementById('timeChart').getContext('2d');
  
  // Dummy data
  const labels = ['google.com', 'youtube.com', 'facebook.com', 'github.com', 'stackoverflow.com', 'twitter.com', 'reddit.com', 'amazon.com', 'wikipedia.org', 'linkedin.com'];
  const data = [45, 90, 30, 65, 55, 25, 20, 40, 35, 50];
  
  // Destroy existing chart if it exists
  if (timeChart) {
    timeChart.destroy();
  }
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(243, 156, 18, 1)');
  gradient.addColorStop(1, 'rgba(243, 156, 18, 0.2)');
  
  timeChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Time Spent (minutes)',
        data: data,
        backgroundColor: gradient,
        borderColor: 'rgba(243, 156, 18, 1)',
        borderWidth: 2,
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(243, 156, 18, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(243, 156, 18, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
}

// Create hourly chart with real data
function createHourlyChart(visits) {
  const ctx = document.getElementById('hourlyChart').getContext('2d');
  
  // Initialize hourly data
  const hourlyData = new Array(24).fill(0);
  
  // Aggregate visits by hour
  Object.values(visits).forEach(siteData => {
    // For simplicity, we'll use lastVisit time
    // In a real implementation, you might want to track visit times more precisely
    if (siteData.lastVisit) {
      try {
        const hour = new Date(siteData.lastVisit).getHours();
        hourlyData[hour] += siteData.count || 0;
      } catch (error) {
        console.error('Error parsing date:', error);
      }
    }
  });
  
  const labels = Array.from({length: 24}, (_, i) => `${i}:00`);
  
  // Destroy existing chart if it exists
  if (hourlyChart) {
    hourlyChart.destroy();
  }
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(52, 152, 219, 1)');
  gradient.addColorStop(1, 'rgba(52, 152, 219, 0.2)');
  
  hourlyChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Visits by Hour',
        data: hourlyData,
        backgroundColor: gradient,
        borderColor: 'rgba(52, 152, 219, 1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(52, 152, 219, 1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      plugins: {
        tooltip: {
          backgroundColor: 'rgba(52, 152, 219, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(52, 152, 219, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
}

// Create hourly chart with dummy data
function createHourlyChartWithDummyData() {
  const ctx = document.getElementById('hourlyChart').getContext('2d');
  
  // Dummy data - peak hours during day
  const hourlyData = [5, 3, 2, 1, 1, 2, 8, 15, 25, 30, 35, 40, 38, 35, 42, 45, 50, 48, 40, 30, 25, 20, 15, 10];
  
  const labels = Array.from({length: 24}, (_, i) => `${i}:00`);
  
  // Destroy existing chart if it exists
  if (hourlyChart) {
    hourlyChart.destroy();
  }
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(52, 152, 219, 1)');
  gradient.addColorStop(1, 'rgba(52, 152, 219, 0.2)');
  
  hourlyChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Visits by Hour',
        data: hourlyData,
        backgroundColor: gradient,
        borderColor: 'rgba(52, 152, 219, 1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: 'rgba(52, 152, 219, 1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      plugins: {
        tooltip: {
          backgroundColor: 'rgba(52, 152, 219, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(52, 152, 219, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
}

// Populate websites table
function populateWebsitesTable(visits) {
  const tbody = document.getElementById('websites-table-body');
  tbody.innerHTML = '';
  
  // If no visits data, show dummy data
  if (Object.keys(visits).length === 0) {
    // Add dummy data
    const dummyData = [
      {domain: 'google.com', count: 120, time: 45, first: '2023-01-01', last: '2023-01-10'},
      {domain: 'youtube.com', count: 95, time: 90, first: '2023-01-02', last: '2023-01-10'},
      {domain: 'facebook.com', count: 80, time: 30, first: '2023-01-03', last: '2023-01-09'},
      {domain: 'github.com', count: 65, time: 65, first: '2023-01-04', last: '2023-01-08'},
      {domain: 'stackoverflow.com', count: 55, time: 55, first: '2023-01-05', last: '2023-01-07'}
    ];
    
    dummyData.forEach(item => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${item.domain}</td>
        <td>${item.count}</td>
        <td>${item.time}</td>
        <td>${item.first}</td>
        <td>${item.last}</td>
      `;
      tbody.appendChild(row);
    });
    return;
  }
  
  // Sort websites by visit count
  const sortedWebsites = Object.entries(visits)
    .sort((a, b) => (b[1].count || 0) - (a[1].count || 0));
  
  sortedWebsites.forEach(([domain, siteData]) => {
    const row = document.createElement('tr');
    
    // Format dates
    const firstVisit = siteData.firstVisit ? new Date(siteData.firstVisit).toLocaleDateString() : '-';
    const lastVisit = siteData.lastVisit ? new Date(siteData.lastVisit).toLocaleDateString() : '-';
    
    row.innerHTML = `
      <td>${domain}</td>
      <td>${siteData.count || 0}</td>
      <td>${siteData.totalTime || 0}</td>
      <td>${firstVisit}</td>
      <td>${lastVisit}</td>
    `;
    
    tbody.appendChild(row);
  });
}

// Create behavior visualizations with dummy data
function createBehaviorVisualizations() {
  // Productivity Chart
  const productivityCtx = document.getElementById('productivityChart').getContext('2d');
  productivityChart = new Chart(productivityCtx, {
    type: 'doughnut',
    data: {
      labels: ['Productive', 'Neutral', 'Distracting'],
      datasets: [{
        data: [45, 30, 25],
        backgroundColor: [
          'rgba(46, 204, 113, 0.8)',
          'rgba(241, 196, 15, 0.8)',
          'rgba(231, 76, 60, 0.8)'
        ],
        borderColor: [
          'rgba(46, 204, 113, 1)',
          'rgba(241, 196, 15, 1)',
          'rgba(231, 76, 60, 1)'
        ],
        borderWidth: 1,
        hoverOffset: 15
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(0, 0, 0, 0.8)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
  
  // Focus Chart
  const focusCtx = document.getElementById('focusChart').getContext('2d');
  focusChart = new Chart(focusCtx, {
    type: 'radar',
    data: {
      labels: ['Morning', 'Midday', 'Afternoon', 'Evening', 'Night'],
      datasets: [{
        label: 'Focus Level',
        data: [70, 85, 60, 40, 30],
        fill: true,
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
        borderColor: 'rgba(153, 102, 255, 1)',
        pointBackgroundColor: 'rgba(153, 102, 255, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(153, 102, 255, 1)',
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: {
            display: true
          },
          suggestedMin: 0,
          suggestedMax: 100,
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      plugins: {
        tooltip: {
          backgroundColor: 'rgba(153, 102, 255, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(153, 102, 255, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
  
  // Category Chart
  const categoryCtx = document.getElementById('categoryChart').getContext('2d');
  categoryChart = new Chart(categoryCtx, {
    type: 'pie',
    data: {
      labels: ['Social Media', 'Entertainment', 'Work', 'News', 'Shopping', 'Other'],
      datasets: [{
        data: [25, 20, 15, 15, 10, 15],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)'
        ],
        borderWidth: 1,
        hoverOffset: 15
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(0, 0, 0, 0.8)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
  
  // Update metrics with dummy data
  document.getElementById('avg-session').textContent = '12 min';
  document.getElementById('sessions-day').textContent = '24';
  document.getElementById('bounce-rate').textContent = '32%';
  document.getElementById('peak-hour').textContent = '2 PM';
}

// Create pattern visualizations with dummy data
function createPatternVisualizations() {
  // Weekly Chart
  const weeklyCtx = document.getElementById('weeklyChart').getContext('2d');
  weeklyChart = new Chart(weeklyCtx, {
    type: 'bar',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Website Visits',
        data: [45, 52, 48, 60, 55, 35, 40],
        backgroundColor: 'rgba(26, 188, 156, 0.8)',
        borderColor: 'rgba(26, 188, 156, 1)',
        borderWidth: 1,
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true
        }
      },
      plugins: {
        tooltip: {
          backgroundColor: 'rgba(26, 188, 156, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(26, 188, 156, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
  
  // Productivity Trend Chart
  const productivityTrendCtx = document.getElementById('productivityTrendChart').getContext('2d');
  productivityTrendChart = new Chart(productivityTrendCtx, {
    type: 'line',
    data: {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [{
        label: 'Productivity Score',
        data: [65, 70, 75, 68],
        fill: false,
        borderColor: 'rgba(230, 126, 34, 1)',
        tension: 0.1,
        pointBackgroundColor: 'rgba(230, 126, 34, 1)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      },
      plugins: {
        tooltip: {
          backgroundColor: 'rgba(230, 126, 34, 0.9)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(230, 126, 34, 1)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
  
  // Time Distribution Chart
  const timeDistributionCtx = document.getElementById('timeDistributionChart').getContext('2d');
  timeDistributionChart = new Chart(timeDistributionCtx, {
    type: 'polarArea',
    data: {
      labels: ['Work Hours', 'Morning', 'Lunch', 'Evening', 'Night'],
      datasets: [{
        label: 'Time Distribution',
        data: [30, 15, 5, 25, 25],
        backgroundColor: [
          'rgba(142, 68, 173, 0.8)',
          'rgba(52, 152, 219, 0.8)',
          'rgba(46, 204, 113, 0.8)',
          'rgba(241, 196, 15, 0.8)',
          'rgba(230, 126, 34, 0.8)'
        ],
        borderColor: [
          'rgba(142, 68, 173, 1)',
          'rgba(52, 152, 219, 1)',
          'rgba(46, 204, 113, 1)',
          'rgba(241, 196, 15, 1)',
          'rgba(230, 126, 34, 1)'
        ],
        borderWidth: 1,
        hoverOffset: 15
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          titleColor: 'white',
          bodyColor: 'white',
          borderColor: 'rgba(0, 0, 0, 0.8)',
          borderWidth: 1,
          cornerRadius: 10
        }
      },
      animation: {
        animateRotate: true,
        animateScale: true
      }
    }
  });
  
  // Update metrics with dummy data
  document.getElementById('pages-session').textContent = '4.2';
  document.getElementById('avg-time-site').textContent = '3.5 min';
  document.getElementById('returning-visits').textContent = '68%';
  document.getElementById('new-returning').textContent = '32% / 68%';
}

// Create D3.js visualizations
async function createD3Visualizations(visits) {
  // Create website relationship network
  createNetworkVisualization(visits);
  
  // Create activity timeline
  createTimelineVisualization(visits);
  
  // Create page usage patterns visualization
  createPagePatternVisualization(visits);
}

// Create network visualization with D3.js
function createNetworkVisualization(visits) {
  const width = document.getElementById('network-container').clientWidth;
  const height = 400;
  
  // Clear container
  document.getElementById('network-container').innerHTML = '';
  
  // Create SVG
  const svg = d3.select('#network-container')
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  if (!visits || Object.keys(visits).length === 0) {
    // Display a message if no data is available
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .text('No data available to display network visualization.');
    return;
  }

  // Dummy data for network
  const nodes = Object.keys(visits).map((domain, i) => ({
    id: domain,
    group: (i % 4) + 1, // Create different groups for variety
    visits: visits[domain].count || 1
  }));

  // Create dummy links between nodes
  const links = [];
  if (nodes.length > 1) {
    // Connect nodes in a chain pattern for visualization
    for (let i = 0; i < nodes.length - 1; i++) {
      links.push({
        source: nodes[i].id,
        target: nodes[i + 1].id,
        value: Math.min(nodes[i].visits, nodes[i + 1].visits)
      });
    }
    
    // Add some additional random connections
    if (nodes.length > 3) {
      for (let i = 0; i < Math.min(3, nodes.length - 2); i++) {
        const sourceIdx = Math.floor(Math.random() * nodes.length);
        let targetIdx = Math.floor(Math.random() * nodes.length);
        // Ensure source and target are different
        while (targetIdx === sourceIdx) {
          targetIdx = Math.floor(Math.random() * nodes.length);
        }
        links.push({
          source: nodes[sourceIdx].id,
          target: nodes[targetIdx].id,
          value: Math.min(nodes[sourceIdx].visits, nodes[targetIdx].visits)
        });
      }
    }
  }

  
  // Create simulation
  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id).distance(100))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2));
  
  // Create links
  const link = svg.append('g')
    .attr('class', 'links')
    .selectAll('line')
    .data(links)
    .enter()
    .append('line')
    .attr('class', 'link')
    .attr('stroke-width', d => Math.sqrt(d.value))
    .attr('opacity', 0.6);
  
  // Create nodes
  const node = svg.append('g')
    .attr('class', 'nodes')
    .selectAll('circle')
    .data(nodes)
    .enter()
    .append('circle')
    .attr('class', 'node')
    .attr('r', d => Math.sqrt(d.visits) * 0.8)
    .attr('fill', d => {
      if (d.group === 1) return '#ff6b6b';
      if (d.group === 2) return '#4ecdc4';
      if (d.group === 3) return '#45b7d1';
      if (d.group === 4) return '#96ceb4';
      return '#feca57';
    })
    .call(d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended))
    .on('mouseover', function(event, d) {
      d3.select(this).attr('r', Math.sqrt(d.visits) * 1.2);
    })
    .on('mouseout', function(event, d) {
      d3.select(this).attr('r', Math.sqrt(d.visits) * 0.8);
    });
  
  // Add labels
  const label = svg.append('g')
    .attr('class', 'labels')
    .selectAll('text')
    .data(nodes)
    .enter()
    .append('text')
    .text(d => d.id)
    .attr('font-size', 10)
    .attr('dx', 12)
    .attr('dy', 4)
    .attr('fill', '#333')
    .attr('font-weight', 'bold');
  
  // Update positions
  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);
    
    node
      .attr('cx', d => d.x)
      .attr('cy', d => d.y);
    
    label
      .attr('x', d => d.x)
      .attr('y', d => d.y);
  });
  
  // Drag functions
  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }
  
  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }
  
  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }
}

// Create timeline visualization with D3.js
function createTimelineVisualization(visits) {
  const width = document.getElementById('timeline-container').clientWidth;
  const height = 300;
  
  // Clear container
  document.getElementById('timeline-container').innerHTML = '';
  
  // Create SVG
  const svg = d3.select('#timeline-container')
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  if (!visits || Object.keys(visits).length === 0) {
    // Display a message if no data is available
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .text('No data available to display timeline visualization.');
    return;
  }

  // Dummy timeline data
  const data = Object.values(visits).map(site => ({
    date: site.lastVisit ? new Date(site.lastVisit) : new Date(),
    value: site.count || 0
  }));

  // Filter out invalid dates
  const validData = data.filter(d => d.date instanceof Date && !isNaN(d.date));
  
  // If no valid data, create dummy data for demonstration
  const finalData = validData.length > 0 ? validData : [
    { date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), value: 10 },
    { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), value: 15 },
    { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), value: 8 },
    { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), value: 20 },
    { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), value: 12 },
    { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), value: 18 },
    { date: new Date(), value: 25 }
  ];
  
  // Parse dates
  finalData.forEach(d => {
    if (!(d.date instanceof Date)) {
      d.date = new Date(d.date);
    }
  });
  
  // Set up scales
  const xScale = d3.scaleTime()
    .domain(d3.extent(finalData, d => d.date))
    .range([50, width - 50]);
  
  const yScale = d3.scaleLinear()
    .domain([0, d3.max(finalData, d => d.value)])
    .range([height - 50, 50]);
  
  // Create line generator
  const line = d3.line()
    .x(d => xScale(d.date))
    .y(d => yScale(d.value))
    .curve(d3.curveMonotoneX);
  
  // Add X axis
  svg.append('g')
    .attr('transform', `translate(0, ${height - 50})`)
    .call(d3.axisBottom(xScale).tickFormat(d3.timeFormat('%m/%d')))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .style('text-anchor', 'end')
    .style('font-size', '12px');
  
  // Add Y axis
  svg.append('g')
    .attr('transform', 'translate(50, 0)')
    .call(d3.axisLeft(yScale))
    .style('font-size', '12px');
  
  // Add line
  svg.append('path')
    .datum(finalData)
    .attr('fill', 'none')
    .attr('stroke', '#ff6b6b')
    .attr('stroke-width', 3)
    .attr('d', line)
    .attr('class', 'line');
  
  // Add dots
  svg.selectAll('.dot')
    .data(finalData)
    .enter()
    .append('circle')
    .attr('class', 'dot')
    .attr('cx', d => xScale(d.date))
    .attr('cy', d => yScale(d.value))
    .attr('r', 5)
    .attr('fill', '#ff6b6b')
    .on('mouseover', function(event, d) {
      d3.select(this).attr('r', 8);
      // Add tooltip
      svg.append('text')
        .attr('id', 'tooltip')
        .attr('x', xScale(d.date))
        .attr('y', yScale(d.value) - 15)
        .attr('text-anchor', 'middle')
        .text(`${d.value} visits`)
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('fill', '#333');
    })
    .on('mouseout', function(event, d) {
      d3.select(this).attr('r', 5);
      // Remove tooltip
      d3.select('#tooltip').remove();
    });
  
  // Add title
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', 30)
    .attr('text-anchor', 'middle')
    .style('font-size', '16px')
    .style('font-weight', 'bold')
    .text('Activity Over Time');
}

// Create page usage patterns visualization with D3.js
function createPagePatternVisualization(visits) {
  const width = document.getElementById('page-pattern-container').clientWidth;
  const height = 400;
  
  // Clear container
  document.getElementById('page-pattern-container').innerHTML = '';
  
  // Create SVG
  const svg = d3.select('#page-pattern-container')
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  if (!visits || Object.keys(visits).length === 0) {
    // Display a message if no data is available
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .text('No data available to display page pattern visualization.');
    return;
  }

  // Dummy data for page patterns
  const pages = Object.keys(visits).length > 0 ? 
    Object.keys(visits).map((domain, i) => ({
      name: domain,
      visits: visits[domain].count || 0,
      time: visits[domain].totalTime || 0,
      category: ['Home', 'Product', 'Content', 'Info', 'Conversion'][i % 5]
    })) :
    [
      { name: 'google.com', visits: 120, time: 45, category: 'Home' },
      { name: 'youtube.com', visits: 95, time: 90, category: 'Content' },
      { name: 'facebook.com', visits: 80, time: 30, category: 'Social' },
      { name: 'github.com', visits: 65, time: 65, category: 'Product' },
      { name: 'stackoverflow.com', visits: 55, time: 55, category: 'Info' }
    ];

  
  // Set up scales
  const xScale = d3.scaleBand()
    .domain(pages.map(d => d.name))
    .range([50, width - 50])
    .padding(0.2);
  
  const yScale = d3.scaleLinear()
    .domain([0, d3.max(pages, d => d.visits)])
    .range([height - 100, 50]);
  
  const timeScale = d3.scaleLinear()
    .domain([0, d3.max(pages, d => d.time)])
    .range([0, 50]);
  
  // Color scale for categories
  const colorScale = d3.scaleOrdinal()
    .domain(['Home', 'Product', 'Content', 'Info', 'Conversion'])
    .range(['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57']);
  
  // Add X axis
  svg.append('g')
    .attr('transform', `translate(0, ${height - 100})`)
    .call(d3.axisBottom(xScale))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .style('text-anchor', 'end')
    .style('font-size', '10px');
  
  // Add Y axis for visits
  svg.append('g')
    .attr('transform', 'translate(50, 0)')
    .call(d3.axisLeft(yScale))
    .style('font-size', '12px');
  
  // Add bars for visits
  svg.selectAll('.bar')
    .data(pages)
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .attr('x', d => xScale(d.name))
    .attr('y', d => yScale(d.visits))
    .attr('width', xScale.bandwidth() / 2 - 2)
    .attr('height', d => height - 100 - yScale(d.visits))
    .attr('fill', d => colorScale(d.category))
    .attr('opacity', 0.8)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('opacity', 1);
      // Add tooltip
      svg.append('text')
        .attr('id', 'page-tooltip')
        .attr('x', xScale(d.name) + xScale.bandwidth() / 4)
        .attr('y', yScale(d.visits) - 10)
        .attr('text-anchor', 'middle')
        .text(`${d.visits} visits`)
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('fill', '#333');
    })
    .on('mouseout', function(event, d) {
      d3.select(this).attr('opacity', 0.8);
      // Remove tooltip
      d3.select('#page-tooltip').remove();
    });
  
  // Add circles for time spent
  svg.selectAll('.time-circle')
    .data(pages)
    .enter()
    .append('circle')
    .attr('class', 'time-circle')
    .attr('cx', d => xScale(d.name) + xScale.bandwidth() * 0.75)
    .attr('cy', d => yScale(d.visits) + (height - 100 - yScale(d.visits)) / 2)
    .attr('r', d => timeScale(d.time) / 5)
    .attr('fill', d => colorScale(d.category))
    .attr('opacity', 0.6)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('opacity', 0.9);
      // Add tooltip
      svg.append('text')
        .attr('id', 'time-tooltip')
        .attr('x', xScale(d.name) + xScale.bandwidth() * 0.75)
        .attr('y', yScale(d.visits) - 10)
        .attr('text-anchor', 'middle')
        .text(`${d.time} min`)
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('fill', '#333');
    })
    .on('mouseout', function(event, d) {
      d3.select(this).attr('opacity', 0.6);
      // Remove tooltip
      d3.select('#time-tooltip').remove();
    });
  
  // Add legend
  const legend = svg.append('g')
    .attr('transform', 'translate(20, 20)');
  
  const legendData = [
    { label: 'Visits (bars)', color: '#999' },
    { label: 'Time Spent (circles)', color: '#666' }
  ];
  
  legend.selectAll('.legend-item')
    .data(legendData)
    .enter()
    .append('g')
    .attr('transform', (d, i) => `translate(0, ${i * 20})`)
    .each(function(d) {
      d3.select(this).append('rect')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', 15)
        .attr('height', 15)
        .attr('fill', d.color);
      
      d3.select(this).append('text')
        .attr('x', 20)
        .attr('y', 12)
        .text(d.label)
        .attr('font-size', '12px')
        .attr('fill', '#333');
    });
  
  // Add title
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', 30)
    .attr('text-anchor', 'middle')
    .style('font-size', '16px')
    .style('font-weight', 'bold')
    .text('Page Usage Patterns');
}

// Create full page pattern visualization for full visualization mode
function createFullPagePatternVisualization(visits) {
  const width = document.getElementById('full-viz-container').clientWidth;
  const height = document.getElementById('full-viz-container').clientHeight;
  
  // Clear container
  document.getElementById('full-viz-container').innerHTML = '';
  
  // Create SVG
  const svg = d3.select('#full-viz-container')
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  if (!visits || Object.keys(visits).length === 0) {
    // Display a message if no data is available
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .text('No data available to display full page pattern visualization.');
    return;
  }

  // Dummy data for page patterns with more detail
  const pages = Object.keys(visits).length > 0 ? 
    Object.keys(visits).map((domain, i) => ({
      name: domain,
      visits: visits[domain].count || 0,
      time: visits[domain].totalTime || 0,
      category: ['Home', 'Product', 'Content', 'Info', 'Conversion', 'Navigation', 'Account'][i % 7],
      bounce: 20 + (i * 5) % 30 // Generate varying bounce rates
    })) :
    [
      { name: 'google.com', visits: 120, time: 45, category: 'Home', bounce: 30 },
      { name: 'youtube.com', visits: 95, time: 90, category: 'Content', bounce: 25 },
      { name: 'facebook.com', visits: 80, time: 30, category: 'Social', bounce: 40 },
      { name: 'github.com', visits: 65, time: 65, category: 'Product', bounce: 20 },
      { name: 'stackoverflow.com', visits: 55, time: 55, category: 'Info', bounce: 22 }
    ];

  
  // Set up scales
  const xScale = d3.scaleBand()
    .domain(pages.map(d => d.name))
    .range([80, width - 80])
    .padding(0.3);
  
  const yScale = d3.scaleLinear()
    .domain([0, d3.max(pages, d => d.visits)])
    .range([height - 150, 80]);
  
  const timeScale = d3.scaleLinear()
    .domain([0, d3.max(pages, d => d.time)])
    .range([0, 60]);
  
  const bounceScale = d3.scaleLinear()
    .domain([0, d3.max(pages, d => d.bounce)])
    .range([0, 30]);
  
  // Color scale for categories
  const colorScale = d3.scaleOrdinal()
    .domain(['Home', 'Product', 'Content', 'Info', 'Conversion', 'Navigation', 'Account'])
    .range(['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff']);
  
  // Add X axis
  svg.append('g')
    .attr('transform', `translate(0, ${height - 150})`)
    .call(d3.axisBottom(xScale))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .style('text-anchor', 'end')
    .style('font-size', '12px')
    .style('font-weight', 'bold');
  
  // Add Y axis for visits
  svg.append('g')
    .attr('transform', 'translate(80, 0)')
    .call(d3.axisLeft(yScale))
    .style('font-size', '12px');
  
  // Add axis labels
  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('y', 30)
    .attr('x', -height / 2)
    .attr('dy', '1em')
    .style('text-anchor', 'middle')
    .style('font-size', '14px')
    .style('font-weight', 'bold')
    .text('Number of Visits');
  
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', height - 30)
    .attr('text-anchor', 'middle')
    .style('font-size', '14px')
    .style('font-weight', 'bold')
    .text('Page Names');
  
  // Add bars for visits
  const bars = svg.selectAll('.bar')
    .data(pages)
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .attr('x', d => xScale(d.name))
    .attr('y', d => yScale(d.visits))
    .attr('width', xScale.bandwidth() / 3 - 2)
    .attr('height', d => height - 150 - yScale(d.visits))
    .attr('fill', d => colorScale(d.category))
    .attr('opacity', 0.8)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('opacity', 1);
      showTooltip(svg, d.name, `Visits: ${d.visits}`, event.pageX, event.pageY);
    })
    .on('mouseout', function() {
      d3.select(this).attr('opacity', 0.8);
      hideTooltip();
    });
  
  // Add circles for time spent
  const timeCircles = svg.selectAll('.time-circle')
    .data(pages)
    .enter()
    .append('circle')
    .attr('class', 'time-circle')
    .attr('cx', d => xScale(d.name) + xScale.bandwidth() / 3 + 2)
    .attr('cy', d => yScale(d.visits) + (height - 150 - yScale(d.visits)) / 2)
    .attr('r', d => timeScale(d.time) / 4)
    .attr('fill', d => colorScale(d.category))
    .attr('opacity', 0.6)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('opacity', 0.9);
      showTooltip(svg, d.name, `Time: ${d.time} min`, event.pageX, event.pageY);
    })
    .on('mouseout', function() {
      d3.select(this).attr('opacity', 0.6);
      hideTooltip();
    });
  
  // Add triangles for bounce rate
  const bounceTriangles = svg.selectAll('.bounce-triangle')
    .data(pages)
    .enter()
    .append('polygon')
    .attr('class', 'bounce-triangle')
    .attr('points', d => {
      const cx = xScale(d.name) + xScale.bandwidth() * 2/3 + 2;
      const cy = yScale(d.visits) + (height - 150 - yScale(d.visits)) / 2;
      const size = bounceScale(d.bounce);
      return `${cx},${cy - size} ${cx - size},${cy + size} ${cx + size},${cy + size}`;
    })
    .attr('fill', d => colorScale(d.category))
    .attr('opacity', 0.4)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('opacity', 0.7);
      showTooltip(svg, d.name, `Bounce: ${d.bounce}%`, event.pageX, event.pageY);
    })
    .on('mouseout', function() {
      d3.select(this).attr('opacity', 0.4);
      hideTooltip();
    });
  
  // Add legend
  const legend = svg.append('g')
    .attr('transform', 'translate(20, 20)');
  
  const legendData = [
    { label: 'Visits (bars)', color: '#999', shape: 'rect' },
    { label: 'Time Spent (circles)', color: '#666', shape: 'circle' },
    { label: 'Bounce Rate (triangles)', color: '#333', shape: 'triangle' }
  ];
  
  legend.selectAll('.legend-item')
    .data(legendData)
    .enter()
    .append('g')
    .attr('transform', (d, i) => `translate(0, ${i * 25})`)
    .each(function(d) {
      const g = d3.select(this);
      
      if (d.shape === 'rect') {
        g.append('rect')
          .attr('x', 0)
          .attr('y', 0)
          .attr('width', 15)
          .attr('height', 15)
          .attr('fill', d.color);
      } else if (d.shape === 'circle') {
        g.append('circle')
          .attr('cx', 7.5)
          .attr('cy', 7.5)
          .attr('r', 7.5)
          .attr('fill', d.color);
      } else if (d.shape === 'triangle') {
        g.append('polygon')
          .attr('points', '7.5,0 0,15 15,15')
          .attr('fill', d.color);
      }
      
      g.append('text')
        .attr('x', 20)
        .attr('y', 12)
        .text(d.label)
        .attr('font-size', '14px')
        .attr('fill', '#333')
        .attr('font-weight', 'bold');
    });
  
  // Add title
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', 40)
    .attr('text-anchor', 'middle')
    .style('font-size', '20px')
    .style('font-weight', 'bold')
    .text('Page Usage Patterns - Full Visualization');
  
  // Add animation
  bars.transition()
    .duration(1000)
    .attr('y', d => yScale(d.visits))
    .attr('height', d => height - 150 - yScale(d.visits));
  
  timeCircles.transition()
    .duration(1000)
    .attr('r', d => timeScale(d.time) / 4);
}

// Helper function to show tooltip
function showTooltip(svg, title, content, x, y) {
  // Remove existing tooltip
  d3.select('#full-viz-tooltip').remove();
  
  // Create tooltip
  const tooltip = svg.append('g')
    .attr('id', 'full-viz-tooltip')
    .attr('transform', `translate(${x}, ${y - 30})`);
  
  tooltip.append('rect')
    .attr('x', -50)
    .attr('y', -30)
    .attr('width', 100)
    .attr('height', 40)
    .attr('fill', 'rgba(0, 0, 0, 0.8)')
    .attr('rx', 5);
  
  tooltip.append('text')
    .attr('x', 0)
    .attr('y', -15)
    .attr('text-anchor', 'middle')
    .attr('fill', 'white')
    .attr('font-weight', 'bold')
    .text(title);
  
  tooltip.append('text')
    .attr('x', 0)
    .attr('y', 5)
    .attr('text-anchor', 'middle')
    .attr('fill', 'white')
    .text(content);
}

// Helper function to hide tooltip
function hideTooltip() {
  d3.select('#full-viz-tooltip').remove();
}
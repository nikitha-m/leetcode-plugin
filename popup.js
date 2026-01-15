// Popup script for LeetCode Problem Tracker

let currentDate = new Date();
let problemData = {};

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadProblemData();
  updateTodayStats();
  renderCalendar();
  
  // Navigation buttons
  document.getElementById('prevMonth').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
  });
  
  document.getElementById('nextMonth').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
  });
});

// Load problem data from storage
async function loadProblemData() {
  const result = await chrome.storage.local.get(['problemData']);
  problemData = result.problemData || {};
}

// Update today's stats
function updateTodayStats() {
  const today = getTodayKey();
  const todayData = problemData[today] || { count: 0 };
  const isWeekend = isWeekendDay(today);
  const required = isWeekend ? 4 : 2;
  
  document.getElementById('todayCount').textContent = todayData.count;
  document.getElementById('todayRequired').textContent = required;
  
  // Update color based on whether goal is met
  const todayCountEl = document.getElementById('todayCount');
  if (todayData.count >= required) {
    todayCountEl.style.color = '#4ade80';
  } else {
    todayCountEl.style.color = '#f87171';
  }
}

// Render calendar
function renderCalendar() {
  const calendarEl = document.getElementById('calendar');
  const monthYearEl = document.getElementById('monthYear');
  
  // Set month/year header
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  monthYearEl.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  
  // Clear calendar
  calendarEl.innerHTML = '';
  
  // Add day labels
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  dayLabels.forEach(label => {
    const labelEl = document.createElement('div');
    labelEl.className = 'day-label';
    labelEl.textContent = label;
    calendarEl.appendChild(labelEl);
  });
  
  // Get first day of month and number of days
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();
  
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'day-cell empty';
    calendarEl.appendChild(emptyEl);
  }
  
  // Add day cells
  const today = getTodayKey();
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDate(year, month, day);
    const dayData = problemData[dateStr] || { count: 0 };
    const isWeekend = isWeekendDay(dateStr);
    const required = isWeekend ? 4 : 2;
    const isGreen = dayData.count >= required;
    const isToday = dateStr === today;
    
    const dayEl = document.createElement('div');
    dayEl.className = `day-cell ${isGreen ? 'green' : 'gray'} ${isToday ? 'today' : ''} tooltip`;
    dayEl.textContent = day;
    dayEl.setAttribute('data-tooltip', `${dayData.count}/${required} problems`);
    calendarEl.appendChild(dayEl);
  }
}

// Helper functions
function getTodayKey() {
  const today = new Date();
  return formatDate(today.getFullYear(), today.getMonth(), today.getDate());
}

function formatDate(year, month, day) {
  // Format date in local timezone (YYYY-MM-DD)
  const monthStr = String(month + 1).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  return `${year}-${monthStr}-${dayStr}`;
}

function isWeekendDay(dateString) {
  // Parse date string (YYYY-MM-DD) in local timezone
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day); // month is 0-indexed
  const dayOfWeek = date.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6; // Sunday = 0, Saturday = 6
}

// Listen for storage changes to update in real-time
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.problemData) {
    problemData = changes.problemData.newValue || {};
    updateTodayStats();
    renderCalendar();
  }
});


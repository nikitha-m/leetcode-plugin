// Background service worker for LeetCode Problem Tracker

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'problemSolved') {
    handleProblemSolved(request.data);
    sendResponse({ success: true });
  } else if (request.action === 'getProblemData') {
    getProblemData().then(data => {
      sendResponse({ data });
    });
    return true; // Keep channel open for async response
  }
  return true;
});

// Handle when a problem is solved
async function handleProblemSolved(problemData) {
  const today = getTodayKey();
  const data = await getProblemData();
  
  if (!data[today]) {
    data[today] = {
      problems: [],
      count: 0
    };
  }
  
  // Check if this problem was already counted today
  const problemId = problemData.id || problemData.title;
  if (!data[today].problems.includes(problemId)) {
    data[today].problems.push(problemId);
    data[today].count = data[today].problems.length;
    
    await chrome.storage.local.set({ problemData: data });
  }
}

// Get all problem data
async function getProblemData() {
  const result = await chrome.storage.local.get(['problemData']);
  return result.problemData || {};
}

// Get today's date as a key (YYYY-MM-DD) in local timezone
function getTodayKey() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Check if a date is a weekend (using local timezone)
function isWeekend(dateString) {
  // Parse date string (YYYY-MM-DD) in local timezone
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day); // month is 0-indexed
  const dayOfWeek = date.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6; // Sunday = 0, Saturday = 6
}

// Get required problems for a date
function getRequiredProblems(dateString) {
  return isWeekend(dateString) ? 4 : 2;
}

// Check if a day should be green
function isDayGreen(count, dateString) {
  const required = getRequiredProblems(dateString);
  return count >= required;
}

// Export functions for popup to use
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'isWeekend') {
    sendResponse({ isWeekend: isWeekend(request.date) });
  } else if (request.action === 'getRequiredProblems') {
    sendResponse({ required: getRequiredProblems(request.date) });
  } else if (request.action === 'isDayGreen') {
    sendResponse({ isGreen: isDayGreen(request.count, request.date) });
  }
  return true;
});


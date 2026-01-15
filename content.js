// Content script to detect LeetCode problem submissions

(function() {
  'use strict';
  
  let lastSubmissionTime = null;
  let submissionObserver = null;
  
  // Function to detect successful problem submissions
  function detectSubmission() {
    const currentUrl = window.location.href;
    const problemMatch = currentUrl.match(/\/problems\/([^\/]+)/);
    
    if (!problemMatch) return;
    
    const problemSlug = problemMatch[1];
    
    // Multiple methods to detect "Accepted" status
    // Method 1: Check for LeetCode's success indicators
    const successSelectors = [
      '[data-e2e-locator="submission-result"]',
      '.text-green-s',
      '.text-green-600', 
      '.text-success',
      '[class*="text-green"]',
      '[class*="success"]'
    ];
    
    let hasSuccess = false;
    for (const selector of successSelectors) {
      if (document.querySelector(selector)) {
        hasSuccess = true;
        break;
      }
    }
    
    // Method 2: Check for "Accepted" text in common locations
    if (!hasSuccess) {
      const submissionArea = document.querySelector('[class*="submission"]') || 
                            document.querySelector('[data-cy="submission-result"]') ||
                            document.body;
      const text = submissionArea.textContent || '';
      hasSuccess = /Accepted/i.test(text) && !/Wrong Answer|Time Limit Exceeded|Runtime Error/i.test(text);
    }
    
    // Method 3: Check for green checkmark icons
    if (!hasSuccess) {
      const checkmarks = document.querySelectorAll('svg[class*="check"], [class*="check-circle"], [class*="success-icon"]');
      hasSuccess = checkmarks.length > 0;
    }
    
    if (hasSuccess) {
      const now = Date.now();
      // Throttle: only count once per 10 seconds per problem to avoid duplicates
      if (!lastSubmissionTime || (now - lastSubmissionTime) > 10000) {
        lastSubmissionTime = now;
        
        // Get problem title
        const problemTitle = document.querySelector('div[data-cy="question-title"]')?.textContent?.trim() || 
                            document.querySelector('h3')?.textContent?.trim() ||
                            document.querySelector('[class*="title"]')?.textContent?.trim() ||
                            problemSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        
        // Get problem details
        const problemData = {
          id: problemSlug,
          title: problemTitle,
          url: currentUrl,
          timestamp: new Date().toISOString()
        };
        
        // Send to background script
        chrome.runtime.sendMessage({
          action: 'problemSolved',
          data: problemData
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.log('LeetCode Tracker: Error sending message', chrome.runtime.lastError);
          } else {
            console.log('LeetCode Tracker: Problem solved detected!', problemData);
          }
        });
      }
    }
  }
  
  // Monitor for submission results
  function setupObserver() {
    // Observe changes in the submission area
    const targetNode = document.body;
    const config = { 
      childList: true, 
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'data-e2e-locator']
    };
    
    const callback = (mutationsList) => {
      for (const mutation of mutationsList) {
        if (mutation.type === 'childList' || mutation.type === 'attributes') {
          detectSubmission();
        }
      }
    };
    
    submissionObserver = new MutationObserver(callback);
    submissionObserver.observe(targetNode, config);
  }
  
  // Also listen for navigation changes (SPA routing)
  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      setTimeout(detectSubmission, 1000);
    }
  }).observe(document, { subtree: true, childList: true });
  
  // Listen for submission events
  document.addEventListener('click', (e) => {
    // Check if submit button was clicked
    const submitButton = e.target.closest('button[data-e2e-locator="console-submit-button"]') ||
                        e.target.closest('button[data-e2e-locator="submit-code-btn"]') ||
                        e.target.closest('button')?.textContent?.toLowerCase().includes('submit');
    if (submitButton) {
      // Check multiple times as LeetCode is async
      setTimeout(detectSubmission, 2000);
      setTimeout(detectSubmission, 4000);
      setTimeout(detectSubmission, 6000);
    }
  }, true);
  
  // Also listen for network requests (more reliable)
  const originalFetch = window.fetch;
  window.fetch = function(...args) {
    const url = args[0];
    if (typeof url === 'string' && url.includes('submit')) {
      return originalFetch.apply(this, args).then(response => {
        if (response.ok) {
          response.clone().json().then(data => {
            if (data && (data.status_msg === 'Accepted' || data.status === 10)) {
              setTimeout(detectSubmission, 1000);
            }
          }).catch(() => {});
        }
        return response;
      });
    }
    return originalFetch.apply(this, args);
  };
  
  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupObserver);
  } else {
    setupObserver();
  }
  
  // Initial check
  setTimeout(detectSubmission, 2000);
  
})();


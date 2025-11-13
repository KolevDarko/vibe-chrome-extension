// popup.js - Handles popup UI interactions

document.addEventListener('DOMContentLoaded', async () => {
    const elements = {
      notLinkedIn: document.getElementById('not-linkedin'),
      ready: document.getElementById('ready'),
      loading: document.getElementById('loading'),
      result: document.getElementById('result'),
      error: document.getElementById('error'),
      summarizeBtn: document.getElementById('summarize-btn'),
      copyBtn: document.getElementById('copy-btn'),
      retryBtn: document.getElementById('retry-btn'),
      summaryText: document.getElementById('summary-text'),
      errorText: document.getElementById('error-text')
    };
  
    // Check if we're on a LinkedIn profile page
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.url || !tab.url.includes('linkedin.com/in/')) {
      showView('notLinkedIn');
      return;
    }
  
    showView('ready');
  
    // Summarize button click
    elements.summarizeBtn.addEventListener('click', async () => {
      showView('loading');
      
      try {
        // Extract profile data from the page
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractProfile' });
        
        if (!response.success) {
          throw new Error('Failed to extract profile data');
        }
        
        // Send to background script for API call
        // const summaryResponse = await chrome.runtime.sendMessage({
        //     action: 'summarizeProfile',
        //     data: response.data
        //   });
    
        //   if (!summaryResponse.success) {
        //     throw new Error(summaryResponse.error || 'Failed to generate summary');
        //   }
        elements.summaryText.textContent = JSON.stringify(response.data, null, 2);
        showView('result');
  
      } catch (error) {
        console.error('Error:', error);
        elements.errorText.textContent = error.message;
        showView('error');
      }
    });
  
    // Copy to clipboard
    elements.copyBtn.addEventListener('click', () => {
      const text = elements.summaryText.textContent;
      navigator.clipboard.writeText(text).then(() => {
        elements.copyBtn.textContent = '✓ Copied!';
        setTimeout(() => {
          elements.copyBtn.textContent = 'Copy to Clipboard';
        }, 2000);
      });
    });
  
    // Retry button
    elements.retryBtn.addEventListener('click', () => {
      showView('ready');
    });
  
    function showView(viewName) {
      // Hide all view containers only
      const viewContainers = [
        elements.notLinkedIn,
        elements.ready,
        elements.loading,
        elements.result,
        elements.error
      ];
      
      viewContainers.forEach(container => {
        if (container) {
          container.style.display = 'none';
        }
      });
  
      // Show the requested view
      if (viewName === 'notLinkedIn') {
        elements.notLinkedIn.style.display = 'block';
      } else if (viewName === 'ready') {
        elements.ready.style.display = 'block';
      } else if (viewName === 'loading') {
        elements.loading.style.display = 'block';
      } else if (viewName === 'result') {
        elements.result.style.display = 'block';
      } else if (viewName === 'error') {
        elements.error.style.display = 'block';
      }
    }
  });
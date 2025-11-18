// popup.js - Handles popup UI interactions

document.addEventListener('DOMContentLoaded', async () => {
    const elements = {
      notLinkedIn: document.getElementById('not-linkedin'),
      apiKeySetup: document.getElementById('api-key-setup'),
      ready: document.getElementById('ready'),
      loading: document.getElementById('loading'),
      loadingDms: document.getElementById('loading-dms'),
      result: document.getElementById('result'),
      error: document.getElementById('error'),
      summarizeBtn: document.getElementById('summarize-btn'),
      suggestDmBtn: document.getElementById('suggest-dm-btn'),
      copyBtn: document.getElementById('copy-btn'),
      retryBtn: document.getElementById('retry-btn'),
      summaryText: document.getElementById('summary-text'),
      errorText: document.getElementById('error-text'),
      generateDmBtn: document.getElementById('generate-dm-btn'),
      dmResults: document.getElementById('dm-results'),
      dmText: document.getElementById('dm-text'),
      copyDmBtn: document.getElementById('copy-dm-btn'),
      apiKeyInput: document.getElementById('api-key-input'),
      saveApiKeyBtn: document.getElementById('save-api-key-btn'),
      apiKeyStatus: document.getElementById('api-key-status'),
      apiKeyDisplay: document.getElementById('api-key-display'),
      changeApiKeyBtn: document.getElementById('change-api-key-btn'),
      clearBtn: document.getElementById('clear-btn')
    };
  
    // Check for API key
    const apiKeyResult = await chrome.storage.sync.get(['anthropicApiKey']);
    const hasApiKey = !!apiKeyResult.anthropicApiKey;
    
    // Check if we're on a LinkedIn profile page
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.url || !tab.url.includes('linkedin.com/in/')) {
      showView('notLinkedIn');
      return;
    }
  
    // Show API key setup if not set, otherwise show ready view
    if (!hasApiKey) {
      showView('apiKeySetup');
    } else {
      // Show masked API key
      const maskedKey = maskApiKey(apiKeyResult.anthropicApiKey);
      elements.apiKeyDisplay.textContent = maskedKey;
      showView('ready');
    }
  
    // Save API key handler
    elements.saveApiKeyBtn.addEventListener('click', async () => {
      const apiKey = elements.apiKeyInput.value.trim();
      if (!apiKey) {
        elements.apiKeyStatus.textContent = 'Please enter an API key';
        elements.apiKeyStatus.style.color = '#d32f2f';
        return;
      }
      
      if (!apiKey.startsWith('sk-ant-')) {
        elements.apiKeyStatus.textContent = 'Invalid API key format';
        elements.apiKeyStatus.style.color = '#d32f2f';
        return;
      }
      
      try {
        await chrome.storage.sync.set({ anthropicApiKey: apiKey });
        elements.apiKeyStatus.textContent = '✓ API key saved successfully!';
        elements.apiKeyStatus.style.color = '#2e7d32';
        elements.apiKeyInput.value = '';
        
        // Show ready view after a short delay
        setTimeout(() => {
          elements.apiKeyDisplay.textContent = maskApiKey(apiKey);
          showView('ready');
        }, 1000);
      } catch (error) {
        elements.apiKeyStatus.textContent = 'Failed to save API key';
        elements.apiKeyStatus.style.color = '#d32f2f';
      }
    });
  
    // Change API key handler
    elements.changeApiKeyBtn.addEventListener('click', () => {
      showView('apiKeySetup');
      elements.apiKeyInput.value = '';
      elements.apiKeyStatus.textContent = '';
    });
  
    // Allow Enter key to save API key
    elements.apiKeyInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        elements.saveApiKeyBtn.click();
      }
    });
  
    function maskApiKey(key) {
      if (!key || key.length < 8) return '••••••••';
      return key.substring(0, 8) + '••••' + key.substring(key.length - 4);
    }
  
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
        const summaryResponse = await chrome.runtime.sendMessage({
            action: 'summarizeProfile',
            data: { profile: response.data.profile, url: tab.url }
          });
    
          if (!summaryResponse.success) {
            throw new Error(summaryResponse.error || 'Failed to generate summary');
          }
        elements.summaryText.textContent = summaryResponse.summary;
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

    // Suggest Cold DMs button (from ready view)
    elements.suggestDmBtn.addEventListener('click', async () => {
      elements.suggestDmBtn.disabled = true;
      elements.suggestDmBtn.textContent = 'Generating...';
      showView('loading-dms');
      
      try {
        // Extract profile data from the page
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractProfile' });
        
        if (!response.success) {
          throw new Error('Failed to extract profile data');
        }
        
        // Send profile data to background script for API call
        const dmResponse = await chrome.runtime.sendMessage({
          action: 'generateColdDMs',
          data: { profile: response.data.profile, url: tab.url }
        });

        if (!dmResponse.success) {
          throw new Error(dmResponse.error || 'Failed to generate cold DMs');
        }

        // Show result view with DMs only (hide summary section)
        const summaryContainer = document.querySelector('.summary-container');
        if (summaryContainer) {
          summaryContainer.style.display = 'none';
        }

        // Parse and format DMs
        const dmsArray = dmResponse.dms || [];
        let formattedDms = '';
        dmsArray.forEach((dm, index) => {
          formattedDms += `<div style="margin-bottom: 15px;"><strong>DM ${index + 1}:</strong><br>${dm.text}</div>`;
        });

        elements.dmText.innerHTML = formattedDms;
        elements.dmResults.style.display = 'block';
        showView('result');
        elements.suggestDmBtn.disabled = false;
        elements.suggestDmBtn.textContent = 'Suggest Cold DMs';

      } catch (error) {
        console.error('Error:', error);
        elements.errorText.textContent = error.message;
        showView('error');
        elements.suggestDmBtn.disabled = false;
        elements.suggestDmBtn.textContent = 'Suggest Cold DMs';
      }
    });

    // Clear button - resets to initial ready view
    elements.clearBtn.addEventListener('click', () => {
      // Clear all result content
      elements.summaryText.textContent = '';
      elements.dmText.innerHTML = '';
      elements.dmResults.style.display = 'none';
      
      // Show summary container again
      const summaryContainer = document.querySelector('.summary-container');
      if (summaryContainer) {
        summaryContainer.style.display = 'block';
      }
      
      // Reset button states
      elements.generateDmBtn.disabled = false;
      elements.generateDmBtn.textContent = 'Generate Cold DM Examples';
      elements.suggestDmBtn.disabled = false;
      elements.suggestDmBtn.textContent = 'Suggest Cold DMs';
      
      // Reset to ready view
      showView('ready');
    });

    // Generate Cold DM button
    elements.generateDmBtn.addEventListener('click', async () => {
      elements.generateDmBtn.disabled = true;
      elements.generateDmBtn.textContent = 'Generating...';
      
      try {
        // Extract profile data from the page
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractProfile' });
        
        if (!response.success) {
          throw new Error('Failed to extract profile data');
        }
        
        // Send profile data to background script for API call
        const dmResponse = await chrome.runtime.sendMessage({
          action: 'generateColdDMs',
          data: { profile: response.data.profile, url: tab.url }
        });

        if (!dmResponse.success) {
          throw new Error(dmResponse.error || 'Failed to generate cold DMs');
        }

        // Hide summary section
        const summaryContainer = document.querySelector('.summary-container');
        if (summaryContainer) {
          summaryContainer.style.display = 'none';
        }

        // Parse and format DMs
        const dmsArray = dmResponse.dms || [];
        let formattedDms = '';
        dmsArray.forEach((dm, index) => {
          formattedDms += `<div style="margin-bottom: 15px;"><strong>DM ${index + 1}:</strong><br>${dm.text}</div>`;
        });

        elements.dmText.innerHTML = formattedDms;
        elements.dmResults.style.display = 'block';
        elements.generateDmBtn.disabled = false;
        elements.generateDmBtn.textContent = 'Generate Cold DM Examples';

      } catch (error) {
        console.error('Error:', error);
        elements.errorText.textContent = error.message;
        showView('error');
        elements.generateDmBtn.disabled = false;
        elements.generateDmBtn.textContent = 'Generate Cold DM Examples';
      }
    });

    // Copy DMs to clipboard
    elements.copyDmBtn.addEventListener('click', () => {
      // Get text content (strips HTML) for clipboard
      const text = elements.dmText.textContent || elements.dmText.innerText;
      navigator.clipboard.writeText(text).then(() => {
        elements.copyDmBtn.textContent = '✓ Copied!';
        setTimeout(() => {
          elements.copyDmBtn.textContent = 'Copy DMs to Clipboard';
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy:', err);
      });
    });
  
    function showView(viewName) {
      // Hide all view containers
      const viewContainers = [
        elements.notLinkedIn,
        elements.apiKeySetup,
        elements.ready,
        elements.loading,
        elements.loadingDms,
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
      } else if (viewName === 'apiKeySetup') {
        elements.apiKeySetup.style.display = 'block';
      } else if (viewName === 'ready') {
        elements.ready.style.display = 'block';
      } else if (viewName === 'loading') {
        elements.loading.style.display = 'block';
      } else if (viewName === 'loading-dms') {
        elements.loadingDms.style.display = 'block';
      } else if (viewName === 'result') {
        elements.result.style.display = 'block';
      } else if (viewName === 'error') {
        elements.error.style.display = 'block';
      }
    }
  });
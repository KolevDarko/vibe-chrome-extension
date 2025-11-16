// background.js - Service worker for API calls

const API_ENDPOINT = 'http://localhost:3001/generate-profile-summary';
const DM_API_ENDPOINT = 'http://localhost:3001/generate-cold-dms';

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summarizeProfile') {
    console.log('Summarizing profile:', request.data.url);
    summarizeProfile(request.data)
      .then(summary => sendResponse({ success: true, summary }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async
  }
  
  if (request.action === 'generateColdDMs') {
    console.log('Generating cold DMs for:', request.url);
    generateColdDMs(request.url)
      .then(dms => sendResponse({ success: true, dms }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async
  }
});

async function summarizeProfile(profileData) {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ profileContent: profileData.profile, profileUrl: profileData.url })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();
    return result.summary;
  } catch (error) {
    console.error('Error calling API:', error);
    throw error;
  }
}

async function generateColdDMs(profileUrl) {
  try {
    const response = await fetch(DM_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ profileUrl })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();
    // Return the dms array directly
    return result.dms || [];
  } catch (error) {
    console.error('Error calling DM API:', error);
    throw error;
  }
}
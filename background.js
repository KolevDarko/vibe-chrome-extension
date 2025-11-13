// background.js - Service worker for API calls

const API_ENDPOINT = 'http://localhost:3001/generate-profile-summary';

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summarizeProfile') {
    console.log('Summarizing profile:', request.data.url);
    summarizeProfile(request.data)
      .then(summary => sendResponse({ success: true, summary }))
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
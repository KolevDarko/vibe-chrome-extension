// background.js - Service worker for API calls

const ANTHROPIC_API_ENDPOINT = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-5';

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
    console.log('Generating cold DMs for:', request.data.url);
    generateColdDMs(request.data)
      .then(dms => sendResponse({ success: true, dms }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async
  }
});

async function getApiKey() {
  const result = await chrome.storage.sync.get(['anthropicApiKey']);
  if (!result.anthropicApiKey) {
    throw new Error('Anthropic API key not found. Please set it in extension settings.');
  }
  return result.anthropicApiKey;
}

async function callAnthropicAPI(systemPrompt, userMessage) {
  const apiKey = await getApiKey();
  
  const response = await fetch(ANTHROPIC_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ]
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API error: ${response.status}`);
  }

  const result = await response.json();
  return result.content[0].text;
}

async function summarizeProfile(profileData) {
  try {
    const systemPrompt = 'You are a helpful assistant that creates concise, professional summaries of LinkedIn profiles for recruiters. Focus on key skills, experience, and qualifications.';
    
    const profileText = formatProfileForPrompt(profileData.profile);
    const userMessage = `Please create a professional summary of this LinkedIn profile:\n\n${profileText}\n\nProfile URL: ${profileData.url}`;

    const summary = await callAnthropicAPI(systemPrompt, userMessage);
    return summary;
  } catch (error) {
    console.error('Error calling Anthropic API:', error);
    throw error;
  }
}

async function generateColdDMs(profileData) {
  try {
    const systemPrompt = 'You are a helpful assistant that generates professional, personalized cold DM messages for LinkedIn outreach. Create 3 different variations that are engaging, respectful, and show genuine interest in the person.';
    
    const profileText = formatProfileForPrompt(profileData.profile);
    const userMessage = `Generate 3 professional cold DM messages for reaching out to this LinkedIn profile:\n\n${profileText}\n\nProfile URL: ${profileData.url}\n\nReturn the DMs as a JSON array with objects containing a "text" field. Format: [{"text": "DM 1"}, {"text": "DM 2"}, {"text": "DM 3"}]`;

    const result = await callAnthropicAPI(systemPrompt, userMessage);
    
    // Try to parse JSON from the response
    try {
      let text = result.trim();
      // Handle JSON code blocks (```json ... ```)
      if (text.startsWith('```json')) {
        text = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
      } else if (text.startsWith('```')) {
        text = text.replace(/^```\s*/, '').replace(/\s*```$/, '').trim();
      }
      const dms = JSON.parse(text);
      return dms;
    } catch (e) {
      console.warn('Failed to parse JSON, returning as text array', e);
    }
    
    // Fallback: split by common patterns and create array
    const dms = result.split(/\n\n|\n(?=\d+\.|DM \d+:|Message \d+:)/i)
      .filter(text => text.trim().length > 20)
      .slice(0, 3)
      .map(text => ({ text: text.trim().replace(/^\d+\.\s*|^DM \d+:\s*|^Message \d+:\s*/i, '') }));
    
    return dms.length > 0 ? dms : [{ text: result }];
  } catch (error) {
    console.error('Error calling Anthropic API:', error);
    throw error;
  }
}

function formatProfileForPrompt(profile) {
  let text = '';
  
  if (profile.name) text += `Name: ${profile.name}\n`;
  if (profile.headline) text += `Headline: ${profile.headline}\n`;
  if (profile.location) text += `Location: ${profile.location}\n`;
  if (profile.about) text += `About: ${profile.about}\n\n`;
  
  if (profile.experience && profile.experience.length > 0) {
    text += 'Experience:\n';
    profile.experience.forEach(exp => {
      text += `- ${exp.title} at ${exp.company}`;
      if (exp.duration) text += ` (${exp.duration})`;
      text += '\n';
      if (exp.description) text += `  ${exp.description}\n`;
    });
    text += '\n';
  }
  
  if (profile.education && profile.education.length > 0) {
    text += 'Education:\n';
    profile.education.forEach(edu => {
      text += `- ${edu.degree || ''} at ${edu.school}\n`;
    });
    text += '\n';
  }
  
  if (profile.skills && profile.skills.length > 0) {
    text += `Skills: ${profile.skills.join(', ')}\n\n`;
  }
  
  return text;
}
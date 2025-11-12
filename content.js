// content.js - Runs on LinkedIn profile pages

function extractProfileData() {
    const data = {
      url: window.location.href,
      timestamp: new Date().toISOString(),
      profile: {}
    };
  
    try {
      // Name
      const nameElement = document.querySelector('h1.text-heading-xlarge');
      data.profile.name = nameElement?.innerText?.trim() || '';
  
      // Headline
      const headlineElement = document.querySelector('.text-body-medium.break-words');
      data.profile.headline = headlineElement?.innerText?.trim() || '';
  
      // Location
      const locationElement = document.querySelector('.text-body-small.inline.t-black--light.break-words');
      data.profile.location = locationElement?.innerText?.trim() || '';
  
      // About section
      const aboutSection = document.querySelector('#about')?.parentElement?.parentElement;
      const aboutText = aboutSection?.querySelector('.inline-show-more-text span[aria-hidden="true"]');
      data.profile.about = aboutText?.innerText?.trim() || '';
  
      // Experience
      data.profile.experience = [];
      const experienceSection = document.querySelector('#experience')?.parentElement?.parentElement;
      if (experienceSection) {
        const experienceItems = experienceSection.querySelectorAll('li.artdeco-list__item');
        
        experienceItems.forEach(item => {
          const titleElement = item.querySelector('.mr1.t-bold span[aria-hidden="true"]');
          const companyElement = item.querySelector('.t-14.t-normal span[aria-hidden="true"]');
          const durationElement = item.querySelector('.t-14.t-normal.t-black--light span[aria-hidden="true"]');
          const descriptionElement = item.querySelector('.inline-show-more-text span[aria-hidden="true"]');
  
          if (titleElement) {
            data.profile.experience.push({
              title: titleElement.innerText?.trim() || '',
              company: companyElement?.innerText?.trim() || '',
              duration: durationElement?.innerText?.trim() || '',
              description: descriptionElement?.innerText?.trim() || ''
            });
          }
        });
      }
  
      // Education
      data.profile.education = [];
      const educationSection = document.querySelector('#education')?.parentElement?.parentElement;
      if (educationSection) {
        const educationItems = educationSection.querySelectorAll('li.artdeco-list__item');
        
        educationItems.forEach(item => {
          const schoolElement = item.querySelector('.mr1.t-bold span[aria-hidden="true"]');
          const degreeElement = item.querySelector('.t-14.t-normal span[aria-hidden="true"]');
          
          if (schoolElement) {
            data.profile.education.push({
              school: schoolElement.innerText?.trim() || '',
              degree: degreeElement?.innerText?.trim() || ''
            });
          }
        });
      }
  
      // Skills
      data.profile.skills = [];
      const skillsSection = document.querySelector('#skills')?.parentElement?.parentElement;
      if (skillsSection) {
        const skillItems = skillsSection.querySelectorAll('.mr1.hoverable-link-text.t-bold span[aria-hidden="true"]');
        skillItems.forEach(skill => {
          const skillText = skill.innerText?.trim();
          if (skillText) {
            data.profile.skills.push(skillText);
          }
        });
      }
  
    } catch (error) {
      console.error('Error extracting profile data:', error);
      data.error = error.message;
    }
  
    return data;
  }
  
  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractProfile') {
      const profileData = extractProfileData();
      sendResponse({ success: true, data: profileData });
    }
    return true; // Keep the message channel open for async response
  });
  
  // Optional: Auto-extract on page load and cache
  document.addEventListener('DOMContentLoaded', () => {
    // You could auto-extract and store in chrome.storage if desired
  });
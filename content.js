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
      const aboutSection = document.querySelector('#about')?.parentElement;
      const aboutText = aboutSection?.querySelector('.inline-show-more-text span[aria-hidden="true"]');
      data.profile.about = aboutText?.innerText?.trim() || '';
  
      // Experience
      data.profile.experience = [];
      const experienceAnchor = document.querySelector('#experience');
      if (experienceAnchor) {
        // Find the list container div that comes after the header section
        let current = experienceAnchor.nextElementSibling;
        while (current && !current.querySelector('li.artdeco-list__item')) {
          current = current.nextElementSibling;
        }
        if (current) {
          const experienceItems = current.querySelectorAll('li.artdeco-list__item');
          
          experienceItems.forEach(item => {
            const titleElement = item.querySelector('.mr1.hoverable-link-text.t-bold');
            const companyElement = item.querySelector('.t-14.t-normal:not(.t-black--light)');
            const durationElement = item.querySelector('.t-14.t-normal.t-black--light');
            const descriptionElement = item.querySelector('.inline-show-more-text');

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
      }
  
      // Education
      data.profile.education = [];
      const educationAnchor = document.querySelector('#education');
      if (educationAnchor) {
        // Find the list container div that comes after the header section
        let current = educationAnchor.nextElementSibling;
        while (current && !current.querySelector('li.artdeco-list__item')) {
          current = current.nextElementSibling;
        }
        if (current) {
          const educationItems = current.querySelectorAll('li.artdeco-list__item');
          
          educationItems.forEach(item => {
            const schoolElement = item.querySelector('.mr1.hoverable-link-text.t-bold');
            const degreeElement = item.querySelector('.t-14.t-normal');
            
            if (schoolElement) {
              data.profile.education.push({
                school: schoolElement.innerText?.trim() || '',
                degree: degreeElement?.innerText?.trim() || ''
              });
            }
          });
        }
      }
  
      // Skills
      data.profile.skills = [];
      const skillsAnchor = document.querySelector('#skills');
      if (skillsAnchor) {
        // Find the list container div that comes after the header section
        let current = skillsAnchor.nextElementSibling;
        while (current && !current.querySelector('li.artdeco-list__item')) {
          current = current.nextElementSibling;
        }
        if (current) {
          const skillItems = current.querySelectorAll('.mr1.hoverable-link-text.t-bold');
          skillItems.forEach(skill => {
            const skillText = skill.innerText?.trim();
            if (skillText) {
              data.profile.skills.push(skillText);
            }
          });
        }
      }

      // Featured Projects
      data.profile.featured = [];
      const featuredAnchor = document.querySelector('#featured');
      if (featuredAnchor) {
        // Find the carousel section
        let current = featuredAnchor.nextElementSibling;
        while (current && !current.querySelector('.artdeco-carousel__item')) {
          current = current.nextElementSibling;
        }
        if (current) {
          const featuredItems = current.querySelectorAll('.artdeco-carousel__item');
          featuredItems.forEach(item => {
            const typeElement = item.querySelector('.t-12.t-black--light');
            const type = typeElement?.innerText?.trim() || '';
            const linkElement = item.querySelector('a[href]');
            
            if (type && linkElement) {
              if (type === 'Article') {
                // Articles have a title in .text-heading-small
                const titleElement = item.querySelector('.text-heading-small');
                const descriptionElement = item.querySelector('.pvs-media-content__preview .text-body-small');
                
                data.profile.featured.push({
                  type: type,
                  title: titleElement?.innerText?.trim() || '',
                  description: descriptionElement?.innerText?.trim() || '',
                  url: linkElement.href
                });
              } else if (type === 'Post') {
                // Posts have text content, not a title
                const textElement = item.querySelector('.t-14.t-normal.t-black.ph3.pb2.text-body-small .inline-show-more-text') || 
                                   item.querySelector('.t-14.t-normal.t-black.ph3.pb2.text-body-small');
                
                data.profile.featured.push({
                  type: type,
                  text: textElement?.innerText?.trim() || '',
                  url: linkElement.href
                });
              } else {
                // Other types (fallback)
                const titleElement = item.querySelector('.text-heading-small');
                data.profile.featured.push({
                  type: type,
                  title: titleElement?.innerText?.trim() || '',
                  url: linkElement.href
                });
              }
            }
          });
        }
      }

      // Latest Posts (Content Collections)
      data.profile.posts = [];
      const contentCollectionsAnchor = document.querySelector('#content_collections');
      if (contentCollectionsAnchor) {
        // Find the posts container
        let current = contentCollectionsAnchor.nextElementSibling;
        while (current && !current.querySelector('.profile-creator-shared-feed-update__mini-container')) {
          current = current.nextElementSibling;
        }
        if (current) {
          const postContainers = current.querySelectorAll('.profile-creator-shared-feed-update__mini-container');
          postContainers.forEach(container => {
            // Try to get full text from visually-hidden span first
            const fullTextElement = container.querySelector('.visually-hidden');
            const textElement = container.querySelector('.inline-show-more-text.t-14.t-black');
            const linkElement = container.querySelector('a[href*="/feed/update/"]');
            const timeElement = container.querySelector('.feed-mini-update-contextual-description__text');
            
            const postText = fullTextElement?.innerText?.trim() || textElement?.innerText?.trim() || '';
            
            if (postText || linkElement) {
              data.profile.posts.push({
                text: postText,
                url: linkElement?.href || '',
                time: timeElement?.innerText?.trim() || ''
              });
            }
          });
        }
      }
  
    } catch (error) {
      console.error('Error extracting profile data:', error);
      data.error = error.message;
    }
  
    return data;
  }
  
  async function fetchPosts(username) {
    try {
      // Construct the posts/activity URL
      const postsUrl = `https://www.linkedin.com/in/${username}/recent-activity/all/`;
      
      // Fetch the posts page with credentials to include cookies
      const response = await fetch(postsUrl, {
        credentials: 'include',
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        }
      });

        if (!response.ok) {
          console.error('Failed to fetch posts:', response.status);
        throw new Error(`Failed to fetch posts: ${response.status}`);
      }

      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      // Extract posts from the page
      const posts = [];
      // LinkedIn posts are typically in feed update containers
      const postElements = doc.querySelectorAll('.feed-shared-update-v2, .feed-shared-update-v2__description, .feed-shared-text');
      
      postElements.forEach((element, index) => {
        const text = element.innerText?.trim();
        if (text && text.length > 0) {
          posts.push({
            index: index + 1,
            text: text.substring(0, 500) // Limit length
          });
        }
      });

      // Alternative: try to find posts in different structures
      if (posts.length === 0) {
        const altPosts = doc.querySelectorAll('[data-test-id="feed-shared-update-v2"]');
        altPosts.forEach((element, index) => {
          const text = element.innerText?.trim();
          if (text) {
            posts.push({
              index: index + 1,
              text: text.substring(0, 500)
            });
          }
        });
      }
      if(posts.length === 0) {
        console.error('No posts found');
        return { success: true, posts: html, error: 'No posts found' };
      }
      return { success: true, posts, url: postsUrl };
    } catch (error) {
      console.error('Error fetching posts:', error);
      return { success: false, error: error.message };
    }
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractProfile') {
      const profileData = extractProfileData();
      sendResponse({ success: true, data: profileData });
    } else if (request.action === 'fetchPosts') {
      // Extract username from current URL
      const urlMatch = window.location.pathname.match(/\/in\/([^\/]+)/);
      const username = urlMatch ? urlMatch[1] : null;
      
      if (!username) {
        sendResponse({ success: false, error: 'Could not extract username from URL' });
        return true;
      }

      fetchPosts(username).then(result => {
        sendResponse(result);
      });
      
      return true; // Keep the message channel open for async response
    }
    return true; // Keep the message channel open for async response
  });
  
  // Optional: Auto-extract on page load and cache
  document.addEventListener('DOMContentLoaded', () => {
    // You could auto-extract and store in chrome.storage if desired
  });
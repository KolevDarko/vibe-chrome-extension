# LinkedIn Profile Summarizer (Chrome Extension)

This extension helps you quickly understand a LinkedIn profile using AI.

You open a profile, click the extension, and it can:
- Generate a short profile summary
- Generate cold DM message ideas for outreach

---

## How It Works (Simple Version)

1. You go to a LinkedIn profile page.
2. The extension reads visible profile info from the page (name, headline, experience, education, skills, etc.).
3. It sends that data to Anthropic (Claude) using **your own API key**.
4. Claude returns a summary or DM suggestions.
5. You copy the result and use it anywhere.

---

## Setup Your Own API Key

You need your own Anthropic API key.

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Create an API key
3. Copy the key (it looks like `sk-ant-...`)
4. Open this extension popup in Chrome
5. Paste the key in the API key field
6. Click **Save API Key**

The key is stored in Chrome extension storage (`chrome.storage.sync`) and reused until you change it.

---

## Install the Extension in Chrome (Quick Way)

1. Download or clone this repository to your computer.
2. Open Chrome and go to `chrome://extensions/`
3. Turn on **Developer mode** (top-right)
4. Click **Load unpacked**
5. Select this project folder
6. Pin the extension from the Chrome toolbar if you want quick access

---

## How To Use

1. Open any LinkedIn profile URL (`linkedin.com/in/...`)
2. Click the extension icon
3. Click **Generate Summary** or **Suggest Cold DMs**
4. Copy the output

If you are not on a LinkedIn profile page, the extension will ask you to navigate to one first.

---

## Extend It For Any Website

This extension is a template. With a few small changes you can point it at **any website** and make AI do anything you want with the content on that page.

### How it actually works under the hood

When you click a button, `content.js` reads the raw HTML/text from the current page and sends it to `background.js`. The background script then passes that content to Claude. That's it. The AI "sees" whatever is visible on the page — same as you do.

This means you can:
- Summarize any article or news page
- Extract product details from any e-commerce site
- Analyze a job description and match it against your CV
- Explain any technical documentation in plain English
- Turn any table or data-heavy page into a clean report

### How to modify it (vibe coding style)

**1. Change which website it runs on**

In `manifest.json`, find the `matches` line:

```json
"matches": ["https://www.linkedin.com/in/*"]
```

Replace it with any URL pattern, for example:

```json
"matches": ["https://news.ycombinator.com/*"]
```

**2. Change what data gets extracted**

In `content.js`, the `extractProfileData` function grabs specific elements from the LinkedIn page using `document.querySelector`. You can replace this with anything simpler — like grabbing the full page text:

```js
function extractPageContent() {
  return document.body.innerText;
}
```

That gives Claude the entire visible text of any page.

**3. Change what you ask Claude to do**

In `background.js`, find the `systemPrompt` strings and rewrite them. For example:

```js
const systemPrompt = 'You are a helpful assistant. Summarize this article in 3 bullet points.';
```

**4. Add new buttons**

In `popup.html`, copy an existing button and give it a new `id`. Then in `popup.js`, add a listener for that button and call `chrome.runtime.sendMessage` with a new action name. Handle that action in `background.js`.

### The big idea

The pattern is always the same:

```
Page content → content.js extracts it → background.js sends it to Claude → Claude responds → popup.js shows the result
```

Once you understand that loop, you can build a personal AI power tool for any website you visit regularly. No backend, no server, just your browser and your API key.

---

## Project Files Explained

- `manifest.json`  
  Chrome extension configuration (permissions, scripts, popup page, icons, matching URLs).

- `popup.html`  
  The popup UI structure (buttons, sections, API key input, loading/error/result states).

- `popup.css`  
  Styling for the popup UI.

- `popup.js`  
  Main popup logic: UI state handling, API key save/change flow, user actions, messaging between popup and scripts.

- `content.js`  
  Runs on LinkedIn profile pages and extracts profile data from the page DOM.

- `background.js`  
  Service worker that receives requests from popup, calls Anthropic API, and returns generated summary/DMs.

- `package.json`  
  Basic npm metadata (currently minimal; extension runs directly in Chrome without a build step).

- `.gitignore`  
  Defines files/folders Git should ignore.

---

## Notes

- This project currently calls Anthropic directly from the extension background script.
- LinkedIn page structure can change, so selectors in `content.js` may need updates over time.
- Use responsibly and follow LinkedIn and Anthropic terms.

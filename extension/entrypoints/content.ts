export default defineContentScript({
  matches: [
    'https://meet.google.com/*',
    'https://teams.microsoft.com/*',
    'https://*.zoom.us/*',
  ],
  main() {
    function detectPlatform() {
      const host = window.location.hostname;
      if (host.includes('meet.google.com')) return 'google_meet';
      if (host.includes('teams.microsoft.com')) return 'ms_teams';
      if (host.includes('zoom.us')) return 'zoom_web';
      return 'generic_tab';
    }

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg?.type === 'GET_MEETING_CONTEXT') {
        sendResponse({
          platform: detectPlatform(),
          title: document.title || 'Online Meeting',
          url: window.location.href,
        });
      }
      return false;
    });
  },
});

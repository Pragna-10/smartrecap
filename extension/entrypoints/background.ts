export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(() => {
    if (chrome.sidePanel?.setPanelBehavior) {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'OPEN_SIDE_PANEL') {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tabId = tabs[0]?.id;
        if (tabId && chrome.sidePanel?.open) {
          chrome.sidePanel.open({ tabId }).then(
            () => sendResponse({ ok: true }),
            (err) => sendResponse({ ok: false, error: String(err) })
          );
        } else {
          sendResponse({ ok: false, error: 'Side panel API unavailable' });
        }
      });
      return true;
    }

    if (message?.type === 'OPEN_DASHBOARD') {
      chrome.tabs.create({ url: chrome.runtime.getURL('/dashboard.html') });
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
});

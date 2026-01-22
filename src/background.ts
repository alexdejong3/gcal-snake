// Background script for GCal Snake extension
chrome.action.onClicked.addListener(async (tab) => {
  // Check if the current tab is Google Calendar
  if (tab.url && tab.url.startsWith('https://calendar.google.com/')) {
    try {
      // Try to toggle existing UI
      await chrome.tabs.sendMessage(tab.id!, { action: 'toggle' });
      console.log('[GCal Snake] Toggled UI in tab:', tab.id);
    } catch (error) {
      // No existing instance, inject
      try {
        await chrome.scripting.insertCSS({
          target: { tabId: tab.id! },
          files: ['dist/styles.css']
        });

        await chrome.scripting.executeScript({
          target: { tabId: tab.id! },
          files: ['dist/content.js']
        });

        console.log('[GCal Snake] Injected into tab:', tab.id);
      } catch (injectError) {
        console.error('[GCal Snake] Injection failed:', injectError);
      }
    }
  } else {
    // Show a message or do nothing
    console.log('[GCal Snake] Not on Google Calendar page');
  }
});
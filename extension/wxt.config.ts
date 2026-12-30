import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'SmartRecap — AI Meeting Intelligence',
    description:
      'Capture meeting audio with explicit permission, transcribe speech, generate structured AI notes, and translate into 12+ languages.',
    version: '1.0.0',
    permissions: ['storage', 'tabs', 'tabCapture', 'offscreen', 'sidePanel', 'activeTab'],
    host_permissions: [
      'http://localhost:4310/*',
      'https://meet.google.com/*',
      'https://teams.microsoft.com/*',
      'https://*.zoom.us/*',
    ],
    action: {
      default_title: 'SmartRecap',
    },
    side_panel: {
      default_path: 'sidepanel.html',
    },
    options_ui: {
      page: 'options.html',
      open_in_tab: true,
    },
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
  },
});

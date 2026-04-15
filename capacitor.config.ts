import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.leshem.aichat',
  appName: 'AI Assistant',
  webDir: 'dist',
  server: {
    allowNavigation: ['chat.the-info-wire.com'],
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.retrocardarena.game',
  appName: 'Retro Card Arena',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;

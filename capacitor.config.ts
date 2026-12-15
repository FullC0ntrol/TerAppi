import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'pl.maciej.dzienniczek',
  appName: 'Dzienniczek',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      iconColor: '#2F6F62',
    },
  },
};

export default config;

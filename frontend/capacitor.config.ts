import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.taskapp.mobile',
  appName: 'TaskApp',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // For development, you can use cleartext to allow HTTP connections
    // cleartext: true,
    // url: 'http://192.168.6.61:5173',
    // allowNavigation: ['192.168.6.61'],
  },
  android: {
    buildOptions: {
      keystorePath: undefined,
      keystorePassword: undefined,
      keystoreAlias: undefined,
      keystoreAliasPassword: undefined,
      releaseType: 'APK',
    },
  },
};

export default config;


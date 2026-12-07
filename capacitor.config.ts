import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.pakkakhata.app',
  appName: 'PakkaKhata',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  android: { allowMixedContent: false }
}
export default config

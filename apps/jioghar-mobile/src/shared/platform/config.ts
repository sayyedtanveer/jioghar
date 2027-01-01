import { Platform } from 'react-native';

export const JIOGHAR_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000');

export const JIOGHAR_APP_VERSION = '1.0.0';

function consumerWebRoot(value: string | undefined): URL | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const localDevelopment = __DEV__ && url.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '10.0.2.2'].includes(url.hostname);
    if ((!localDevelopment && url.protocol !== 'https:') || url.username || url.password || url.search || url.hash) return null;
    url.pathname = url.pathname.replace(/\/+$/, '') + '/';
    return url;
  } catch {
    return null;
  }
}

export const JIOGHAR_CONSUMER_WEB_URL = consumerWebRoot(process.env.EXPO_PUBLIC_CONSUMER_WEB_URL);

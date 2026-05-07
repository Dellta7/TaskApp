import axios from 'axios';
import { NativeModules, Platform } from 'react-native';

function getPackagerHost() {
  const scriptURL = NativeModules?.SourceCode?.scriptURL;
  if (typeof scriptURL !== 'string') return null;

  // Example: http://192.168.1.5:19000/index.bundle?...  => host=192.168.1.5, scheme=http
  const match = scriptURL.match(/^(https?):\/\/([^/:]+)(?::\d+)?\//);
  if (!match) return null;

  return { scheme: match[1], host: match[2] };
}

// Optional override (Expo env): EXPO_PUBLIC_API_BASE_URL=http://<ip>:4000/api
const envBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

const packager = getPackagerHost();
const defaultHost =
  Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

const resolvedHost = packager ? `${packager.scheme}://${packager.host}:4000` : defaultHost;

export const API_BASE_URL = envBaseUrl || `${resolvedHost}/api`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

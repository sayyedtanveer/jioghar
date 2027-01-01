import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { JIOGHAR_API_BASE_URL } from '../platform/config';

const REFRESH_TOKEN_KEY = 'jioghar_refresh_token';

export interface MobileAuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  userId: string;
  fullName: string;
  roles: string[];
}
export interface MobileUser { userId: string; fullName: string; roles: string[] }
type Session = { status: 'restoring' | 'guest' | 'authenticated' | 'unavailable'; user: MobileUser | null };
let session: Session = { status: 'restoring', user: null };
let inMemoryAccessToken: string | null = null;
let expiryMs = 0;
let refreshInFlight: Promise<boolean> | null = null;
let loggingOut = false;
const listeners = new Set<() => void>();

function publish(next: Session) {
  session = next;
  listeners.forEach(listener => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function useMobileSession() {
  return useSyncExternalStore(subscribe, () => session, () => session);
}
export function getAccessToken(): string | null { return inMemoryAccessToken; }

export async function saveRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  });
}
export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function establishMobileSession(response: MobileAuthTokenResponse): Promise<void> {
  if(!response || typeof response.accessToken!=='string'||!response.accessToken.trim()||typeof response.refreshToken!=='string'||!response.refreshToken.trim()||!Number.isFinite(response.expiresInSeconds)||response.expiresInSeconds<=0||typeof response.userId!=='string'||!response.userId||typeof response.fullName!=='string'||!Array.isArray(response.roles)||!response.roles.every(r=>typeof r==='string'))throw new Error('Invalid session response');
  // Do not publish authorization until the rotating secret is stored successfully.
  await saveRefreshToken(response.refreshToken);
  if(loggingOut)return;
  inMemoryAccessToken = response.accessToken;
  expiryMs = Date.now() + response.expiresInSeconds * 1000;
  publish({ status: 'authenticated', user: {
    userId: response.userId, fullName: response.fullName, roles: response.roles
  } });
}

export async function clearMobileSession(): Promise<void> {
  inMemoryAccessToken = null;
  expiryMs = 0;
  publish({ status: 'guest', user: null });
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

// Single flight protects a rotating token from concurrent refresh / replay.
export function restoreMobileSession(): Promise<boolean> {
  if(loggingOut)return Promise.resolve(false);
  if (refreshInFlight) return refreshInFlight;
  const request = (async () => {
    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) { await clearMobileSession(); return false; }
      const result = await fetch(JIOGHAR_API_BASE_URL + '/api/v1/auth/mobile/refresh', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken })
      });
      if (result.status === 401 || result.status === 403) {
        await clearMobileSession();
        return false;
      }
      if (!result.ok) throw new Error('Session recovery unavailable');
      await establishMobileSession(await result.json() as MobileAuthTokenResponse);
      return true;
    } catch {
      inMemoryAccessToken = null;
      expiryMs = 0;
      publish({ status: 'unavailable', user: null });
      return false;
    }
  })();
  refreshInFlight = request;
  void request.finally(() => { if (refreshInFlight === request) refreshInFlight = null; });
  return request;
}

export async function getValidAccessToken(): Promise<string | null> {
  if(loggingOut)return null;
  if (session.status === 'authenticated' && expiryMs <= Date.now() + 15000) await restoreMobileSession();
  return inMemoryAccessToken;
}

export async function logoutMobile(): Promise<boolean> {
  if(loggingOut)return false;
  loggingOut=true;inMemoryAccessToken=null;expiryMs=0;publish({status:'unavailable',user:null});
  // Finish in-flight rotation before revoking the current family.
  if (refreshInFlight) await refreshInFlight;
  let revoked = false;
  try {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) revoked = true;
    else {
      const response = await fetch(JIOGHAR_API_BASE_URL + '/api/v1/auth/mobile/logout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken })
      });
      revoked = response.ok;
    }
  } catch { /* still clear local credentials */ }
  try{await clearMobileSession();return revoked;}finally{loggingOut=false;}
}


export function invalidateMobileAccess(expectedAccessToken?: string): void {
  if(expectedAccessToken!==undefined&&expectedAccessToken!==inMemoryAccessToken)return;
  inMemoryAccessToken = null;
  expiryMs = 0;
  publish({ status: 'unavailable', user: null });
}

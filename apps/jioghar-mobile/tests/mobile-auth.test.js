jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined)
}));
jest.mock('../src/shared/platform/config', () => ({ JIOGHAR_API_BASE_URL:'http://test.local' }));

const storage=require('expo-secure-store');
const session=require('../src/shared/auth/mobileAuth');
const response = {
  accessToken:'test-access',refreshToken:'next-refresh',expiresInSeconds:900,
  userId:'test-user',fullName:'Test user',roles:['Consumer']
};

describe('native session rotation',()=>{
 beforeEach(async()=>{
   await session.clearMobileSession();
   jest.clearAllMocks();
   storage.getItemAsync.mockResolvedValue('initial-refresh');
   global.fetch=jest.fn().mockResolvedValue({ok:true,status:200,json:async()=>response});
 });
 it('uses one rotating refresh request for concurrent callers, and stores only the refresh token',async()=>{
   const [a,b]=await Promise.all([session.restoreMobileSession(),session.restoreMobileSession()]);
   expect(a).toBe(true);expect(b).toBe(true);expect(fetch).toHaveBeenCalledTimes(1);
   expect(storage.setItemAsync).toHaveBeenCalledWith('jioghar_refresh_token','next-refresh',expect.any(Object));
   expect(session.getAccessToken()).toBe('test-access');
 });
 it('clears local credentials on revoked refresh',async()=>{
   fetch.mockResolvedValue({ok:false,status:401});
   expect(await session.restoreMobileSession()).toBe(false);
   expect(storage.deleteItemAsync).toHaveBeenCalledWith('jioghar_refresh_token');
   expect(session.getAccessToken()).toBeNull();
 });
 it('does not falsely confirm remote revocation after network failure',async()=>{
   fetch.mockRejectedValue(new Error('offline'));
   expect(await session.logoutMobile()).toBe(false);
   expect(storage.deleteItemAsync).toHaveBeenCalled();
 });
 it('ignores a stale 401 for a superseded access token',async()=>{await session.establishMobileSession(response);await session.establishMobileSession({...response,accessToken:'new-access',refreshToken:'new-refresh'});session.invalidateMobileAccess('test-access');expect(session.getAccessToken()).toBe('new-access');session.invalidateMobileAccess('new-access');expect(session.getAccessToken()).toBeNull();});
 it('rejects malformed token responses without storing a refresh secret',async()=>{await expect(session.establishMobileSession({...response,expiresInSeconds:0})).rejects.toThrow('Invalid session response');expect(storage.setItemAsync).not.toHaveBeenCalled();expect(session.getAccessToken()).toBeNull();});
 it('blocks access immediately while remote logout is in flight',async()=>{await session.establishMobileSession(response);let finish;fetch.mockImplementation(()=>new Promise(resolve=>{finish=resolve;}));const logout=session.logoutMobile();expect(await session.getValidAccessToken()).toBeNull();expect(await session.restoreMobileSession()).toBe(false);while(!finish)await Promise.resolve();finish({ok:true});expect(await logout).toBe(true);expect(session.getAccessToken()).toBeNull();});
});


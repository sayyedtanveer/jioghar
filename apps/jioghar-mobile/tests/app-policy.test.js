const {validAppPolicy,mobileVersionStatus}=require('../src/shared/platform/appPolicy');
describe('mobile API version policy',()=>{
 it('compares version components rather than decimal strings',()=>{
  expect(mobileVersionStatus('1.10.0','1.9.9')).toBe('supported');
  expect(mobileVersionStatus('1.0.9','1.1.0')).toBe('below-minimum');
  expect(mobileVersionStatus('1.0.0','1.0.0')).toBe('supported');
 });
 it('does not assume support with unavailable or malformed data',()=>{
  expect(mobileVersionStatus(null,'1.0.0')).toBe('unknown');
  expect(mobileVersionStatus('1.0.0','latest')).toBe('unknown');
  expect(validAppPolicy({minSupportedMobileVersion:'1.0.0'})).toBe(false);
  expect(validAppPolicy({minSupportedWebVersion:'1.0.0',minSupportedMobileVersion:'1.0.0',latestApiVersion:'v1',maintenanceMode:false})).toBe(true);
 });
});

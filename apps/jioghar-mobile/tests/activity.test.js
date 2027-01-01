const {rememberActivity,consumeActivity,clearActivity,resolveActivity}=require('../src/shared/auth/activity');
describe('One-shot native sign-in continuation',()=>{
 afterEach(clearActivity);
 it('returns once to known activities without retrying a mutation',()=>{rememberActivity('saved');expect(consumeActivity()).toBe('/saved-homes');expect(consumeActivity()).toBeUndefined();});
 it('rejects arbitrary destinations, prototype keys and malformed record IDs',()=>{expect(resolveActivity('https://example.com')).toBeUndefined();expect(resolveActivity('__proto__')).toBeUndefined();expect(resolveActivity('visit',{id:'../../account-profile'})).toBeUndefined();});
 it('preserves only validated public property search context',()=>{expect(resolveActivity('property',{id:'12345678-1234-1234-1234-123456789abc',mode:'2',locality:'Panvel',pincode:'410206'})).toEqual({pathname:'/property/[id]',params:{id:'12345678-1234-1234-1234-123456789abc',mode:'2',locality:'Panvel',pincode:'410206'}});});
});

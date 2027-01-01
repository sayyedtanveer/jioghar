const {translate,normalizeLocale,localizeLabel,messages,missingTranslationKeys}=require('../src/shared/ui/locale-messages');
describe('runtime localization',()=>{
 test('supported locale choices, safe unsupported locale',()=>{
  expect(normalizeLocale('hi-Latn-IN')).toBe('hi-Latn-IN');expect(normalizeLocale('mr-IN')).toBe('mr-IN');expect(normalizeLocale('bad')).toBe('en-IN');
 });
 test('translated labels in all locales are readable and preserve names',()=>{
  for(const locale of ['en-IN','hi-Latn-IN','mr-IN']){
   expect(translate(locale,'home.searchHomes')).toBeTruthy();
   expect(localizeLabel(locale,'Palm Garden Residency B-1204')).toBe('Palm Garden Residency B-1204');
   expect(localizeLabel(locale,'New Panvel')).toBe('New Panvel');
  }
  expect(translate('mr-IN','home.searchHomes')).toMatch(/[\u0900-\u097f]/);
  expect(translate('hi-Latn-IN','home.searchHomes')).not.toBe(translate('en-IN','home.searchHomes'));
 });
 test('named parameters are preserved in each locale',()=>{
  for(const locale of ['en-IN','hi-Latn-IN','mr-IN']){
   expect(translate(locale,'auth.requested',{target:'***0001'})).toContain('***0001');
  }
  expect(missingTranslationKeys()).toEqual([]);
 });
});

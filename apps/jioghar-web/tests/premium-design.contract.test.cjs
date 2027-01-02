const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const css=read('apps/jioghar-web/projects/ui/src/lib/design.scss');
const rn=read('apps/jioghar-mobile/src/shared/ui/tokens.ts');
const variable=(name)=>[...css.matchAll(new RegExp('--jg-'+name+':\\s*(#[a-fA-F0-9]{6})','g'))].at(-1)?.[1].toUpperCase();
const native=name=>rn.match(new RegExp(name+":\\s*'(#\\w{6})'"))?.[1].toUpperCase();
const luminance=hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((acc,v,i)=>acc+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
test('approved brand and accessible text/control tokens are consistent across web and native',()=>{
  for(const [web,mobile,expected] of [['bg-canvas','canvas','#F7F7F2'],['color-primary','primary','#136B60'],['brand-gold','brandGold','#C49B63'],['text-primary','inkPrimary','#142D35'],['text-secondary','inkSecondary','#52666B'],['control-border','controlBorder','#758D80']]){
    assert.equal(variable(web),expected);assert.equal(native(mobile),expected);
  }
  assert(contrast(variable('color-primary'),'#FFFFFF')>=4.5);
  assert(contrast(variable('text-secondary'),'#FFFFFF')>=4.5);
  assert(contrast(variable('text-primary'),variable('bg-canvas'))>=4.5);
  assert(contrast(variable('control-border'),'#FFFFFF')>=3);
  assert.match(rn,/JioGharSpacing = \{micro:4,related:8,component:16,separation:24,section:32,major:48,hero:64\}/);
  assert.match(rn,/JioGharTypography = \{display:32,heading:20,body:16,caption:14\}/);
  assert.match(rn,/JioGharTouchTarget = 48/);
});
test('mobile category assets reuse existing illustrative photography byte-for-byte',()=>{
  for(const [web,mobile] of [['living-room.jpg','category-rent.jpg'],['exterior.jpg','category-buy.jpg'],['bedroom.jpg','category-match.jpg']]){
    assert.deepEqual(fs.readFileSync(path.join(root,'apps/jioghar-web/projects/consumer-web/public/preview/residential-apartment',web)),fs.readFileSync(path.join(root,'apps/jioghar-mobile/assets/images',mobile)));
  }
});

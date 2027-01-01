const {normalizePanoramaCamera,panoramaUv}=require('../src/features/discovery/panorama-camera');
describe('native panorama camera',()=>{
 test('clamps rotation, elevation and zoom without invalid uniforms',()=>{
  expect(normalizePanoramaCamera(-450,100,5)).toEqual({yaw:270,pitch:85,fov:30});
  expect(normalizePanoramaCamera(NaN,Infinity,Infinity)).toEqual({yaw:0,pitch:0,fov:75});
  expect(normalizePanoramaCamera(710,-100,180)).toEqual({yaw:350,pitch:-85,fov:120});
 });
 test('projects centre and cardinal horizontal views onto true equirectangular coordinates',()=>{
  const uv=(yaw,pitch=0)=>panoramaUv(0,0,1,{yaw,pitch,fov:90});
  expect(uv(0)).toEqual([.5,.5]);expect(uv(90)[0]).toBeCloseTo(.75);
  expect(uv(270)[0]).toBeCloseTo(.25);expect(uv(180)[0]).toBeCloseTo(0);
  expect(uv(0,45)[1]).toBeCloseTo(.25);
 });
 test('horizontal view widens with aspect and narrowing FOV zooms',()=>{
  const wide=panoramaUv(1,0,2,{yaw:0,pitch:0,fov:90})[0];
  const square=panoramaUv(1,0,1,{yaw:0,pitch:0,fov:90})[0];
  const zoom=panoramaUv(1,0,1,{yaw:0,pitch:0,fov:30})[0];
  expect(wide).toBeGreaterThan(square);expect(zoom).toBeLessThan(square);
  expect(()=>panoramaUv(0,0,0,{yaw:0,pitch:0,fov:90})).toThrow();
 });
});

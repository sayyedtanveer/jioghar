export type PanoramaCamera={yaw:number;pitch:number;fov:number};
export function normalizePanoramaCamera(yaw:number,pitch:number,fov:number):PanoramaCamera{
 return {yaw:((Number.isFinite(yaw)?yaw:0)%360+360)%360,pitch:Math.min(85,Math.max(-85,Number.isFinite(pitch)?pitch:0)),fov:Math.min(120,Math.max(30,Number.isFinite(fov)?fov:75))};
}
/** Camera ray to equirectangular UV, matching the native GLES and Metal shaders. */
export function panoramaUv(x:number,y:number,aspect:number,camera:PanoramaCamera):[number,number]{
 if(![x,y,aspect].every(Number.isFinite)||aspect<=0)throw Error('Invalid viewport');
 const c=normalizePanoramaCamera(camera.yaw,camera.pitch,camera.fov),r=Math.PI/180;
 const f=1/Math.tan(c.fov*r/2),norm=Math.hypot(x*aspect,y,f);
 let dx=x*aspect/norm,dy=y/norm,dz=f/norm;
 const cp=Math.cos(c.pitch*r),sp=Math.sin(c.pitch*r),cy=Math.cos(c.yaw*r),sy=Math.sin(c.yaw*r);
 [dy,dz]=[cp*dy+sp*dz,-sp*dy+cp*dz];
 [dx,dz]=[cy*dx+sy*dz,-sy*dx+cy*dz];
 const u=Math.atan2(dx,dz)/(2*Math.PI)+.5;
 return [((u%1)+1)%1,.5-Math.asin(Math.max(-1,Math.min(1,dy)))/Math.PI];
}

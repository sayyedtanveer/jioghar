/** Small on-demand WebGL equirectangular projection. No dependencies or animation loop. */
const vertex='attribute vec2 a; void main(){gl_Position=vec4(a,0.0,1.0);}';
const fragment=`precision mediump float;
uniform sampler2D image; uniform vec2 viewport; uniform vec3 camera;
const float PI=3.14159265359;
void main(){
 vec2 p=(2.0*gl_FragCoord.xy-viewport)/viewport.y;
 float f=1.0/tan(camera.z*0.5);
 vec3 d=normalize(vec3(p,f));
 float cp=cos(camera.y),sp=sin(camera.y);
 d=vec3(d.x,cp*d.y+sp*d.z,-sp*d.y+cp*d.z);
 float cy=cos(camera.x),sy=sin(camera.x);
 d=vec3(cy*d.x+sy*d.z,d.y,-sy*d.x+cy*d.z);
 float u=fract(atan(d.x,d.z)/(2.0*PI)+0.5);
 float v=0.5-asin(clamp(d.y,-1.0,1.0))/PI;
 gl_FragColor=texture2D(image,vec2(u,v));
}`;
export class PanoramaRenderer {
 private readonly gl:WebGLRenderingContext;private readonly program:WebGLProgram;private readonly buffer:WebGLBuffer;private readonly texture:WebGLTexture;
 private readonly viewport:WebGLUniformLocation;private readonly camera:WebGLUniformLocation;private hasImage=false;
 constructor(private canvas:HTMLCanvasElement){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');this.gl=gl;
  const compile=(type:number,source:string)=>{const shader=gl.createShader(type);if(!shader)throw Error('Shader unavailable');gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);throw Error('Shader failed');}return shader;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
  const program=gl.createProgram();if(!program){gl.deleteShader(vs);gl.deleteShader(fs);throw Error('Program unavailable');}
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);throw Error('Program failed');}this.program=program;gl.useProgram(program);
  const buffer=gl.createBuffer(),texture=gl.createTexture(),viewport=gl.getUniformLocation(program,'viewport'),camera=gl.getUniformLocation(program,'camera');
  if(!buffer||!texture||!viewport||!camera){if(buffer)gl.deleteBuffer(buffer);if(texture)gl.deleteTexture(texture);gl.deleteProgram(program);throw Error('Renderer unavailable');}
  this.buffer=buffer;this.texture=texture;this.viewport=viewport;this.camera=camera;
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(gl.getUniformLocation(program,'image'),0);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 }
 load(bitmap:ImageBitmap){
  const gl=this.gl,limit=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
  if(bitmap.width>limit||bitmap.height>limit||Math.abs(bitmap.width/bitmap.height-2)>.02)throw Error('Invalid panorama pixels');
  gl.bindTexture(gl.TEXTURE_2D,this.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Texture upload failed');this.hasImage=true;
 }
 draw(yaw:number,pitch:number,fov:number){
  if(!this.hasImage)return;const gl=this.gl;if(gl.isContextLost())throw Error('Rendering unavailable');
  const scale=Math.min(2,window.devicePixelRatio||1);
  const w=Math.max(1,Math.min(2400,Math.round(this.canvas.clientWidth*scale))),h=Math.max(1,Math.min(1600,Math.round(this.canvas.clientHeight*scale)));
  if(this.canvas.width!==w)this.canvas.width=w;if(this.canvas.height!==h)this.canvas.height=h;
  gl.viewport(0,0,w,h);gl.useProgram(this.program);gl.uniform2f(this.viewport,w,h);gl.uniform3f(this.camera,yaw*Math.PI/180,pitch*Math.PI/180,fov*Math.PI/180);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 dispose(){this.hasImage=false;this.gl.deleteTexture(this.texture);this.gl.deleteBuffer(this.buffer);this.gl.deleteProgram(this.program);}
}


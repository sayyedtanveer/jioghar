package expo.modules.jiogharpanorama

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.opengl.GLES20 as GL
import android.opengl.GLSurfaceView
import android.opengl.GLUtils
import android.util.Base64
import android.view.ViewGroup
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView
import expo.modules.kotlin.viewevent.EventDispatcher
import org.json.JSONObject
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.Executors
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.abs

class JioGharPanoramaModule : Module() {
 override fun definition() = ModuleDefinition {
  Name("JioGharPanorama")
  Function("rendererVersion") { 1 }
  View(JioGharPanoramaView::class) {
   Events("onPanoramaStatus")
   Prop("source") { v:JioGharPanoramaView,s:String -> v.setSource(s) }
   Prop("yaw") { v:JioGharPanoramaView,n:Double -> v.camera(0,n) }
   Prop("pitch") { v:JioGharPanoramaView,n:Double -> v.camera(1,n) }
   Prop("fov") { v:JioGharPanoramaView,n:Double -> v.camera(2,n) }
  }
 }
}
class JioGharPanoramaView(context:Context,appContext:AppContext):ExpoView(context,appContext) {
 override val shouldUseAndroidLayout = true
 private val onPanoramaStatus by EventDispatcher()
 private val surface=GLSurfaceView(context)
 private val decode=Executors.newSingleThreadExecutor()
 private var generation=0
 private var source=""
 private var closed=false
 private val angles=doubleArrayOf(0.0,0.0,75.0)
 private val renderer=PanoramaRenderer { token,ready -> post { if(!closed&&generation==token) onPanoramaStatus(mapOf("ready" to ready)) } }
 init {
  surface.setEGLContextClientVersion(2);surface.preserveEGLContextOnPause=true
  surface.setRenderer(renderer);surface.renderMode=GLSurfaceView.RENDERMODE_WHEN_DIRTY
  addView(surface,ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT))
 }
 fun camera(i:Int,n:Double) {
  if(closed||!n.isFinite())return
  angles[i]=when(i){0->n%360;1->n.coerceIn(-85.0,85.0);else->n.coerceIn(30.0,120.0)}
  val c=angles.copyOf();surface.queueEvent{renderer.camera=c};surface.requestRender()
 }
 fun setSource(s:String) {
  if(closed||s==source)return
  source=s;val token=++generation
  surface.queueEvent{renderer.clear(token)};surface.requestRender()
  if(s.length>17_000_000){onPanoramaStatus(mapOf("ready" to false));return}
  decode.execute {
   var image:Bitmap?=null
   try {
    val o=JSONObject(s);val w=o.getInt("width");val h=o.getInt("height");val uri=o.getString("uri")
    require(w in 2..8192&&h in 1..4096&&abs(w.toDouble()/h-2.0)<=.02)
    require(uri.startsWith("data:image/")&&uri.substringBefore(',').endsWith(";base64"))
    val bytes=Base64.decode(uri.substringAfter(','),Base64.DEFAULT);require(bytes.size in 1..12*1024*1024)
    val bounds=BitmapFactory.Options().apply{inJustDecodeBounds=true}
    BitmapFactory.decodeByteArray(bytes,0,bytes.size,bounds);require(bounds.outWidth==w&&bounds.outHeight==h)
    val options=BitmapFactory.Options().apply{inPreferredConfig=Bitmap.Config.ARGB_8888;inSampleSize=if(w>4096)2 else 1}
    image=BitmapFactory.decodeByteArray(bytes,0,bytes.size,options)
   }catch(_:Exception){image?.recycle();image=null}catch(_:OutOfMemoryError){image?.recycle();image=null}
   val bitmap=image
   post { if(closed||generation!=token)bitmap?.recycle() else {surface.queueEvent{renderer.load(token,bitmap)};surface.requestRender()} }
  }
 }
 override fun onDetachedFromWindow(){closed=true;generation++;source="";decode.shutdownNow();surface.queueEvent{renderer.dispose()};surface.onPause();super.onDetachedFromWindow()}
}
private class PanoramaRenderer(val report:(Int,Boolean)->Unit):GLSurfaceView.Renderer {
 var camera=doubleArrayOf(0.0,0.0,75.0)
 private var program=0;private var texture=0;private var width=1;private var height=1;private var version=0
 private var image:Bitmap?=null;private var loaded=false;private var announced=false
 private val vertices=ByteBuffer.allocateDirect(32).order(ByteOrder.nativeOrder()).asFloatBuffer().apply{put(floatArrayOf(-1f,-1f,1f,-1f,-1f,1f,1f,1f));position(0)}
 private fun shader(kind:Int,code:String):Int{
  val s=GL.glCreateShader(kind);GL.glShaderSource(s,code);GL.glCompileShader(s)
  val status=IntArray(1);GL.glGetShaderiv(s,GL.GL_COMPILE_STATUS,status,0)
  if(status[0]!=GL.GL_TRUE){GL.glDeleteShader(s);return 0};return s
 }
 override fun onSurfaceCreated(g:GL10?,config:EGLConfig?){
  texture=0;program=0;loaded=false;announced=false
  val vs=shader(GL.GL_VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")
  val fs=shader(GL.GL_FRAGMENT_SHADER,"""
   precision mediump float; uniform sampler2D tex; uniform vec2 viewport; uniform vec3 camera;
   const float PI=3.14159265359;
   void main(){vec2 p=(2.0*gl_FragCoord.xy-viewport)/viewport.y;
   vec3 d=normalize(vec3(p,1.0/tan(camera.z*0.5)));
   float cp=cos(camera.y),sp=sin(camera.y);d=vec3(d.x,cp*d.y+sp*d.z,-sp*d.y+cp*d.z);
   float cy=cos(camera.x),sy=sin(camera.x);d=vec3(cy*d.x+sy*d.z,d.y,-sy*d.x+cy*d.z);
   gl_FragColor=texture2D(tex,vec2(fract(atan(d.x,d.z)/(2.0*PI)+0.5),0.5-asin(clamp(d.y,-1.0,1.0))/PI));}
  """.trimIndent())
  if(vs==0||fs==0){if(vs!=0)GL.glDeleteShader(vs);if(fs!=0)GL.glDeleteShader(fs);if(version>0)report(version,false);return}
  program=GL.glCreateProgram();GL.glAttachShader(program,vs);GL.glAttachShader(program,fs);GL.glLinkProgram(program);GL.glDeleteShader(vs);GL.glDeleteShader(fs)
  val ok=IntArray(1);GL.glGetProgramiv(program,GL.GL_LINK_STATUS,ok,0)
  if(ok[0]!=GL.GL_TRUE){GL.glDeleteProgram(program);program=0;if(version>0)report(version,false);return}
  image?.let{upload(it)}
 }
 override fun onSurfaceChanged(g:GL10?,w:Int,h:Int){width=w.coerceAtLeast(1);height=h.coerceAtLeast(1)}
 fun clear(v:Int){version=v;image?.recycle();image=null;loaded=false;announced=false;if(texture!=0)GL.glDeleteTextures(1,intArrayOf(texture),0);texture=0}
 fun load(v:Int,b:Bitmap?){clear(v);image=b;if(b==null){report(v,false);return};if(program!=0)upload(b)}
 private fun upload(b:Bitmap){
  val max=IntArray(1);GL.glGetIntegerv(GL.GL_MAX_TEXTURE_SIZE,max,0)
  if(b.width>max[0]||b.height>max[0]){report(version,false);return}
  val t=IntArray(1);GL.glGenTextures(1,t,0);texture=t[0];GL.glBindTexture(GL.GL_TEXTURE_2D,texture)
  GL.glTexParameteri(GL.GL_TEXTURE_2D,GL.GL_TEXTURE_MIN_FILTER,GL.GL_LINEAR);GL.glTexParameteri(GL.GL_TEXTURE_2D,GL.GL_TEXTURE_MAG_FILTER,GL.GL_LINEAR)
  GL.glTexParameteri(GL.GL_TEXTURE_2D,GL.GL_TEXTURE_WRAP_S,GL.GL_CLAMP_TO_EDGE);GL.glTexParameteri(GL.GL_TEXTURE_2D,GL.GL_TEXTURE_WRAP_T,GL.GL_CLAMP_TO_EDGE)
  try{GLUtils.texImage2D(GL.GL_TEXTURE_2D,0,b,0);loaded=GL.glGetError()==GL.GL_NO_ERROR}catch(_:Exception){loaded=false}
  if(!loaded)report(version,false)
 }
 override fun onDrawFrame(g:GL10?){
  GL.glViewport(0,0,width,height);GL.glClearColor(.09f,.17f,.18f,1f);GL.glClear(GL.GL_COLOR_BUFFER_BIT)
  if(!loaded||program==0)return
  GL.glUseProgram(program);GL.glActiveTexture(GL.GL_TEXTURE0);GL.glBindTexture(GL.GL_TEXTURE_2D,texture);GL.glUniform1i(GL.glGetUniformLocation(program,"tex"),0)
  GL.glUniform2f(GL.glGetUniformLocation(program,"viewport"),width.toFloat(),height.toFloat())
  GL.glUniform3f(GL.glGetUniformLocation(program,"camera"),Math.toRadians(camera[0]).toFloat(),Math.toRadians(camera[1]).toFloat(),Math.toRadians(camera[2]).toFloat())
  val a=GL.glGetAttribLocation(program,"a");vertices.position(0);GL.glEnableVertexAttribArray(a);GL.glVertexAttribPointer(a,2,GL.GL_FLOAT,false,0,vertices);GL.glDrawArrays(GL.GL_TRIANGLE_STRIP,0,4);GL.glDisableVertexAttribArray(a)
  if(!announced){announced=true;report(version,GL.glGetError()==GL.GL_NO_ERROR)}
 }
 fun dispose(){clear(version);if(program!=0)GL.glDeleteProgram(program);program=0}
}

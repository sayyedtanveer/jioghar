import ExpoModulesCore
import MetalKit
import ImageIO
import UIKit

public class JioGharPanoramaModule: Module {
 public func definition() -> ModuleDefinition {
  Name("JioGharPanorama")
  Function("rendererVersion") { 1 }
  View(JioGharPanoramaView.self) {
   Events("onPanoramaStatus")
   Prop("source") { (view:JioGharPanoramaView, source:String) in view.setSource(source) }
   Prop("yaw") { (view:JioGharPanoramaView, value:Double) in view.camera(0,value) }
   Prop("pitch") { (view:JioGharPanoramaView, value:Double) in view.camera(1,value) }
   Prop("fov") { (view:JioGharPanoramaView, value:Double) in view.camera(2,value) }
  }
 }
}
public class JioGharPanoramaView: ExpoView, MTKViewDelegate {
 let onPanoramaStatus=EventDispatcher()
 private let metal=MTKView(frame:.zero,device:MTLCreateSystemDefaultDevice())
 private let decodeQueue=DispatchQueue(label:"jioghar.panorama.decode",qos:.userInitiated)
 private var commandQueue:MTLCommandQueue?
 private var pipeline:MTLRenderPipelineState?
 private var texture:MTLTexture?
 private var generation=0
 private var source=""
 private var announced=false
 private var cameraValues=SIMD3<Float>(0,0,75)

 required public init(appContext:AppContext?=nil) {
  super.init(appContext:appContext)
  metal.colorPixelFormat = .bgra8Unorm
  metal.clearColor=MTLClearColorMake(0.09,0.17,0.18,1)
  metal.isPaused=true;metal.enableSetNeedsDisplay=true
  metal.delegate=self;addSubview(metal)
  if let device=metal.device {
   commandQueue=device.makeCommandQueue()
   do {
    let library=try device.makeLibrary(source:Self.shader,options:nil)
    let desc=MTLRenderPipelineDescriptor()
    desc.vertexFunction=library.makeFunction(name:"vertexMain")
    desc.fragmentFunction=library.makeFunction(name:"fragmentMain")
    desc.colorAttachments[0].pixelFormat=metal.colorPixelFormat
    pipeline=try device.makeRenderPipelineState(descriptor:desc)
   } catch { pipeline=nil }
  }
 }
 public override func layoutSubviews(){super.layoutSubviews();metal.frame=bounds;metal.setNeedsDisplay()}
 func camera(_ index:Int,_ value:Double){
  guard value.isFinite else{return}
  let angle=index==0 ? value.truncatingRemainder(dividingBy:360) : index==1 ? min(85,max(-85,value)) : min(120,max(30,value))
  cameraValues[index]=Float(angle);metal.setNeedsDisplay()
 }
 func setSource(_ value:String){
  guard value != source else{return}
  source=value;generation += 1
  let token=generation;announced=false;texture=nil;metal.setNeedsDisplay()
  guard value.utf8.count<=17_000_000,let device=metal.device,pipeline != nil,commandQueue != nil else {onPanoramaStatus(["ready":false]);return}
  decodeQueue.async{[weak self] in
   let result:MTLTexture?=autoreleasepool{
    guard let data=value.data(using:.utf8),let obj=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any],
     let uri=obj["uri"] as? String,let w=obj["width"] as? Int,let h=obj["height"] as? Int,
     w>=2,w<=8192,h>0,h<=4096,abs(Double(w)/Double(h)-2)<=0.02,
     uri.hasPrefix("data:image/"),let comma=uri.firstIndex(of:","),uri[..<comma].hasSuffix(";base64"),
     let bytes=Data(base64Encoded:String(uri[uri.index(after:comma)...])),!bytes.isEmpty,bytes.count<=12*1024*1024,
     let src=CGImageSourceCreateWithData(bytes as CFData,nil),
     let props=CGImageSourceCopyPropertiesAtIndex(src,0,nil) as? [CFString:Any],
     props[kCGImagePropertyPixelWidth] as? Int == w,props[kCGImagePropertyPixelHeight] as? Int == h,
     let image=CGImageSourceCreateThumbnailAtIndex(src,0,[kCGImageSourceCreateThumbnailFromImageAlways:true,kCGImageSourceCreateThumbnailWithTransform:false,kCGImageSourceThumbnailMaxPixelSize:4096] as CFDictionary)
    else{return nil}
    return try? MTKTextureLoader(device:device).newTexture(cgImage:image,options:[.SRGB:false,.origin:MTKTextureLoader.Origin.topLeft])
   }
   DispatchQueue.main.async{[weak self] in
    guard let self=self,self.generation==token else{return}
    self.texture=result;if result==nil{self.onPanoramaStatus(["ready":false])};self.metal.setNeedsDisplay()
   }
  }
 }
 public func mtkView(_ view:MTKView,drawableSizeWillChange size:CGSize){view.setNeedsDisplay()}
 public func draw(in view:MTKView){
  guard let drawable=view.currentDrawable,let pass=view.currentRenderPassDescriptor,let buffer=commandQueue?.makeCommandBuffer(),let encoder=buffer.makeRenderCommandEncoder(descriptor:pass) else{return}
  if let pipeline=pipeline,let texture=texture {
   encoder.setRenderPipelineState(pipeline);encoder.setFragmentTexture(texture,index:0)
   var uniforms=SIMD4<Float>(cameraValues.x * .pi/180,cameraValues.y * .pi/180,cameraValues.z * .pi/180,Float(view.drawableSize.width/max(1,view.drawableSize.height)))
   encoder.setFragmentBytes(&uniforms,length:MemoryLayout<SIMD4<Float>>.stride,index:0)
   encoder.drawPrimitives(type:.triangleStrip,vertexStart:0,vertexCount:4)
   if !announced{
    announced=true;let token=generation
    buffer.addCompletedHandler{[weak self] command in DispatchQueue.main.async{[weak self] in
     guard let self=self,self.generation==token else{return};self.onPanoramaStatus(["ready":command.status == .completed])
    }}
   }
  }
  encoder.endEncoding();buffer.present(drawable);buffer.commit()
 }
 private static let shader="""
 #include <metal_stdlib>
 using namespace metal;
 struct V { float4 position [[position]]; float2 uv; };
 vertex V vertexMain(uint i [[vertex_id]]) { const float2 p[4]={float2(-1,-1),float2(1,-1),float2(-1,1),float2(1,1)}; V v;v.position=float4(p[i],0,1);v.uv=p[i];return v; }
 fragment float4 fragmentMain(V in [[stage_in]],texture2d<float> tex [[texture(0)]],constant float4& cam [[buffer(0)]]) {
  constexpr sampler s(coord::normalized,address::clamp_to_edge,filter::linear);const float PI=3.14159265359;
  float3 d=normalize(float3(in.uv.x*cam.w,in.uv.y,1.0/tan(cam.z*0.5)));
  float cp=cos(cam.y),sp=sin(cam.y);d=float3(d.x,cp*d.y+sp*d.z,-sp*d.y+cp*d.z);
  float cy=cos(cam.x),sy=sin(cam.x);d=float3(cy*d.x+sy*d.z,d.y,-sy*d.x+cy*d.z);
  return tex.sample(s,float2(fract(atan2(d.x,d.z)/(2.0*PI)+0.5),0.5-asin(clamp(d.y,-1.0,1.0))/PI));
 }
 """
}

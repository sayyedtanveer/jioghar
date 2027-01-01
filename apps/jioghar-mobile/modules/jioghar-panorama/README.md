# JioGhar native panorama module

Local Expo module (SDK 58): Android OpenGL ES 2.0 and iOS MetalKit. No new package, WebView, external service, file persistence, or private network URL. The existing React Native gallery opens the modal only when the local module is installed and public tour metadata is present. It revalidates the Published listing revision and current approved media manifest before each single-scene download; the native decoder verifies actual image dimensions, enforces 2:1, uses a maximum 4096-pixel texture, and reports readiness only after draw. Camera drag/pinch and accessible controls share bounded camera values. Scene links navigate only to verified same-tour scenes. The renderer does not render directional hotspot overlays or video.

The module is discovered by Expo autolinking for both android and apple. Expo Go / an existing binary without this custom local module continues to show approved flat photos and plans with a clear unavailable state. A new native development build is required. From apps/jioghar-mobile, use the existing Expo project:

- Android: npx expo run:android (Android SDK, emulator or authorized physical device)
- iOS on a Mac: npx expo run:ios (Xcode and CocoaPods, authorized device/simulator)
- Do not manually create platform project directories; Expo generates them via CNG. Do not deploy or change Git.

Acceptance still requires a disposable published QA listing with independently approved clean 2:1 panorama raster assets and linked scenes. Test drag (all directions), pinch, button zoom/reset, scene links, background close, reopen, memory/texture cleanup, resize, low-memory and context-loss recovery, offline/403/404, current revision mismatch and revocation, and screen-reader controls. Run both platforms plus photo/floor plan regression. This source checkpoint is not a successful native compilation or physical-device acceptance.

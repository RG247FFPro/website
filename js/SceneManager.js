import * as THREE from 'three';
import { EffectComposer } from 'postprocessing';
import { RenderPass } from 'postprocessing';
import { EffectPass } from 'postprocessing';
import { BloomEffect } from 'postprocessing';
import { ChromaticAberrationEffect } from 'postprocessing';
import { VignetteEffect } from 'postprocessing';
import { ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { NoiseEffect } from 'postprocessing';

export class SceneManager {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspect = this.width / this.height;
    this.time = 0;
    this.mouse = new THREE.Vector2(0, 0);
    this.targetMouse = new THREE.Vector2(0, 0);
    
    this.initRenderer();
    this.initScene();
    this.initCamera();
    this.initPostProcessing();
    this.initListeners();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true, // Transparent background for CSS gradients
      powerPreference: 'high-performance' 
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap for perf
    this.renderer.toneMapping = THREE.NoToneMapping; // Post-processing handles this
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);
  }

  initScene() {
    this.scene = new THREE.Scene();
    // Fog for depth perception
    this.scene.fog = new THREE.FogExp2(0x050508, 0.015); 
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(50, this.aspect, 0.1, 100);
    this.camera.position.set(0, 0, 5);
    // Smooth camera target for lerp
    this.cameraTarget = new THREE.Vector3(0, 0, 0);
  }

  initPostProcessing() {
    this.composer = new EffectComposer(this.renderer, {
      multisampling: 4, // MSAA
      frameBufferType: THREE.HalfFloatType
    });

    // 1. Render Pass
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    // 2. Bloom (The "Glow")
    this.bloomEffect = new BloomEffect({
      intensity: 1.2,
      threshold: 0.85, // Only brightest parts
      kernelSize: 1.5, // KernelSizeEnum.VERY_LARGE equivalent
      distinction: 0.5,
      mipmapBlur: true,
      resolutionScale: 1.0
    });

    // 3. Chromatic Aberration (The "Glitch/Style")
    this.caEffect = new ChromaticAberrationEffect({
      offset: new THREE.Vector2(0.0015, 0.0015),
      radialModulation: true,
      modulationOffset: 0.3
    });

    // 4. Vignette (Focus Center)
    this.vignetteEffect = new VignetteEffect({
      darkness: 0.4,
      offset: 0.3,
      eskil: false
    });

    // 5. Noise (Film Grain Texture)
    this.noiseEffect = new NoiseEffect({
      blendFunction: THREE.ScreenBlendMode, // Or Normal
      opacity: 0.03,
      premultiplied: false
    });

    // 6. Tone Mapping (Cinematic Color Grading)
    this.toneMappingEffect = new ToneMappingEffect({
      mode: ToneMappingMode.ACES_FILMIC, // Best for HDR look
      exposure: 1.1,
      whitePoint: 8.0
    });

    const effectPass = new EffectPass(
      this.camera, 
      this.bloomEffect, 
      this.caEffect, 
      this.vignetteEffect, 
      this.noiseEffect,
      this.toneMappingEffect
    );
    effectPass.renderToScreen = true;
    this.composer.addPass(effectPass);
  }

  initListeners() {
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('mousemove', (e) => {
      this.targetMouse.x = (e.clientX / this.width) * 2 - 1;
      this.targetMouse.y = -(e.clientY / this.height) * 2 + 1;
    });
    // Touch support
    window.addEventListener('touchmove', (e) => {
      if(e.touches[0]) {
        this.targetMouse.x = (e.touches[0].clientX / this.width) * 2 - 1;
        this.targetMouse.y = -(e.touches[0].clientY / this.height) * 2 + 1;
      }
    }, { passive: true });
  }

  onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspect = this.width / this.height;
    this.renderer.setSize(this.width, this.height);
    this.composer.setSize(this.width, this.height);
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  update(delta) {
    this.time += delta;
    // Smooth Mouse Lerp
    this.mouse.lerp(this.targetMouse, 0.05);
    
    // Camera subtle parallax
    this.camera.position.lerp(new THREE.Vector3(this.mouse.x * 0.3, this.mouse.y * 0.3, 5), 0.1);
    this.camera.lookAt(this.cameraTarget);
  }

  render() {
    this.composer.render();
  }

  dispose() {
    this.renderer.dispose();
    this.composer.dispose();
  }
}

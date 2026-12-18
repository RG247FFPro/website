import * as THREE from 'three';
import { GUI } from 'lil-gui'; // Optional: npm i lil-gui for debug panel

// Import Shaders as raw strings (Vite handles this with ?raw)
import vertexShader from '../shaders/heroVertex.glsl?raw';
import fragmentShader from '../shaders/heroFragment.glsl?raw';

export class HeroObject {
  constructor(sceneManager) {
    this.sm = sceneManager;
    this.group = new THREE.Group();
    this.uniforms = {
      uTime: { value: 0 },
      uMorphFactor: { value: 0 }, // 0: Sphere, 0.5: Torus, 1: Blob
      uNoiseScale: { value: 1.5 },
      uDistortion: { value: 0.15 },
      uCameraPos: { value: new THREE.Vector3() },
      uColorA: { value: new THREE.Color(0xff006e) }, // Pink
      uColorB: { value: new THREE.Color(0x00f5d4) }, // Cyan
      uColorC: { value: new THREE.Color(0xffbe0b) }, // Gold
    };
    this.createGeometry();
    this.createMaterial();
    this.createMesh();
    this.sm.scene.add(this.group);
    
    // Debug GUI (Remove in prod)
    // this.setupDebug();
  }

  createGeometry() {
    // High Poly Sphere for displacement quality
    // 128 segments = ~32k triangles. Good balance.
    this.geometry = new THREE.IcosahedronGeometry(1.5, 64); 
    // Add UVs if missing (Icosahedron has them)
    // Tangents needed for advanced shading? Not for this shader.
  }

  createMaterial() {
    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false, // Additive blending needs this usually
      blending: THREE.AdditiveBlending, // Key for "Hologram" look
      side: THREE.DoubleSide,
      // wireframe: true // Debug
    });
  }

  createMesh() {
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.group.add(this.mesh);

    // Wireframe Overlay (Subtle)
    const wireGeo = new THREE.IcosahedronGeometry(1.52, 16); // Lower res wire
    const wireMat = new THREE.MeshBasicMaterial({ 
      color: 0x00f5d4, 
      wireframe: true, 
      transparent: true, 
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.wireframe = new THREE.Mesh(wireGeo, wireMat);
    this.group.add(this.wireframe);

    // Core Glow (Inner Sphere)
    const coreGeo = new THREE.SphereGeometry(0.6, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xff006e,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide // Render inside
    });
    this.core = new THREE.Mesh(coreGeo, coreMat);
    this.group.add(this.core);
  }

  update(delta, scrollProgress) {
    this.uniforms.uTime.value = this.sm.time;
    this.uniforms.uCameraPos.value.copy(this.sm.camera.position);

    // Morph Factor driven by Scroll (0 -> 1)
    this.uniforms.uMorphFactor.value = THREE.MathUtils.lerp(
      this.uniforms.uMorphFactor.value, 
      scrollProgress, // Controlled by ScrollController
      0.05
    );

    // Rotations
    this.group.rotation.y += delta * 0.08;
    this.group.rotation.x = Math.sin(this.sm.time * 0.3) * 0.1;
    
    // Wireframe counter-rotation
    this.wireframe.rotation.y -= delta * 0.04;
    this.wireframe.rotation.z += delta * 0.02;

    // Core Pulse
    const pulse = 1 + Math.sin(this.sm.time * 2) * 0.05;
    this.core.scale.setScalar(pulse);
    this.core.material.opacity = 0.1 + Math.sin(this.sm.time * 1.5) * 0.05;
  }

  // Morph Target Setters for ScrollController
  setMorphTarget(val) { /* Handled in update via lerp */ }
}

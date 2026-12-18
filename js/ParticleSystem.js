import * as THREE from 'three';
import vertexShader from '../shaders/particleVertex.glsl?raw';
import fragmentShader from '../shaders/particleFragment.glsl?raw';

export class ParticleSystem {
  constructor(sceneManager, count = 5000) {
    this.sm = sceneManager;
    this.count = count;
    this.uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uMouse: { value: new THREE.Vector3() },
      uMouseInfluence: { value: 0.0 }
    };
    this.createParticles();
    this.sm.scene.add(this.points);
  }

  createParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const colors = new Float32Array(this.count * 3);
    const phases = new Float32Array(this.count);

    const colorA = new THREE.Color(0xff006e);
    const colorB = new THREE.Color(0x00f5d4);
    const colorC = new THREE.Color(0xffbe0b);

    for (let i = 0; i < this.count; i++) {
      // Spherical Distribution (Fibonacci Sphere for even spread)
      const phi = Math.acos(1 - 2 * (i + 0.5) / this.count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      const r = 3.5 + Math.random() * 2.5; // Shell between 3.5 and 6

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      sizes[i] = Math.random() * 1.5 + 0.5;
      phases[i] = Math.random() * Math.PI * 2;

      // Color Gradient
      const mixRatio = Math.random();
      const c = mixRatio < 0.5 
        ? colorA.clone().lerp(colorB, mixRatio * 2) 
        : colorB.clone().lerp(colorC, (mixRatio - 0.5) * 2);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aCustomColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true
    });

    this.points = new THREE.Points(geometry, material);
    this.points.frustumCulled = false; // Prevent culling on large point cloud
  }

  update(delta, scrollProgress) {
    this.uniforms.uTime.value = this.sm.time;
    this.uniforms.uMouse.value.set(this.sm.mouse.x * 5, this.sm.mouse.y * 5, 0);
    
    // Mouse influence increases on scroll / interaction
    this.uniforms.uMouseInfluence.value = THREE.MathUtils.lerp(
      this.uniforms.uMouseInfluence.value, 
      1.0, 
      0.02
    );

    // Slow Global Rotation
    this.points.rotation.y += delta * 0.005;
    this.points.rotation.x += delta * 0.002;
  }
}

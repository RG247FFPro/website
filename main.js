import * as THREE from 'three';
import { SceneManager } from './js/SceneManager.js';
import { HeroObject } from './js/HeroObject.js';
import { ParticleSystem } from './js/ParticleSystem.js';
import { ScrollController } from './js/ScrollController.js';

// 1. Init Core
const container = document.getElementById('canvas-container');
const sm = new SceneManager(container);

// 2. Init 3D Objects
const hero = new HeroObject(sm);
const particles = new ParticleSystem(sm, 8000); // 8k Particles

// 3. Init Scroll & UI Controller
const scrollCtrl = new ScrollController(sm, hero, particles);

// 4. Render Loop
function animate() {
  requestAnimationFrame(animate);
  const delta = sm.renderer.getDelta(); // Time since last frame
  
  sm.update(delta);
  hero.update(delta, hero.uniforms.uMorphFactor.value); // Pass current morph
  particles.update(delta);
  
  sm.render();
}

animate();

// 5. Global Cleanup (Optional)
window.addEventListener('beforeunload', () => {
  sm.dispose();
  hero.geometry.dispose();
  hero.material.dispose();
  particles.points.geometry.dispose();
  particles.points.material.dispose();
  ScrollTrigger.getAll().forEach(t => t.kill());
});

console.log('%c NEONVERSE INITIALIZED ', 'background: #ff006e; color: #050508; font-size: 14px; font-weight: bold; padding: 4px 8px; border-radius: 4px;');

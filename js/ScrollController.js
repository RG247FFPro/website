import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export class ScrollController {
  constructor(sceneManager, heroObject, particleSystem) {
    this.sm = sceneManager;
    this.hero = heroObject;
    this.particles = particleSystem;
    this.timeline = gsap.timeline({ paused: true });
    this.setupScrollTriggers();
    this.setupUIAnimations();
  }

  setupScrollTriggers() {
    // --- SCENE 1: Hero (0% - 30% Scroll) ---
    // Morph Sphere -> Torus Knot
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.5, // Smooth scrub
      onUpdate: (self) => {
        const progress = self.progress; // 0 to 1
        // Morph 0 -> 0.5 (Sphere to Torus)
        this.hero.uniforms.uMorphFactor.value = progress * 0.5; 
        
        // Camera Pull Back
        gsap.to(this.sm.camera.position, { z: 5 + progress * 3, duration: 0.5, ease: 'power2.out' });
        
        // Particle Expansion
        this.particles.points.scale.setScalar(1 + progress * 0.5);
      }
    });

    // --- SCENE 2: About (30% - 60%) ---
    // Morph Torus -> Blob (Noise)
    // Camera Rotate Around
    ScrollTrigger.create({
      trigger: '#about',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1.5,
      onUpdate: (self) => {
        const progress = self.progress;
        // Morph 0.5 -> 1.0
        this.hero.uniforms.uMorphFactor.value = 0.5 + progress * 0.5;
        
        // Camera Orbit Y
        const angle = progress * Math.PI * 0.5; // 90 deg orbit
        const radius = 8;
        gsap.to(this.sm.camera.position, { 
          x: Math.sin(angle) * radius, 
          z: Math.cos(angle) * radius,
          duration: 0.5, ease: 'power2.out' 
        });
        this.sm.cameraTarget.set(0, 0, 0); // Look at center
      }
    });

    // --- SCENE 3: Work (60% - 100%) ---
    // Return to Sphere (New Color Scheme?) or Explode
    ScrollTrigger.create({
      trigger: '#work',
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: 1.5,
      onUpdate: (self) => {
        const progress = self.progress;
        // Morph back to 0 (Sphere) - "Reset"
        this.hero.uniforms.uMorphFactor.value = 1 - progress; 
        
        // Camera Return Front
        const angle = (1 - progress) * Math.PI * 0.5;
        const radius = 8;
        gsap.to(this.sm.camera.position, { 
          x: Math.sin(angle) * radius, 
          z: Math.cos(angle) * radius,
          duration: 0.5, ease: 'power2.out' 
        });
        
        // Color Shift on Hero (Uniforms)
        // this.hero.uniforms.uColorA.value.setHSL(...)
      },
      onLeave: () => {
        // Final state: Back to start
        this.hero.uniforms.uMorphFactor.value = 0;
        gsap.to(this.sm.camera.position, { x: 0, z: 5, duration: 1 });
      }
    });
  }

  setupUIAnimations() {
    // Text Reveal (Split Lines)
    const splitText = (el) => {
      const text = el.textContent;
      el.innerHTML = text.split('').map(c => `<span class="char" style="display: inline-block; opacity: 0; transform: translateY(100%);">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
      return el.querySelectorAll('.char');
    };

    // Hero Title
    const heroTitle = document.querySelector('#hero h1');
    if(heroTitle) {
       // Simple GSAP Reveal without splitting library for brevity
       gsap.from('#hero h1 .line span', { 
         yPercent: 100, opacity: 0, stagger: 0.08, duration: 1.2, ease: 'expo.out', delay: 0.3 
       });
       gsap.from('.hero-sub, .scroll-indicator', { y: 30, opacity: 0, duration: 1, delay: 0.8, ease: 'power3.out' });
    }

    // Section Reveals (Fade Up)
    gsap.utils.toArray('.scroll-section:not(#hero) .content').forEach(section => {
      gsap.to(section, {
        opacity: 1, y: 0, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 80%', toggleClass: { targets: section, className: 'visible' } }
      });
    });

    // Stat Counters
    gsap.utils.toArray('.stat strong').forEach(stat => {
      const target = parseFloat(stat.textContent);
      ScrollTrigger.create({
        trigger: stat, start: 'top 90%', once: true,
        onEnter: () => gsap.to({ val: 0 }, { val: target, duration: 2, ease: 'power2.out', 
          onUpdate: function() { stat.textContent = Math.round(this.targets()[0].val) + (stat.textContent.includes('Hz') || stat.textContent.includes('ms') ? '' : ''); }
        })
      });
    });

    // Project Card Tilt (Parallax)
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, { rotationY: x * 15, rotationX: -y * 15, duration: 0.4, ease: 'power2.out', transformPerspective: 1000 });
      });
      card.addEventListener('mouseleave', () => gsap.to(card, { rotationY: 0, rotationX: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' }));
    });
  }
}

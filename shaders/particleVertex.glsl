attribute float aSize;
attribute vec3 aCustomColor;
attribute float aPhase; // For unique movement
uniform float uTime;
uniform float uPixelRatio;
uniform vec3 uMouse; // Normalized -1 to 1
uniform float uMouseInfluence;

varying vec3 vColor;
varying float vAlpha;

void main() {
    vColor = aCustomColor;
    
    // Base Position (Sphere distribution)
    vec3 pos = position;
    
    // Animation: Floating / Breathing
    float t = uTime * 0.3 + aPhase;
    pos.x += sin(t + pos.y * 10.0) * 0.1;
    pos.y += cos(t * 0.7 + pos.x * 10.0) * 0.1;
    pos.z += sin(t * 0.5 + pos.z * 10.0) * 0.1;
    
    // Mouse Attraction / Repulsion
    vec3 toMouse = uMouse - pos;
    float dist = length(toMouse);
    float influence = smoothstep(2.0, 0.0, dist) * uMouseInfluence;
    pos += normalize(toMouse) * influence * 0.5;
    
    // Size Pulse
    float sizePulse = sin(uTime * 2.0 + aPhase * 10.0) * 0.3 + 1.0;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * sizePulse * (300.0 / -mvPosition.z) * uPixelRatio;
    gl_Position = projectionMatrix * mvPosition;
    
    // Fade based on depth/distance to camera
    vAlpha = smoothstep(-10.0, -2.0, mvPosition.z);
}

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;
uniform float uTime;
uniform vec3 uCameraPos;
uniform vec3 uColorA; // Pink
uniform vec3 uColorB; // Cyan
uniform vec3 uColorC; // Gold

// Fresnel Effect
float fresnel(vec3 viewDir, vec3 normal, float power) {
    return pow(1.0 - max(dot(viewDir, normal), 0.0), power);
}

// Iridescence (Thin Film Interference approximation)
vec3 iridescence(float ndotv, float thickness) {
    // Simplified spectral shift
    vec2 uv = vec2(ndotv, thickness);
    vec3 color = vec3(0.0);
    // R, G, B wavelengths approx
    color.r = sin(6.28 * (thickness * 1.5 / 650.0 + uv.x * 0.1)) * 0.5 + 0.5;
    color.g = sin(6.28 * (thickness * 1.5 / 550.0 + uv.x * 0.1)) * 0.5 + 0.5;
    color.b = sin(6.28 * (thickness * 1.5 / 450.0 + uv.x * 0.1)) * 0.5 + 0.5;
    return color * (1.0 - ndotv) * 2.0;
}

#pragma glslify: snoise = require(glsl-noise/simplex/3d)

void main() {
    vec3 viewDir = normalize(uCameraPos - vWorldPos);
    float f = fresnel(viewDir, vNormal, 2.5);
    float f2 = fresnel(viewDir, vNormal, 5.0);
    
    // Base Color Gradient (Pink -> Cyan)
    vec3 base = mix(uColorA, uColorB, vUv.y + sin(uTime * 0.5 + vWorldPos.x * 2.0) * 0.1);
    
    // Noise Detail
    float n = snoise(vWorldPos * 1.5 + uTime * 0.3) * 0.5 + 0.5;
    base = mix(base, uColorC, n * 0.3 * f); // Gold highlights on edges
    
    // Iridescence Layer
    float thickness = vUv.x * 500.0 + sin(vWorldPos.y * 10.0 + uTime) * 100.0;
    vec3 irid = iridescence(max(dot(viewDir, vNormal), 0.0), thickness);
    
    // Emission (Glow)
    vec3 emission = (uColorA * 0.5 + uColorC * 0.5) * f2 * 0.8;
    
    // Final Composition
    vec3 finalColor = base * (0.3 + f * 0.7) + irid * 0.6 + emission;
    
    // Vignette-ish fade at edges of sphere
    finalColor *= smoothstep(0.0, 0.5, f);
    
    // Gamma Correction (Output Pass handles tonemapping usually, but good practice)
    gl_FragColor = vec4(pow(finalColor, vec3(1.0/2.2)), 1.0);
}

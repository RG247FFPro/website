varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;
uniform float uTime;
uniform float uMorphFactor; // 0.0 to 1.0 (Sphere -> Torus Knot -> Blob)
uniform float uNoiseScale;
uniform float uDistortion;

#pragma glslify: snoise = require(glsl-noise/simplex/3d)
#pragma glslify: snoise4 = require(glsl-noise/simplex/4d)

// Helper: Torus Knot Parametric
vec3 torusKnot(vec3 p, float t) {
    float r = 0.5;
    float R = 1.0;
    float pNum = 2.0; float qNum = 3.0;
    float u = p.x * 6.2831; // theta
    float v = p.y * 6.2831; // phi
    // Simplified logic for vertex displacement
    return vec3(0); // We do morphing in main via mix
}

void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    
    // Base Sphere Position
    vec3 pos = position.normalize() * 1.5; 
    
    // Morph Target 1: Torus Knot (Approximation on Sphere UV)
    float u = atan(position.z, position.x);
    float v = asin(position.y / length(position));
    float r1 = 1.0, r2 = 0.4;
    vec3 tkPos = vec3(
        (r1 + r2 * cos(3.0 * v)) * cos(2.0 * u),
        (r1 + r2 * cos(3.0 * v)) * sin(2.0 * u),
        r2 * sin(3.0 * v)
    ) * 1.2;

    // Morph Target 2: Noise Blob
    float n = snoise4(vec4(position * 0.8, uTime * 0.15)) * 0.4;
    vec3 blobPos = position.normalize() * (1.5 + n);

    // Smooth Morphing
    vec3 morphed = mix(pos, tkPos, smoothstep(0.0, 0.5, uMorphFactor));
    morphed = mix(morphed, blobPos, smoothstep(0.5, 1.0, uMorphFactor));

    // Additional Vertex Noise Distortion (Breathing)
    float distort = snoise(morphed * uNoiseScale + uTime * 0.2) * uDistortion;
    morphed += normal * distort;

    vWorldPos = (modelMatrix * vec4(morphed, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);
}

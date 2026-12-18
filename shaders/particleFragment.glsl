varying vec3 vColor;
varying float vAlpha;

void main() {
    // Circular Point Shape
    float dist = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.1, dist) * vAlpha;
    
    // Additive Blending Look (Handled by material blending, but color prep here)
    vec3 color = vColor * (1.0 + (1.0 - alpha) * 0.5); // Brighter center
    
    gl_FragColor = vec4(color, alpha);
}

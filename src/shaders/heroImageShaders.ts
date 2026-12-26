// Runtime shader definitions for the approved WebGL hero image plane.

export const heroImageVert = /* glsl */ `
varying vec2 vUv;
varying vec2 vScreenUv;

void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vScreenUv = (gl_Position.xy / gl_Position.w) * 0.5 + 0.5;
}
`;

export const heroImageFrag = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec2 vScreenUv;

uniform float uTime;
uniform float uProgress;
uniform vec2 uMouse;
uniform sampler2D uTexture1;
uniform sampler2D uTexture2;
uniform float uTransition;
uniform float uDistortion;
uniform float uGlitch;
uniform float uRGBShift;
uniform float uSmear;
uniform float uBaseFlow;
uniform vec2 uResolution;
uniform vec2 uImageResolution;

// Cover UV calculation to prevent stretching across any viewport aspect ratio
vec2 getCoverUv(vec2 uv, vec2 planeRes, vec2 texRes) {
  float planeAspect = planeRes.x / max(planeRes.y, 1.0);
  float texAspect = texRes.x / max(texRes.y, 1.0);
  vec2 scale = vec2(1.0);
  if (planeAspect > texAspect) {
    scale = vec2(1.0, texAspect / planeAspect);
  } else {
    scale = vec2(planeAspect / texAspect, 1.0);
  }
  return (uv - 0.5) * scale + 0.5;
}

// Pseudo-random noise functions for organic displacement mask
float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float smoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Restrained organic flow displacement
vec2 getOrganicFlow(vec2 p, float time) {
  float x = sin(p.y * 3.2 + time * 0.4) * cos(p.x * 2.2 + time * 0.3);
  float y = cos(p.x * 2.8 - time * 0.35) * sin(p.y * 2.4 + time * 0.28);
  return vec2(x, y);
}

// Optical chromatic separation (RGB shift)
vec4 sampleWithChromaticDispersion(sampler2D tex, vec2 uv, vec2 shift) {
  vec2 smear = vec2(uSmear, 0.0);
  float r = mix(
    texture2D(tex, uv + shift).r,
    texture2D(tex, uv + shift + smear).r,
    0.42
  );
  float g = mix(
    texture2D(tex, uv).g,
    texture2D(tex, uv + smear * 0.35).g,
    0.24
  );
  float b = mix(
    texture2D(tex, uv - shift).b,
    texture2D(tex, uv - shift - smear).b,
    0.42
  );
  float a = texture2D(tex, uv).a;
  return vec4(r, g, b, a);
}

void main() {
  // 1. Calculate aspect-ratio-corrected cover UV
  vec2 coverUv = getCoverUv(vUv, uResolution, uImageResolution);

  // 2. Idle subtle zoom / breathing & scroll expansion
  float breathing = 1.0 + sin(uTime * 0.45) * 0.007 + uProgress * 0.025;
  vec2 uv = (coverUv - 0.5) / breathing + 0.5;

  // 3. Tiny cursor parallax (luxuriously weighted, max 1.2% offset)
  vec2 mouseParallax = (uMouse - 0.5) * 0.012;
  uv += mouseParallax;

  // 4. Glitch: Horizontal slice displacement & momentary frame tearing
  if (uGlitch > 0.003) {
    float sliceId = floor(uv.y * 32.0);
    float sliceRand = fract(sin(sliceId * 92.13 + floor(uTime * 14.0) * 23.41) * 43758.54);
    
    // Only sparse, controlled horizontal slices
    if (sliceRand > 0.80) {
      float sliceOffset = (sliceRand - 0.90) * 2.0 * uGlitch * 0.038;
      uv.x += sliceOffset;
    }

    // Momentary subtle frame tearing band
    float tearLine = fract(uTime * 1.9);
    float tearDist = abs(uv.y - tearLine);
    if (tearDist < 0.018) {
      uv.x += sin(uv.y * 140.0 + uTime * 40.0) * uGlitch * 0.012;
    }
  }

  // 5. Restrained organic flow displacement
  vec2 flow = getOrganicFlow(uv, uTime);
  vec2 idleDistortedUv = uv + flow * (uBaseFlow + uDistortion * 0.035);

  // 6. Transition reveal mask & directional UV warping
  float prog = clamp(uTransition, 0.0, 1.0);
  
  // Dual-octave noise for rich liquid / cellular displacement mask
  float n1 = smoothNoise(idleDistortedUv * 3.6 + vec2(uTime * 0.08, uTime * 0.04));
  float n2 = smoothNoise(idleDistortedUv * 7.2 - vec2(uTime * 0.06, uTime * 0.05));
  float noiseVal = n1 * 0.65 + n2 * 0.35;

  // Diagonal directional sweep with organic noise edge
  float sweep = idleDistortedUv.x * 0.65 + idleDistortedUv.y * 0.35;
  float maskThreshold = prog * 1.5 - 0.25;
  float maskVal = sweep + (noiseVal - 0.5) * 0.42;
  float reveal = smoothstep(maskThreshold - 0.12, maskThreshold + 0.12, maskVal);

  // Directional UV warping during transition
  float warpStrength = uDistortion * 0.8;
  vec2 uv1 = idleDistortedUv + vec2((1.0 - prog) * (noiseVal - 0.5) * 0.045 * warpStrength, 0.0);
  vec2 uv2 = idleDistortedUv - vec2(prog * (noiseVal - 0.5) * 0.035 * warpStrength, 0.0);

  // 7. Chromatic dispersion (RGB Shift) vector
  vec2 rgbShift = vec2(uRGBShift + uGlitch * 0.008, 0.0);

  // Sample outgoing and incoming textures
  vec4 color1 = sampleWithChromaticDispersion(uTexture1, uv1, rgbShift);
  vec4 color2 = sampleWithChromaticDispersion(uTexture2, uv2, rgbShift);

  // Blend based on displacement mask
  vec4 finalColor = mix(color2, color1, reveal);

  // Subtle refractive edge sheen along the transition boundary
  float edgeDist = abs(maskVal - maskThreshold);
  float edgeGlow = (1.0 - smoothstep(0.0, 0.09, edgeDist)) * sin(prog * 3.14159) * 0.08;
  finalColor.rgb += vec3(0.05, 0.04, 0.03) * edgeGlow;

  // 8. Controlled tiny digital noise burst during glitch peak
  if (uGlitch > 0.015) {
    float digitalBurst = fract(sin(dot(floor(uv * 140.0), vec2(12.9898, 78.233)) + uTime * 60.0) * 43758.5453);
    finalColor.rgb += (digitalBurst - 0.5) * uGlitch * 0.035;
  }

  // 9. Ultra-fine 35mm photographic grain (restrained luxury texture)
  float filmGrain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime * 45.0) * 43758.5453) - 0.5) * 0.016;
  finalColor.rgb += filmGrain;

  // 10. Subtle warm editorial gallery vignette
  vec2 vigCoord = (vUv - 0.5) * vec2(1.0, uResolution.y / max(uResolution.x, 1.0));
  float vig = smoothstep(1.25, 0.38, length(vigCoord));
  finalColor.rgb = mix(finalColor.rgb * 0.94, finalColor.rgb, vig);

  gl_FragColor = vec4(finalColor.rgb, 1.0);
}
`;

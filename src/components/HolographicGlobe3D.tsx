import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  CONTINENT_POLYGONS,
  GLOBE_ARC_PAIRS,
  GLOBE_HUB_NODES,
  isPointOnLand,
} from '../data/worldContinentsData';

interface HolographicGlobe3DProps {
  accentPrimary?: string;
  accentSecondary?: string;
  glowIntensity?: number;
  className?: string;
}

const GLOBE_RADIUS = 1.0;
const FULL_ROTATION_SECONDS = 52; // 45-60s per full revolution
const AUTO_ROTATION_SPEED = (Math.PI * 2) / FULL_ROTATION_SECONDS;

// Exact brand palette requested for the holographic globe
const PALETTE = {
  deepNavy: 0x031126,
  sapphire: 0x071d3b,
  cyan: 0x00d9ff,
  techBlue: 0x3478f6,
  lightIce: 0xb8f3ff,
  gold: 0xe9bd68,
  goldHighlight: 0xffe3a1,
};

function latLonToVec3(latDeg: number, lonDeg: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  const cosLat = Math.cos(lat);
  out.set(
    radius * cosLat * Math.sin(lon),
    radius * Math.sin(lat),
    radius * cosLat * Math.cos(lon)
  );
  return out;
}

function detectWebGlCapabilities(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: false };

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function StaticGlobeFallback({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      aria-label="Голографический глобус Земли"
    >
      <svg viewBox="0 0 360 360" fill="none" className="w-full h-full">
        <defs>
          <radialGradient id="fallbackGlobeCore" cx="42%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#0D3B72" stopOpacity="0.62" />
            <stop offset="65%" stopColor="#071D3B" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.28" />
          </radialGradient>
          <radialGradient id="fallbackGlobeHalo" cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor="#00D9FF" stopOpacity="0.22" />
            <stop offset="78%" stopColor="#E9BD68" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#031126" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fallbackReflection" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#E9BD68" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#031126" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="170" r="146" fill="url(#fallbackGlobeHalo)" />
        <ellipse cx="180" cy="316" rx="92" ry="18" fill="url(#fallbackReflection)" />
        <circle cx="180" cy="170" r="112" fill="url(#fallbackGlobeCore)" stroke="#00D9FF" strokeOpacity="0.72" strokeWidth="1.4" />
        <ellipse cx="180" cy="170" rx="44" ry="112" stroke="#3478F6" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 4" />
        <ellipse cx="180" cy="170" rx="82" ry="112" stroke="#00D9FF" strokeOpacity="0.36" strokeWidth="1" strokeDasharray="3 4" />
        <ellipse cx="180" cy="170" rx="112" ry="34" stroke="#00D9FF" strokeOpacity="0.52" strokeWidth="1" />
        <ellipse cx="180" cy="128" rx="98" ry="24" stroke="#3478F6" strokeOpacity="0.35" strokeWidth="0.9" />
        <ellipse cx="180" cy="212" rx="98" ry="24" stroke="#E9BD68" strokeOpacity="0.38" strokeWidth="0.9" />
        <path
          d="M126 122 C142 104 176 96 208 108 C226 116 238 134 226 154 C214 170 190 174 174 166 C158 158 142 152 126 122 Z"
          stroke="#FFE3A1"
          strokeWidth="1.5"
          fill="#00D9FF"
          fillOpacity="0.14"
        />
        <path
          d="M142 174 C160 172 178 184 176 210 C174 232 160 246 146 236 C136 222 132 192 142 174 Z"
          stroke="#00D9FF"
          strokeWidth="1.4"
          fill="#3478F6"
          fillOpacity="0.16"
        />
        <circle cx="192" cy="134" r="4" fill="#FFE3A1" />
        <circle cx="152" cy="136" r="3" fill="#B8F3FF" />
        <circle cx="222" cy="152" r="3" fill="#00D9FF" />
        <path d="M152 136 Q172 106 192 134 T222 152" stroke="#FFE3A1" strokeOpacity="0.72" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export function HolographicGlobe3D({
  accentPrimary = '#00D9FF',
  accentSecondary = '#E9BD68',
  glowIntensity = 100,
  className = '',
}: HolographicGlobe3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const propsRef = useRef({ accentPrimary, accentSecondary, glowIntensity });
  propsRef.current = { accentPrimary, accentSecondary, glowIntensity };

  useEffect(() => {
    const container = containerRef.current;
    const mount = canvasMountRef.current;
    if (!container || !mount) return;

    const { supported, isSoftwareGl } = detectWebGlCapabilities();
    if (!supported) {
      setWebglUnsupported(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isLiteDevice =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 ||
        (typeof navigator !== 'undefined' &&
          typeof navigator.hardwareConcurrency === 'number' &&
          navigator.hardwareConcurrency <= 4));

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0x000000, 0);
    const maxDpr = isSoftwareGl ? 1 : isLiteDevice ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

    const domEl = renderer.domElement;
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    domEl.style.display = 'block';
    domEl.style.background = 'transparent';
    mount.appendChild(domEl);

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 220);
    const height = Math.max(container.clientHeight, 220);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.12, 4.42);
    camera.lookAt(0, -0.05, 0);
    renderer.setSize(width, height, false);

    // Track disposable resources for leak-free cleanup
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Scene Hierarchy:
    // parallaxRoot (responds smoothly to cursor parallax)
    //   ├── reflectionDisc (soft radial holographic reflection underneath)
    //   ├── orbitalGroup (delicate tilted hologram rings & floating particles)
    //   └── earthTiltGroup (axial tilt + user drag X/Y + continuous Y spin)
    const parallaxRoot = new THREE.Group();
    parallaxRoot.position.y = 0.04;
    scene.add(parallaxRoot);

    const earthTiltGroup = new THREE.Group();
    earthTiltGroup.rotation.z = THREE.MathUtils.degToRad(-12);
    parallaxRoot.add(earthTiltGroup);

    const earthSpinGroup = new THREE.Group();
    // Orient Eurasia / Kazakhstan (~64°E) facing the viewer on initial load
    earthSpinGroup.rotation.y = THREE.MathUtils.degToRad(-64);
    earthSpinGroup.rotation.x = THREE.MathUtils.degToRad(16);
    earthTiltGroup.add(earthSpinGroup);

    // ------------------------------------------------------------------
    // 1. Translucent 3D Holographic Sphere Core (Fresnel + subtle scanline)
    // ------------------------------------------------------------------
    const coreGeo = trackGeo(new THREE.SphereGeometry(GLOBE_RADIUS * 0.985, 56, 42));
    const coreMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeepColor: { value: new THREE.Color(PALETTE.deepNavy) },
          uSapphireColor: { value: new THREE.Color(PALETTE.sapphire) },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uBlueColor: { value: new THREE.Color(PALETTE.techBlue) },
          uGoldColor: { value: new THREE.Color(PALETTE.gold) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          varying vec3 vLocalPos;
          void main() {
            vLocalPos = position;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uDeepColor;
          uniform vec3 uSapphireColor;
          uniform vec3 uCyanColor;
          uniform vec3 uBlueColor;
          uniform vec3 uGoldColor;
          uniform float uGlow;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          varying vec3 vLocalPos;

          void main() {
            float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
            float fresnel = pow(1.0 - ndotv, 2.5);
            float rimSharp = pow(1.0 - ndotv, 5.0);

            // Soft animated cyan <-> gold shimmer along the rim
            float shimmer = 0.5 + 0.5 * sin(vLocalPos.y * 3.5 + vLocalPos.x * 2.5 - uTime * 0.65);
            vec3 rimTint = mix(uCyanColor, uGoldColor, shimmer * 0.36);

            // Delicate holographic latitude scanlines
            float scan = 0.92 + 0.08 * sin(vLocalPos.y * 54.0 - uTime * 1.4);

            vec3 base = mix(uDeepColor, uSapphireColor, 0.55 + 0.45 * ndotv);
            vec3 col = base * 0.85 + uBlueColor * fresnel * 0.55 + rimTint * (fresnel * 0.95 + rimSharp * 0.85) * uGlow;
            col *= scan;

            float alpha = clamp(0.28 + fresnel * 0.52 + rimSharp * 0.2, 0.0, 0.88);
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
      })
    );
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.renderOrder = 1;
    earthSpinGroup.add(coreMesh);

    // ------------------------------------------------------------------
    // 2. Volumetric Outer Atmospheric Halo (BackSide, smooth 0-alpha edge)
    // ------------------------------------------------------------------
    const haloGeo = trackGeo(new THREE.SphereGeometry(GLOBE_RADIUS * 1.16, 48, 36));
    const haloMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uGoldColor: { value: new THREE.Color(PALETTE.gold) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          varying vec3 vLocalPos;
          void main() {
            vLocalPos = position;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uCyanColor;
          uniform vec3 uGoldColor;
          uniform float uGlow;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          varying vec3 vLocalPos;

          void main() {
            // BackSide normal faces inward; smooth atmospheric falloff to zero at outer rim
            float intensity = clamp(dot(normalize(-vNormal), normalize(vViewDir)), 0.0, 1.0);
            float aura = pow(intensity, 3.2) * smoothstep(0.0, 0.42, intensity);
            float goldWave = 0.5 + 0.5 * sin(vLocalPos.x * 2.2 - vLocalPos.y * 2.4 + uTime * 0.48);
            vec3 col = mix(uCyanColor, uGoldColor, goldWave * 0.34);
            gl_FragColor = vec4(col * (0.95 * uGlow), aura * 0.46 * uGlow);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      })
    );
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.renderOrder = 0;
    parallaxRoot.add(haloMesh);

    // ------------------------------------------------------------------
    // 3. Fine Spatial Coordinate Grid (Parallels + Meridians)
    // ------------------------------------------------------------------
    const gridPositions: number[] = [];
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const gridRadius = GLOBE_RADIUS * 1.001;

    // Latitude parallels every 15 degrees
    for (let lat = -75; lat <= 75; lat += 15) {
      const segs = 72;
      for (let i = 0; i < segs; i += 1) {
        const lon1 = -180 + (i / segs) * 360;
        const lon2 = -180 + ((i + 1) / segs) * 360;
        latLonToVec3(lat, lon1, gridRadius, tmpA);
        latLonToVec3(lat, lon2, gridRadius, tmpB);
        gridPositions.push(tmpA.x, tmpA.y, tmpA.z, tmpB.x, tmpB.y, tmpB.z);
      }
    }
    // Longitude meridians every 20 degrees
    for (let lon = -180; lon < 180; lon += 20) {
      const segs = 48;
      for (let i = 0; i < segs; i += 1) {
        const lat1 = -84 + (i / segs) * 168;
        const lat2 = -84 + ((i + 1) / segs) * 168;
        latLonToVec3(lat1, lon, gridRadius, tmpA);
        latLonToVec3(lat2, lon, gridRadius, tmpB);
        gridPositions.push(tmpA.x, tmpA.y, tmpA.z, tmpB.x, tmpB.y, tmpB.z);
      }
    }

    const gridGeo = trackGeo(new THREE.BufferGeometry());
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPositions, 3));
    const gridMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.techBlue,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const gridLines = new THREE.LineSegments(gridGeo, gridMat);
    gridLines.renderOrder = 2;
    earthSpinGroup.add(gridLines);

    // ------------------------------------------------------------------
    // 4. Digital Surface Dot Matrix (Thousands of Pulsing Land Dots)
    // ------------------------------------------------------------------
    const totalSamples = isLiteDevice ? 4800 : 10500;
    const dotPositions: number[] = [];
    const dotPhases: number[] = [];
    const dotSizes: number[] = [];
    const dotGoldMix: number[] = [];
    const dotIsLand: number[] = [];

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const dotRadius = GLOBE_RADIUS * 1.005;

    for (let i = 0; i < totalSamples; i += 1) {
      const y = 1 - (i / (totalSamples - 1)) * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * rSlice;
      const z = Math.sin(theta) * rSlice;

      const latDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(y, -1, 1)));
      const lonDeg = THREE.MathUtils.radToDeg(Math.atan2(x, z));

      const onLand = isPointOnLand(lonDeg, latDeg);
      // Keep 100% of land dots + ~7% faint ocean matrix dots for crisp holographic depth
      if (!onLand && i % 14 !== 0) continue;

      dotPositions.push(x * dotRadius, y * dotRadius, z * dotRadius);
      dotPhases.push((i * 0.6180339) % (Math.PI * 2));
      dotSizes.push(onLand ? 1.0 + ((i * 13) % 10) * 0.08 : 0.48);

      // Subtle warm golden accents clustered across key continental regions (Central Asia, Europe, East Asia, Americas)
      const goldBand =
        onLand &&
        (Math.sin(lonDeg * 0.09 + latDeg * 0.07) > 0.56 ||
          (lonDeg > 48 && lonDeg < 90 && latDeg > 38 && latDeg < 58));
      dotGoldMix.push(goldBand ? 0.85 : onLand ? ((i % 9 === 0) ? 0.42 : 0.0) : 0.0);
      dotIsLand.push(onLand ? 1.0 : 0.0);
    }

    const dotGeo = trackGeo(new THREE.BufferGeometry());
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(dotPositions, 3));
    dotGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(dotPhases, 1));
    dotGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(dotSizes, 1));
    dotGeo.setAttribute('aGoldMix', new THREE.Float32BufferAttribute(dotGoldMix, 1));
    dotGeo.setAttribute('aIsLand', new THREE.Float32BufferAttribute(dotIsLand, 1));

    const dotMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uIceColor: { value: new THREE.Color(PALETTE.lightIce) },
          uGoldColor: { value: new THREE.Color(PALETTE.gold) },
          uGoldHiColor: { value: new THREE.Color(PALETTE.goldHighlight) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          attribute float aPhase;
          attribute float aSize;
          attribute float aGoldMix;
          attribute float aIsLand;
          uniform float uTime;
          uniform float uPixelRatio;
          varying float vPulse;
          varying float vGold;
          varying float vIsLand;
          varying float vFacing;

          void main() {
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vec3 viewNormal = normalize(normalMatrix * normalize(position));
            vec3 viewDir = normalize(-mvPos.xyz);
            vFacing = dot(viewNormal, viewDir);

            float pulse = 0.72 + 0.28 * sin(uTime * 1.9 + aPhase);
            vPulse = pulse;
            vGold = aGoldMix;
            vIsLand = aIsLand;

            float basePx = aIsLand > 0.5 ? 6.4 : 3.2;
            gl_PointSize = basePx * aSize * (0.85 + 0.25 * pulse) * uPixelRatio * (3.6 / max(-mvPos.z, 1.2));
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uCyanColor;
          uniform vec3 uIceColor;
          uniform vec3 uGoldColor;
          uniform vec3 uGoldHiColor;
          uniform float uGlow;
          varying float vPulse;
          varying float vGold;
          varying float vIsLand;
          varying float vFacing;

          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;

            float core = smoothstep(0.5, 0.08, d);
            float hotCenter = smoothstep(0.26, 0.0, d);

            // Front hemisphere crisp, far hemisphere softly attenuated so hologram reads as translucent 3D volume
            float depthVis = mix(0.22, 1.0, smoothstep(-0.35, 0.35, vFacing));

            float shimmer = 0.5 + 0.5 * sin(uTime * 0.7 + vGold * 6.0);
            vec3 cyanShade = mix(uCyanColor, uIceColor, hotCenter * 0.75 + vPulse * 0.2);
            vec3 goldShade = mix(uGoldColor, uGoldHiColor, hotCenter * 0.8 + shimmer * 0.2);
            vec3 col = mix(cyanShade, goldShade, clamp(vGold * (0.75 + 0.25 * shimmer), 0.0, 1.0));

            float alpha = core * depthVis * (vIsLand > 0.5 ? (0.72 + 0.26 * vPulse) : 0.26) * uGlow;
            gl_FragColor = vec4(col * (1.05 * uGlow), clamp(alpha, 0.0, 1.0));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const continentDots = new THREE.Points(dotGeo, dotMat);
    continentDots.renderOrder = 3;
    earthSpinGroup.add(continentDots);

    // ------------------------------------------------------------------
    // 5. Glowing Continent Coastlines with Traveling Light Pulses
    // ------------------------------------------------------------------
    const coastPositions: number[] = [];
    const coastArcDist: number[] = [];
    const coastGoldBias: number[] = [];
    const coastRadius = GLOBE_RADIUS * 1.0085;
    let runningArc = 0;

    CONTINENT_POLYGONS.forEach((ring, polyIdx) => {
      for (let i = 0; i < ring.length - 1; i += 1) {
        const [lon1, lat1] = ring[i];
        const [lon2, lat2] = ring[i + 1];
        // Subdivide longer coastline spans so lines hug the curved sphere accurately
        const span = Math.hypot(lon2 - lon1, lat2 - lat1);
        const steps = Math.max(1, Math.min(8, Math.ceil(span / 4.5)));
        for (let s = 0; s < steps; s += 1) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          latLonToVec3(lat1 + (lat2 - lat1) * t0, lon1 + (lon2 - lon1) * t0, coastRadius, tmpA);
          latLonToVec3(lat1 + (lat2 - lat1) * t1, lon1 + (lon2 - lon1) * t1, coastRadius, tmpB);
          const segLen = tmpA.distanceTo(tmpB);
          coastPositions.push(tmpA.x, tmpA.y, tmpA.z, tmpB.x, tmpB.y, tmpB.z);
          coastArcDist.push(runningArc, runningArc + segLen);
          const goldBias = polyIdx % 2 === 0 ? 0.55 : 0.25;
          coastGoldBias.push(goldBias, goldBias);
          runningArc += segLen;
        }
      }
      runningArc += 0.6;
    });

    const coastGeo = trackGeo(new THREE.BufferGeometry());
    coastGeo.setAttribute('position', new THREE.Float32BufferAttribute(coastPositions, 3));
    coastGeo.setAttribute('aArc', new THREE.Float32BufferAttribute(coastArcDist, 1));
    coastGeo.setAttribute('aGoldBias', new THREE.Float32BufferAttribute(coastGoldBias, 1));

    const coastMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uIceColor: { value: new THREE.Color(PALETTE.lightIce) },
          uGoldColor: { value: new THREE.Color(PALETTE.gold) },
          uGoldHiColor: { value: new THREE.Color(PALETTE.goldHighlight) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          attribute float aArc;
          attribute float aGoldBias;
          varying float vArc;
          varying float vGoldBias;
          varying float vFacing;

          void main() {
            vArc = aArc;
            vGoldBias = aGoldBias;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vec3 viewNormal = normalize(normalMatrix * normalize(position));
            vec3 viewDir = normalize(-mvPos.xyz);
            vFacing = dot(viewNormal, viewDir);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uCyanColor;
          uniform vec3 uIceColor;
          uniform vec3 uGoldColor;
          uniform vec3 uGoldHiColor;
          uniform float uGlow;
          varying float vArc;
          varying float vGoldBias;
          varying float vFacing;

          void main() {
            // Periodic luminous energy pulses traveling along continent contours
            float wave1 = pow(0.5 + 0.5 * sin(vArc * 2.4 - uTime * 2.1), 10.0);
            float wave2 = pow(0.5 + 0.5 * sin(vArc * 1.15 + uTime * 1.25), 14.0);
            float pulse = clamp(wave1 * 0.9 + wave2 * 0.75, 0.0, 1.0);

            float shimmer = 0.5 + 0.5 * sin(vArc * 0.55 - uTime * 0.5);
            vec3 baseCol = mix(uCyanColor, uGoldColor, clamp(vGoldBias * shimmer * 0.85, 0.0, 0.85));
            vec3 pulseCol = mix(uIceColor, uGoldHiColor, step(0.45, shimmer));
            vec3 col = mix(baseCol, pulseCol, pulse * 0.88);

            float depthVis = mix(0.18, 1.0, smoothstep(-0.3, 0.35, vFacing));
            float alpha = depthVis * (0.48 + pulse * 0.52) * uGlow;
            gl_FragColor = vec4(col * (1.1 + pulse * 0.5) * uGlow, clamp(alpha, 0.0, 1.0));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const coastLines = new THREE.LineSegments(coastGeo, coastMat);
    coastLines.renderOrder = 4;
    earthSpinGroup.add(coastLines);

    // ------------------------------------------------------------------
    // 6. Luminous Surface Hub Nodes (Beacons + Halo Rings)
    // ------------------------------------------------------------------
    const hubPositions = new Map<string, THREE.Vector3>();
    const nodePosArr: number[] = [];
    const nodePhaseArr: number[] = [];
    const nodeGoldArr: number[] = [];
    const nodeScaleArr: number[] = [];
    const hubRadius = GLOBE_RADIUS * 1.013;

    const beaconRings: Array<{ mesh: THREE.Mesh; phase: number; baseScale: number }> = [];
    const ringGeo = trackGeo(new THREE.RingGeometry(0.014, 0.022, 24));
    const upVec = new THREE.Vector3(0, 0, 1);

    GLOBE_HUB_NODES.forEach((hub, idx) => {
      const pos = latLonToVec3(hub.lat, hub.lon, hubRadius, new THREE.Vector3());
      hubPositions.set(hub.id, pos);
      nodePosArr.push(pos.x, pos.y, pos.z);
      nodePhaseArr.push(idx * 0.55);
      nodeGoldArr.push(hub.gold ? 1.0 : 0.0);
      nodeScaleArr.push(hub.hero ? 1.65 : hub.gold ? 1.2 : 1.0);

      // Subtle expanding surface ring on hero & key gold hubs
      if (hub.hero || (hub.gold && idx % 2 === 1)) {
        const ringMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: hub.hero ? PALETTE.goldHighlight : hub.gold ? PALETTE.gold : PALETTE.cyan,
            transparent: true,
            opacity: hub.hero ? 0.85 : 0.55,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.copy(pos).multiplyScalar(1.003);
        const normal = pos.clone().normalize();
        ringMesh.quaternion.setFromUnitVectors(upVec, normal);
        ringMesh.renderOrder = 6;
        earthSpinGroup.add(ringMesh);
        beaconRings.push({ mesh: ringMesh, phase: idx * 0.9, baseScale: hub.hero ? 1.5 : 1.0 });
      }
    });

    const nodeGeo = trackGeo(new THREE.BufferGeometry());
    nodeGeo.setAttribute('position', new THREE.Float32BufferAttribute(nodePosArr, 3));
    nodeGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(nodePhaseArr, 1));
    nodeGeo.setAttribute('aGold', new THREE.Float32BufferAttribute(nodeGoldArr, 1));
    nodeGeo.setAttribute('aScale', new THREE.Float32BufferAttribute(nodeScaleArr, 1));

    const nodeMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uGoldHiColor: { value: new THREE.Color(PALETTE.goldHighlight) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          attribute float aPhase;
          attribute float aGold;
          attribute float aScale;
          uniform float uTime;
          uniform float uPixelRatio;
          varying float vGold;
          varying float vPulse;
          varying float vFacing;

          void main() {
            vGold = aGold;
            vPulse = 0.72 + 0.28 * sin(uTime * 2.6 + aPhase);
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vec3 viewNormal = normalize(normalMatrix * normalize(position));
            vec3 viewDir = normalize(-mvPos.xyz);
            vFacing = dot(viewNormal, viewDir);

            gl_PointSize = 18.0 * aScale * (0.88 + 0.22 * vPulse) * uPixelRatio * (3.6 / max(-mvPos.z, 1.2));
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uCyanColor;
          uniform vec3 uGoldHiColor;
          uniform float uGlow;
          varying float vGold;
          varying float vPulse;
          varying float vFacing;

          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;

            float halo = pow(smoothstep(0.5, 0.0, d), 2.1);
            float core = smoothstep(0.18, 0.0, d);
            float depthVis = mix(0.2, 1.0, smoothstep(-0.25, 0.25, vFacing));

            vec3 tint = mix(uCyanColor, uGoldHiColor, vGold);
            vec3 col = mix(tint, vec3(1.0), core * 0.85);
            float alpha = (halo * 0.65 + core * 0.9) * depthVis * vPulse * uGlow;
            gl_FragColor = vec4(col * 1.25 * uGlow, clamp(alpha, 0.0, 1.0));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const hubNodesPoints = new THREE.Points(nodeGeo, nodeMat);
    hubNodesPoints.renderOrder = 6;
    earthSpinGroup.add(hubNodesPoints);

    // ------------------------------------------------------------------
    // 7. Animated Glowing Data-Transfer Arcs Between Hubs
    // ------------------------------------------------------------------
    const arcPositions: number[] = [];
    const arcProgress: number[] = [];
    const arcSpeed: number[] = [];
    const arcOffset: number[] = [];
    const arcGold: number[] = [];

    const midVec = new THREE.Vector3();
    GLOBE_ARC_PAIRS.forEach(([fromId, toId, isGoldArc], pairIdx) => {
      const start = hubPositions.get(fromId);
      const end = hubPositions.get(toId);
      if (!start || !end) return;

      const dist = start.distanceTo(end);
      const lift = GLOBE_RADIUS + Math.min(0.42, 0.14 + dist * 0.24);
      midVec.copy(start).add(end).multiplyScalar(0.5).normalize().multiplyScalar(lift);

      const curve = new THREE.QuadraticBezierCurve3(start, midVec.clone(), end);
      const segments = isLiteDevice ? 26 : 38;
      const pts = curve.getPoints(segments);
      const speed = 0.22 + (pairIdx % 4) * 0.055;
      const offset = (pairIdx * 0.27) % 1.0;

      for (let i = 0; i < pts.length - 1; i += 1) {
        const a = pts[i];
        const b = pts[i + 1];
        const t0 = i / segments;
        const t1 = (i + 1) / segments;
        arcPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        arcProgress.push(t0, t1);
        arcSpeed.push(speed, speed);
        arcOffset.push(offset, offset);
        arcGold.push(isGoldArc ? 1.0 : 0.0, isGoldArc ? 1.0 : 0.0);
      }
    });

    const arcGeo = trackGeo(new THREE.BufferGeometry());
    arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(arcPositions, 3));
    arcGeo.setAttribute('aProgress', new THREE.Float32BufferAttribute(arcProgress, 1));
    arcGeo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(arcSpeed, 1));
    arcGeo.setAttribute('aOffset', new THREE.Float32BufferAttribute(arcOffset, 1));
    arcGeo.setAttribute('aGold', new THREE.Float32BufferAttribute(arcGold, 1));

    const arcMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uIceColor: { value: new THREE.Color(PALETTE.lightIce) },
          uGoldColor: { value: new THREE.Color(PALETTE.gold) },
          uGoldHiColor: { value: new THREE.Color(PALETTE.goldHighlight) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          attribute float aProgress;
          attribute float aSpeed;
          attribute float aOffset;
          attribute float aGold;
          varying float vProgress;
          varying float vSpeed;
          varying float vOffset;
          varying float vGold;

          void main() {
            vProgress = aProgress;
            vSpeed = aSpeed;
            vOffset = aOffset;
            vGold = aGold;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uCyanColor;
          uniform vec3 uIceColor;
          uniform vec3 uGoldColor;
          uniform vec3 uGoldHiColor;
          uniform float uGlow;
          varying float vProgress;
          varying float vSpeed;
          varying float vOffset;
          varying float vGold;

          void main() {
            float head = fract(uTime * vSpeed + vOffset);
            float delta = head - vProgress;
            // Wrap around cleanly for seamless traveling light packet
            if (delta < 0.0) delta += 1.0;

            float packet = exp(-delta * 10.5) * smoothstep(0.0, 0.03, delta);
            float baseTrail = 0.22 * sin(vProgress * 3.14159);

            vec3 baseCol = mix(uCyanColor, uGoldColor, vGold);
            vec3 packetCol = mix(uIceColor, uGoldHiColor, vGold);
            vec3 col = mix(baseCol, packetCol, clamp(packet * 1.4, 0.0, 1.0));

            float alpha = (baseTrail + packet * 0.95) * uGlow;
            gl_FragColor = vec4(col * (1.05 + packet * 0.65) * uGlow, clamp(alpha, 0.0, 0.96));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const dataArcs = new THREE.LineSegments(arcGeo, arcMat);
    dataArcs.renderOrder = 5;
    earthSpinGroup.add(dataArcs);

    // ------------------------------------------------------------------
    // 8. Delicate Tilted Orbital Hologram Rings
    // ------------------------------------------------------------------
    const createOrbitalRing = (radius: number, colorHex: number, opacity: number) => {
      const segs = 128;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i += 1) {
        const angle = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
      }
      const g = trackGeo(new THREE.BufferGeometry().setFromPoints(pts));
      const m = trackMat(
        new THREE.LineBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      return new THREE.Line(g, m);
    };

    const ringCyan = createOrbitalRing(1.22, PALETTE.cyan, 0.24);
    ringCyan.rotation.x = THREE.MathUtils.degToRad(22);
    ringCyan.rotation.z = THREE.MathUtils.degToRad(-14);
    parallaxRoot.add(ringCyan);

    const ringGold = createOrbitalRing(1.29, PALETTE.gold, 0.22);
    ringGold.rotation.x = THREE.MathUtils.degToRad(-18);
    ringGold.rotation.z = THREE.MathUtils.degToRad(24);
    parallaxRoot.add(ringGold);

    // ------------------------------------------------------------------
    // 9. Floating Digital Particles Around the Globe
    // ------------------------------------------------------------------
    const ambientCount = isLiteDevice ? 85 : 190;
    const ambPos = new Float32Array(ambientCount * 3);
    const ambPhase = new Float32Array(ambientCount);
    const ambGold = new Float32Array(ambientCount);
    const ambSize = new Float32Array(ambientCount);

    for (let i = 0; i < ambientCount; i += 1) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 1.15 + Math.random() * 0.36;
      ambPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      ambPos[i * 3 + 1] = r * Math.cos(phi) * 0.9;
      ambPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      ambPhase[i] = Math.random() * Math.PI * 2;
      ambGold[i] = i % 3 === 0 ? 1.0 : 0.0;
      ambSize[i] = 0.65 + Math.random() * 0.95;
    }

    const ambGeo = trackGeo(new THREE.BufferGeometry());
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
    ambGeo.setAttribute('aPhase', new THREE.BufferAttribute(ambPhase, 1));
    ambGeo.setAttribute('aGold', new THREE.BufferAttribute(ambGold, 1));
    ambGeo.setAttribute('aSize', new THREE.BufferAttribute(ambSize, 1));

    const ambMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uIceColor: { value: new THREE.Color(PALETTE.lightIce) },
          uGoldHiColor: { value: new THREE.Color(PALETTE.goldHighlight) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          attribute float aPhase;
          attribute float aGold;
          attribute float aSize;
          uniform float uTime;
          uniform float uPixelRatio;
          varying float vGold;
          varying float vAlpha;

          void main() {
            vGold = aGold;
            vec3 pos = position;
            pos.y += sin(uTime * 0.65 + aPhase) * 0.035;
            vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
            vAlpha = 0.42 + 0.48 * sin(uTime * 1.4 + aPhase * 2.0);
            gl_PointSize = 6.2 * aSize * uPixelRatio * (3.6 / max(-mvPos.z, 1.2));
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uIceColor;
          uniform vec3 uGoldHiColor;
          uniform float uGlow;
          varying float vGold;
          varying float vAlpha;

          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float soft = pow(smoothstep(0.5, 0.0, d), 1.8);
            vec3 col = mix(uIceColor, uGoldHiColor, vGold);
            gl_FragColor = vec4(col * uGlow, soft * vAlpha * 0.78 * uGlow);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const ambientParticles = new THREE.Points(ambGeo, ambMat);
    ambientParticles.renderOrder = 7;
    parallaxRoot.add(ambientParticles);

    // ------------------------------------------------------------------
    // 10. Soft Holographic Reflection Pad Beneath the Globe
    // ------------------------------------------------------------------
    const reflectGeo = trackGeo(new THREE.PlaneGeometry(2.5, 2.5));
    const reflectMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCyanColor: { value: new THREE.Color(PALETTE.cyan) },
          uGoldColor: { value: new THREE.Color(PALETTE.gold) },
          uGlow: { value: 1.0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uCyanColor;
          uniform vec3 uGoldColor;
          uniform float uGlow;
          varying vec2 vUv;

          void main() {
            vec2 centered = (vUv - 0.5) * 2.0;
            float dist = length(centered);
            if (dist > 1.0) discard;

            float radial = pow(1.0 - dist, 2.7);
            float ring = exp(-pow((dist - 0.52) / 0.11, 2.0)) * 0.42;
            float pulse = 0.88 + 0.12 * sin(uTime * 1.1);
            float mixT = 0.5 + 0.5 * sin(uTime * 0.55 + dist * 3.0);

            vec3 col = mix(uCyanColor, uGoldColor, mixT * 0.42);
            float alpha = (radial * 0.36 + ring * 0.24) * pulse * smoothstep(1.0, 0.72, dist) * uGlow;
            gl_FragColor = vec4(col * uGlow, clamp(alpha, 0.0, 0.55));
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    const reflectionDisc = new THREE.Mesh(reflectGeo, reflectMat);
    reflectionDisc.rotation.x = -Math.PI / 2;
    reflectionDisc.position.set(0, -1.25, 0);
    reflectionDisc.renderOrder = 0;
    parallaxRoot.add(reflectionDisc);

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ------------------------------------------------------------------
    // Interaction State: Drag-to-Rotate + Auto-Resume + Cursor Parallax
    // ------------------------------------------------------------------
    const interaction = {
      isDragging: false,
      pointerId: -1,
      lastX: 0,
      lastY: 0,
      velY: 0,
      velX: 0,
      targetTiltX: earthSpinGroup.rotation.x,
      parallaxTargetX: 0,
      parallaxTargetY: 0,
      parallaxX: 0,
      parallaxY: 0,
      lastInteractAt: 0,
    };

    const onPointerDown = (e: PointerEvent) => {
      interaction.isDragging = true;
      interaction.pointerId = e.pointerId;
      interaction.lastX = e.clientX;
      interaction.lastY = e.clientY;
      interaction.velX = 0;
      interaction.velY = 0;
      interaction.lastInteractAt = performance.now();
      try {
        container.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      container.style.cursor = 'grabbing';
    };

    const onPointerMoveLocal = (e: PointerEvent) => {
      if (!interaction.isDragging || e.pointerId !== interaction.pointerId) return;
      const dx = e.clientX - interaction.lastX;
      const dy = e.clientY - interaction.lastY;
      interaction.lastX = e.clientX;
      interaction.lastY = e.clientY;
      interaction.lastInteractAt = performance.now();

      const sens = 0.0068;
      earthSpinGroup.rotation.y += dx * sens;
      interaction.targetTiltX = THREE.MathUtils.clamp(
        interaction.targetTiltX + dy * sens * 0.72,
        -0.58,
        0.62
      );
      earthSpinGroup.rotation.x = interaction.targetTiltX;
      interaction.velY = dx * sens * 18;
      interaction.velX = dy * sens * 10;

      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };

    const onPointerUpLocal = (e: PointerEvent) => {
      if (!interaction.isDragging || e.pointerId !== interaction.pointerId) return;
      interaction.isDragging = false;
      interaction.pointerId = -1;
      interaction.lastInteractAt = performance.now();
      try {
        if (container.hasPointerCapture(e.pointerId)) {
          container.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      container.style.cursor = 'grab';
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || prefersReducedMotion) return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      interaction.parallaxTargetX = nx * 0.14;
      interaction.parallaxTargetY = -ny * 0.1;
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMoveLocal);
    container.addEventListener('pointerup', onPointerUpLocal);
    container.addEventListener('pointercancel', onPointerUpLocal);
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.round(entry.contentRect.width), 160);
        const h = Math.max(Math.round(entry.contentRect.height), 160);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        const pr = Math.min(window.devicePixelRatio || 1, maxDpr);
        renderer.setPixelRatio(pr);
        dotMat.uniforms.uPixelRatio.value = pr;
        nodeMat.uniforms.uPixelRatio.value = pr;
        ambMat.uniforms.uPixelRatio.value = pr;
        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(container);

    // Pause when out of viewport or tab hidden
    let isVisible = true;
    let isDocumentVisible = !document.hidden;
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsedTime = 0;

    // Reusable colors for optional Design Editor synchronization without per-frame allocations
    const customCyan = new THREE.Color(PALETTE.cyan);
    const customGold = new THREE.Color(PALETTE.gold);
    const baseCyan = new THREE.Color(PALETTE.cyan);
    const baseGold = new THREE.Color(PALETTE.gold);

    const applyDynamicProps = () => {
      const { accentPrimary: pHex, glowIntensity: gPct } = propsRef.current;
      const gFactor = THREE.MathUtils.clamp(gPct / 100, 0.35, 1.45);
      // Keep signature holographic cyan & gold palette while subtly honoring user's design editor glow/accent
      if (pHex && pHex.toUpperCase() !== '#00E5FF' && pHex.toUpperCase() !== '#00D9FF') {
        customCyan.set(pHex).lerp(baseCyan, 0.35);
      } else {
        customCyan.copy(baseCyan);
      }
      customGold.copy(baseGold);

      coreMat.uniforms.uCyanColor.value.copy(customCyan);
      haloMat.uniforms.uCyanColor.value.copy(customCyan);
      dotMat.uniforms.uCyanColor.value.copy(customCyan);
      coastMat.uniforms.uCyanColor.value.copy(customCyan);
      nodeMat.uniforms.uCyanColor.value.copy(customCyan);
      arcMat.uniforms.uCyanColor.value.copy(customCyan);
      reflectMat.uniforms.uCyanColor.value.copy(customCyan);

      coreMat.uniforms.uGlow.value = gFactor;
      haloMat.uniforms.uGlow.value = gFactor;
      dotMat.uniforms.uGlow.value = gFactor;
      coastMat.uniforms.uGlow.value = gFactor;
      nodeMat.uniforms.uGlow.value = gFactor;
      arcMat.uniforms.uGlow.value = gFactor;
      ambMat.uniforms.uGlow.value = gFactor;
      reflectMat.uniforms.uGlow.value = gFactor;
    };

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const scheduleNext = () => {
      if (disposed || !isVisible || !isDocumentVisible || prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || !isVisible || !isDocumentVisible) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedTime += dt;

      applyDynamicProps();

      // Update shader time uniforms
      coreMat.uniforms.uTime.value = elapsedTime;
      haloMat.uniforms.uTime.value = elapsedTime;
      dotMat.uniforms.uTime.value = elapsedTime;
      coastMat.uniforms.uTime.value = elapsedTime;
      nodeMat.uniforms.uTime.value = elapsedTime;
      arcMat.uniforms.uTime.value = elapsedTime;
      ambMat.uniforms.uTime.value = elapsedTime;
      reflectMat.uniforms.uTime.value = elapsedTime;

      // Smooth inertial damping & graceful auto-rotation resumption (~52s/rev)
      if (!interaction.isDragging) {
        const sinceInteract = (now - interaction.lastInteractAt) / 1000;
        const resumeBlend = interaction.lastInteractAt === 0
          ? 1
          : THREE.MathUtils.smoothstep(sinceInteract, 0.15, 1.4);

        interaction.velY = THREE.MathUtils.damp(interaction.velY, 0, 4.5, dt);
        interaction.velX = THREE.MathUtils.damp(interaction.velX, 0, 5.2, dt);

        earthSpinGroup.rotation.y += (AUTO_ROTATION_SPEED * resumeBlend + interaction.velY) * dt;
        interaction.targetTiltX = THREE.MathUtils.clamp(
          interaction.targetTiltX + interaction.velX * dt,
          -0.58,
          0.62
        );
        // Gently drift tilt back toward elegant 16° presentation angle after interaction
        if (resumeBlend > 0.25) {
          interaction.targetTiltX = THREE.MathUtils.damp(
            interaction.targetTiltX,
            THREE.MathUtils.degToRad(16),
            0.55 * resumeBlend,
            dt
          );
        }
        earthSpinGroup.rotation.x = THREE.MathUtils.damp(
          earthSpinGroup.rotation.x,
          interaction.targetTiltX,
          7,
          dt
        );
      }

      // Subtle cursor parallax with exponential damping
      interaction.parallaxX = THREE.MathUtils.damp(
        interaction.parallaxX,
        interaction.parallaxTargetX,
        4.2,
        dt
      );
      interaction.parallaxY = THREE.MathUtils.damp(
        interaction.parallaxY,
        interaction.parallaxTargetY,
        4.2,
        dt
      );
      parallaxRoot.rotation.y = interaction.parallaxX;
      parallaxRoot.rotation.x = interaction.parallaxY;

      // Delicate ambient particle drift & orbital ring counter-rotation
      ambientParticles.rotation.y = elapsedTime * 0.045;
      ambientParticles.rotation.x = Math.sin(elapsedTime * 0.12) * 0.08;
      ringCyan.rotation.y = elapsedTime * 0.09;
      ringGold.rotation.y = -elapsedTime * 0.065;

      // Expanding pulse halos on hero & gold surface beacons
      for (let i = 0; i < beaconRings.length; i += 1) {
        const b = beaconRings[i];
        const cycle = (elapsedTime * 0.55 + b.phase) % 1;
        const sc = b.baseScale * (0.7 + cycle * 2.1);
        b.mesh.scale.set(sc, sc, 1);
        (b.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.72;
      }

      renderer.render(scene, camera);
      scheduleNext();
    };

    const startLoop = () => {
      if (disposed || prefersReducedMotion) return;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      lastTime = performance.now();
      tick();
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        if (nextVisible === isVisible) return;
        isVisible = nextVisible;
        if (isVisible && isDocumentVisible) {
          startLoop();
        } else {
          window.cancelAnimationFrame(frameId);
          window.clearTimeout(frameId);
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
      if (isDocumentVisible && isVisible) {
        startLoop();
      } else {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Initial render
    applyDynamicProps();
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      startLoop();
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMoveLocal);
      container.removeEventListener('pointerup', onPointerUpLocal);
      container.removeEventListener('pointercancel', onPointerUpLocal);
      window.removeEventListener('pointermove', onWindowPointerMove);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (domEl.parentNode === mount) {
        mount.removeChild(domEl);
      }
    };
  }, []);

  if (webglUnsupported) {
    return <StaticGlobeFallback className={className} />;
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Интерактивный трёхмерный голографический глобус Земли — потяните мышью или пальцем для вращения"
      className={`relative select-none touch-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ background: 'transparent' }}
    >
      {/* Isolated WebGL mount container with zero borders or opaque backdrop */}
      <div ref={canvasMountRef} className="w-full h-full" />
    </div>
  );
}

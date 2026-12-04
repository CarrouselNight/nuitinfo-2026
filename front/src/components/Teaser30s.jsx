/**
 * src/components/Teaser30s.jsx
 * Nuit de l'Info 2026 — « Le Musée des réussites de l'Humanité (2006–2046) » · Défi TELEVORA
 *
 * Teaser 3D de 30 s (1920×1080), autonome : React + three + @react-three/fiber + @react-three/drei.
 * Aucune police, texture, modèle ou HDR chargé par URL : tout est procédural (canvas / shaders / géométries).
 *
 * Usage :
 *   <Teaser30s onGoHome={() => navigate('/')} />
 *
 * Le parent doit avoir une hauteur définie (ex. #root { height: 100vh }).
 * Si `onGoHome` n'est pas fourni, un événement window "televora:go-home" est émis
 * (+ console.info) : on pourra le relier plus tard à la page d'accueil sans erreur.
 *
 * Timeline (t = min(clock.getElapsedTime(), 30), progress = t / 30) :
 *    0 – 11 s  Musée 2006 : promenade douce, bois chaud, cadres ambrés
 *   11 – 22 s  Portail lumineux (franchi vers 14,7 s) → zone futuriste néon cyan/violet
 *   22 – 30 s  Arrivée face à la grande boule lumineuse (survol + clic actifs dès 22 s)
 */
import React, { useRef, useMemo, useEffect, useCallback, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'

/* ────────────────────────────────────────────────────────────────────────── */
/*  Constantes & helpers                                                      */
/* ────────────────────────────────────────────────────────────────────────── */

const DURATION = 30
const BG = '#070b1a'
const PORTAL_Z = -14
const ORB_POS = [0, 2.4, -56]

const { lerp, clamp } = THREE.MathUtils

/** smoothstep « GLSL » (a < b ou a > b) */
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** PRNG déterministe : rendu identique à chaque lancement */
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const prepTexture = (tex) => {
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Textures procédurales (canvas)                                            */
/* ────────────────────────────────────────────────────────────────────────── */

/** Parquet sombre et chaleureux */
function makeWoodTexture() {
  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const rnd = mulberry32(42)
  const bands = 8
  const bw = size / bands
  for (let b = 0; b < bands; b++) {
    let y = 0
    while (y < size) {
      const len = Math.min(120 + rnd() * 260, size - y)
      g.fillStyle = `hsl(${22 + rnd() * 6}, ${38 + rnd() * 10}%, ${16 + rnd() * 8}%)`
      g.fillRect(b * bw, y, bw, len)
      g.strokeStyle = 'rgba(0,0,0,0.12)'
      for (let k = 0; k < 5; k++) {
        const gx = b * bw + rnd() * bw
        g.beginPath()
        g.moveTo(gx, y)
        g.lineTo(gx + (rnd() - 0.5) * 6, y + len)
        g.stroke()
      }
      g.fillStyle = 'rgba(0,0,0,0.55)'
      g.fillRect(b * bw, y, bw, 2)
      y += len
    }
    g.fillStyle = 'rgba(0,0,0,0.5)'
    g.fillRect(b * bw, 0, 2, size)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 5)
  return prepTexture(tex)
}

/** Tableaux abstraits aux teintes ambrées/douces */
const PALETTES = [
  ['#2b1a10', '#c8772e', '#f2c078'],
  ['#101a2b', '#3d6e8f', '#e9d8a6'],
  ['#2a1220', '#b5483a', '#f4c27a'],
  ['#16231a', '#6f8f4e', '#e8d9a0'],
  ['#241a2e', '#8a5fa8', '#f0cfa0'],
  ['#2e2010', '#d9a441', '#fff1c9'],
  ['#0f2428', '#2f8f8a', '#f3dba8'],
  ['#2b1512', '#d1603d', '#ffe0b0'],
]

function makePaintingTexture(i) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 180
  const g = c.getContext('2d')
  const rnd = mulberry32(100 + i * 17)
  const [bg, a, b] = PALETTES[i % PALETTES.length]
  const grd = g.createLinearGradient(0, 0, 256, 180)
  grd.addColorStop(0, bg)
  grd.addColorStop(1, a)
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 180)
  for (let k = 0; k < 7; k++) {
    g.globalAlpha = 0.18 + rnd() * 0.4
    g.fillStyle = k % 2 ? b : a
    g.beginPath()
    g.arc(rnd() * 256, rnd() * 180, 14 + rnd() * 52, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 0.5
  g.strokeStyle = b
  g.lineWidth = 2
  for (let k = 0; k < 5; k++) {
    g.beginPath()
    g.moveTo(rnd() * 256, rnd() * 180)
    g.bezierCurveTo(rnd() * 256, rnd() * 180, rnd() * 256, rnd() * 180, rnd() * 256, rnd() * 180)
    g.stroke()
  }
  g.globalAlpha = 1
  return prepTexture(new THREE.CanvasTexture(c))
}

/** Halo radial pour les sprites lumineux */
let _glowTex = null
function getGlowTexture() {
  if (_glowTex) return _glowTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.22, 'rgba(255,255,255,0.35)')
  grd.addColorStop(0.55, 'rgba(255,255,255,0.08)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  _glowTex = new THREE.CanvasTexture(c)
  _glowTex.needsUpdate = true
  return _glowTex
}

const Glow = React.forwardRef(function Glow({ color = '#7fe9ff', scale = 6, opacity = 0.5, position }, ref) {
  return (
    <sprite ref={ref} position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={getGlowTexture()}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </sprite>
  )
})

/* ────────────────────────────────────────────────────────────────────────── */
/*  Chorégraphie de caméra (Hermite C1 sur keyframes)                         */
/* ────────────────────────────────────────────────────────────────────────── */
/**
 * p = position, l = point visé, vp/vl = vitesse imposée (sinon Catmull-Rom non uniforme).
 * Première/dernière clés : vitesse nulle (départ et arrêt doux).
 */
const KEYS = [
  { t: 0, p: [0, 1.65, 9.5], l: [-1.5, 1.7, 2] },
  { t: 4, p: [-0.5, 1.65, 4.5], l: [-4.5, 1.9, 0] }, // regard sur les cadres de gauche
  { t: 7.5, p: [0.4, 1.65, -1.5], l: [4.5, 1.9, -4] }, // puis ceux de droite
  { t: 11, p: [0, 1.7, -8.5], l: [0, 1.9, -14] }, // face au portail
  { t: 15, p: [0, 1.75, -14.5], l: [0, 1.9, -24] }, // franchissement (≈ 14,7 s)
  { t: 18.5, p: [0.8, 2.0, -26], l: [-0.5, 2.2, -36] }, // zone futuriste
  { t: 22, p: [0, 2.1, -35], l: [0, 2.4, -56] }, // la boule apparaît en face
  { t: 26, p: [0, 2.1, -41.5], l: [0, 2.4, -56] },
  { t: 30, p: [0, 2.1, -44], l: [0, 2.4, -56], vp: [0, 0, 0], vl: [0, 0, 0] },
]

function buildTrack(keys, posKey, velKey) {
  const n = keys.length
  return keys.map((k, i) => {
    const p = new THREE.Vector3(...k[posKey])
    const m = new THREE.Vector3()
    if (k[velKey]) m.set(...k[velKey])
    else if (i > 0 && i < n - 1) {
      m.set(...keys[i + 1][posKey])
        .sub(new THREE.Vector3(...keys[i - 1][posKey]))
        .divideScalar(keys[i + 1].t - keys[i - 1].t)
    }
    return { t: k.t, p, m }
  })
}

function sampleTrack(track, t, out) {
  let i = 0
  while (i < track.length - 2 && t > track[i + 1].t) i++
  const a = track[i]
  const b = track[i + 1]
  const dt = b.t - a.t
  const u = clamp((t - a.t) / dt, 0, 1)
  const u2 = u * u
  const u3 = u2 * u
  return out
    .set(0, 0, 0)
    .addScaledVector(a.p, 2 * u3 - 3 * u2 + 1)
    .addScaledVector(a.m, (u3 - 2 * u2 + u) * dt)
    .addScaledVector(b.p, -2 * u3 + 3 * u2)
    .addScaledVector(b.m, (u3 - u2) * dt)
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Réalisateur : horloge, caméra, fondus                                     */
/* ────────────────────────────────────────────────────────────────────────── */

function Director({ stateRef, fadeRef, flashRef }) {
  const tracks = useMemo(() => ({ pos: buildTrack(KEYS, 'p', 'vp'), look: buildTrack(KEYS, 'l', 'vl') }), [])
  const posRef = useRef(new THREE.Vector3())
  const lookRef = useRef(new THREE.Vector3())
  const smoothLookRef = useRef(new THREE.Vector3())
  const ready = useRef(false)

  // Priorité -1 : exécuté avant tous les autres useFrame
  useFrame((state, dt) => {
    const { clock, camera } = state
    const elapsed = clock.getElapsedTime()
    const t = Math.min(elapsed, DURATION)
    const progress = t / DURATION
    const pos = posRef.current
    const look = lookRef.current
    const smoothLook = smoothLookRef.current

    sampleTrack(tracks.pos, t, pos)
    sampleTrack(tracks.look, t, look)

    // Balancement de marche (musée) puis glisse stable
    const walk = 1 - ss(10, 12, t)
    pos.y += Math.sin(t * 3.2) * 0.014 * walk
    pos.x += Math.sin(t * 0.6) * 0.15 * (1 - ss(24, 28, t))

    if (!ready.current) {
      camera.position.copy(pos)
      smoothLook.copy(look)
      ready.current = true
    }
    // Amortissement indépendant du framerate (lerp exponentiel)
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 6)
    camera.position.lerp(pos, k)
    smoothLook.lerp(look, k)
    camera.lookAt(smoothLook)
    camera.fov = lerp(52, 46, ss(20, 30, t))
    camera.updateProjectionMatrix()

    const s = stateRef.current
    s.elapsed = elapsed
    s.t = t
    s.progress = progress
    s.camZ = camera.position.z
    s.interactive = t >= 22

    // Overlays DOM : fondu d'entrée + éclat au franchissement du portail
    if (fadeRef.current) fadeRef.current.style.opacity = String(1 - ss(0, 1.2, t))
    if (flashRef.current) {
      const d = (t - 14.7) / 0.7
      flashRef.current.style.opacity = String(0.6 * Math.exp(-d * d))
    }
  }, -1)

  return null
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Ambiance : ambiante qui bascule de l'ambre au bleu nuit                   */
/* ────────────────────────────────────────────────────────────────────────── */

const WARM = new THREE.Color('#ffcf9a')
const COOL = new THREE.Color('#5d7bff')

function AmbientRig({ stateRef }) {
  const ref = useRef()
  useFrame(() => {
    const k = ss(13.5, 17, stateRef.current.t)
    ref.current.color.lerpColors(WARM, COOL, k)
    ref.current.intensity = lerp(0.5, 0.28, k)
  })
  return <ambientLight ref={ref} intensity={0.5} color="#ffcf9a" />
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Salle de musée 2006                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

function Frame({ side, z, tex }) {
  const w = 1.7
  const h = 1.2
  return (
    <group position={[side * 5.93, 2.1, z]} rotation={[0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[w + 0.24, h + 0.24, 0.08]} />
        <meshStandardMaterial color="#7a5a24" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.8} />
      </mesh>
      {/* Lampe de tableau */}
      <mesh position={[0, h / 2 + 0.25, 0.12]}>
        <boxGeometry args={[0.7, 0.04, 0.06]} />
        <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
      </mesh>
    </group>
  )
}

function Pedestal({ x, z, phase, stateRef }) {
  const obj = useRef()
  useFrame(() => {
    const e = stateRef.current.elapsed
    obj.current.rotation.y = e * 0.5 + phase
    obj.current.position.y = 1.55 + Math.sin(e * 1.2 + phase) * 0.05
  })
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.8, 1, 0.8]} />
        <meshStandardMaterial color="#d8cfc0" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <boxGeometry args={[0.7, 0.55, 0.7]} />
        <meshStandardMaterial color="#cfe6ff" transparent opacity={0.12} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh ref={obj} position={[0, 1.55, 0]}>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#f0b060" emissive="#ff9a3c" emissiveIntensity={0.7} roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  )
}

function Museum({ stateRef }) {
  const floorTex = useMemo(() => makeWoodTexture(), [])
  const paintings = useMemo(() => Array.from({ length: 8 }, (_, i) => makePaintingTexture(i)), [])
  const lights = useRef([])
  const base = [34, 38, 34]

  // Les lampes ambrées s'éteignent doucement après le portail
  useFrame(() => {
    const k = 1 - 0.88 * ss(13.5, 16.5, stateRef.current.t)
    lights.current.forEach((l, i) => l && (l.intensity = base[i] * k))
  })

  const wallMat = <meshStandardMaterial color="#5a3f2b" roughness={0.9} />
  const frameZ = [7, 2.5, -2, -7]

  return (
    <group>
      {/* Sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
        <planeGeometry args={[12, 26]} />
        <meshStandardMaterial map={floorTex} roughness={0.45} metalness={0.05} />
      </mesh>
      {/* Plafond */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, -1]}>
        <planeGeometry args={[12, 26]} />
        <meshStandardMaterial color="#1c1410" roughness={1} />
      </mesh>
      {[5, -2, -9].map((z) => (
        <mesh key={z} position={[0, 4.95, z]}>
          <boxGeometry args={[3, 0.04, 0.35]} />
          <meshBasicMaterial color="#ffc27a" toneMapped={false} />
        </mesh>
      ))}

      {/* Murs latéraux + fond */}
      <mesh position={[-6.1, 2.5, -1]}>
        <boxGeometry args={[0.2, 5, 26]} />
        {wallMat}
      </mesh>
      <mesh position={[6.1, 2.5, -1]}>
        <boxGeometry args={[0.2, 5, 26]} />
        {wallMat}
      </mesh>
      <mesh position={[0, 2.5, 12.1]}>
        <boxGeometry args={[12.4, 5, 0.2]} />
        {wallMat}
      </mesh>
      {/* Plinthes */}
      {[-5.95, 5.95].map((x) => (
        <mesh key={x} position={[x, 0.12, -1]}>
          <boxGeometry args={[0.1, 0.24, 26]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.7} />
        </mesh>
      ))}

      {/* Mur du portail : ouverture circulaire de 3,9 m */}
      <mesh position={[-3.975, 2.5, PORTAL_Z]}>
        <boxGeometry args={[4.05, 5, 0.4]} />
        {wallMat}
      </mesh>
      <mesh position={[3.975, 2.5, PORTAL_Z]}>
        <boxGeometry args={[4.05, 5, 0.4]} />
        {wallMat}
      </mesh>
      <mesh position={[0, 4.45, PORTAL_Z]}>
        <boxGeometry args={[3.9, 1.1, 0.4]} />
        {wallMat}
      </mesh>

      {/* Cadres d'exposition */}
      {frameZ.map((z, i) => (
        <React.Fragment key={z}>
          <Frame side={-1} z={z} tex={paintings[i]} />
          <Frame side={1} z={z} tex={paintings[i + 4]} />
        </React.Fragment>
      ))}

      {/* Vitrines */}
      <Pedestal x={-2.6} z={4} phase={0} stateRef={stateRef} />
      <Pedestal x={2.6} z={-4.5} phase={2} stateRef={stateRef} />

      {/* Lumières chaudes */}
      {[5, -2, -9].map((z, i) => (
        <pointLight key={z} ref={(l) => (lights.current[i] = l)} position={[0, 4.2, z]} color="#ffb766" distance={16} decay={2} intensity={base[i]} />
      ))}

      {/* Poussière en suspension */}
      <Sparkles count={70} scale={[10, 4, 22]} position={[0, 2.5, -1]} size={2} speed={0.15} color="#ffd9a0" opacity={0.5} />
    </group>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Portail lumineux                                                          */
/* ────────────────────────────────────────────────────────────────────────── */

const PORTAL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const PORTAL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float s1 = sin(a * 3.0 + r * 8.0 - uTime * 2.0) * 0.5 + 0.5;
    float s2 = sin(a * 5.0 - r * 12.0 + uTime * 3.0) * 0.5 + 0.5;
    vec3 cyan = vec3(0.10, 0.90, 1.00);
    vec3 vio  = vec3(0.60, 0.30, 1.00);
    vec3 col = mix(cyan, vio, s1 * 0.8 + 0.2 * s2);
    float core = exp(-r * 2.5);
    float I = clamp(0.30 + 0.70 * s1 * s2 + core * 1.2, 0.0, 1.0);
    float edge = 1.0 - smoothstep(0.82, 1.0, r);
    gl_FragColor = vec4(mix(vec3(0.02, 0.05, 0.12), col, I), edge * uOpacity * 0.94);
  }
`

function Portal({ stateRef }) {
  const rotor = useRef()
  const light = useRef()
  const matRef = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uOpacity: { value: 1 } }), [])
  const beads = useMemo(() => Array.from({ length: 24 }, (_, i) => i), [])

  useFrame(() => {
    const { elapsed, t, camZ } = stateRef.current
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = elapsed
      // Le disque s'efface quand la caméra arrive dessus
      matRef.current.uniforms.uOpacity.value = ss(0.4, 3.5, camZ - PORTAL_Z)
    }
    rotor.current.rotation.z = elapsed * 0.6
    const d = (t - 14.7) / 1.2
    light.current.intensity = lerp(18, 55, Math.exp(-d * d)) * (0.85 + 0.15 * Math.sin(elapsed * 3))
  })

  return (
    <group position={[0, 1.95, PORTAL_Z]}>
      <mesh>
        <circleGeometry args={[1.95, 96]} />
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          vertexShader={PORTAL_VERT}
          fragmentShader={PORTAL_FRAG}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[1.95, 0.08, 16, 128]} />
        <meshBasicMaterial color="#6ff3ff" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[2.05, 0.2, 12, 128]} />
        <meshBasicMaterial color="#a98bff" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={rotor} position={[0, 0, 0.05]}>
        {beads.map((i) => {
          const a = (i / beads.length) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshBasicMaterial color={i % 2 ? '#a98bff' : '#6ff3ff'} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
      <Glow color="#9fb8ff" scale={9} opacity={0.35} position={[0, 0, 0.3]} />
      <pointLight ref={light} position={[0, 0, 1.5]} color="#8fc8ff" distance={18} decay={2} intensity={18} />
    </group>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Zone futuriste                                                            */
/* ────────────────────────────────────────────────────────────────────────── */

const FLOOR_VERT = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const FLOOR_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vW;
  void main() {
    vec2 c = vW.xz;
    vec2 g  = abs(fract(c - 0.5) - 0.5) / fwidth(c);
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    vec2 c5 = c / 5.0;
    vec2 g5 = abs(fract(c5 - 0.5) - 0.5) / fwidth(c5);
    float major = 1.0 - min(min(g5.x, g5.y), 1.0);

    float wave = 0.5 + 0.5 * sin(vW.z * 0.35 + uTime * 1.5);
    vec3 cyan = vec3(0.10, 0.90, 1.00);
    vec3 vio  = vec3(0.60, 0.30, 1.00);
    vec3 lineCol = mix(vio, cyan, smoothstep(-56.0, -14.0, vW.z));

    float dOrb = length(vW.xz - vec2(0.0, -56.0));
    vec3 base = vec3(0.012, 0.020, 0.050) + vec3(0.10, 0.30, 0.45) * exp(-dOrb * 0.12) * 0.25;

    float edge = 1.0 - smoothstep(10.0, 19.0, abs(vW.x));
    vec3 col = base + lineCol * (line * 0.55 + major * 0.9) * (0.6 + 0.4 * wave) * edge;
    gl_FragColor = vec4(col, 1.0);
  }
`

function NeonFloor({ stateRef }) {
  const matRef = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useFrame(() => {
    if (matRef.current) matRef.current.uniforms.uTime.value = stateRef.current.elapsed
  })
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -42]}>
      <planeGeometry args={[40, 56]} />
      <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={FLOOR_VERT} fragmentShader={FLOOR_FRAG} />
    </mesh>
  )
}

/** Arches lumineuses centrées sur le couloir : la caméra les traverse */
function Arches({ stateRef }) {
  const zs = [-21, -28, -35, -42, -49]
  const mats = useRef([])
  useFrame(() => {
    const e = stateRef.current.elapsed
    mats.current.forEach((m, i) => m && (m.opacity = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(e * 2 - i * 0.9))))
  })
  return (
    <group>
      {zs.map((z, i) => (
        <mesh key={z} position={[0, 2.2, z]}>
          <torusGeometry args={[3.6, 0.045, 8, 128]} />
          <meshBasicMaterial
            ref={(m) => (mats.current[i] = m)}
            color={i % 2 ? '#a98bff' : '#38f0ff'}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Piliers néon de chaque côté du couloir */
function Pillars() {
  const items = useMemo(() => {
    const out = []
    for (let i = 0; i < 8; i++) {
      const z = -18 - i * 5
      out.push({ x: -5.5, z, c: i % 2 ? '#a98bff' : '#38f0ff' })
      out.push({ x: 5.5, z, c: i % 2 ? '#38f0ff' : '#a98bff' })
    }
    return out
  }, [])
  return (
    <group>
      {items.map((p, i) => (
        <mesh key={i} position={[p.x, 3, p.z]}>
          <boxGeometry args={[0.14, 6, 0.14]} />
          <meshBasicMaterial color={p.c} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function PolyGeometry({ kind }) {
  switch (kind) {
    case 0:
      return <icosahedronGeometry args={[1, 0]} />
    case 1:
      return <octahedronGeometry args={[1, 0]} />
    case 2:
      return <dodecahedronGeometry args={[0.9, 0]} />
    case 3:
      return <capsuleGeometry args={[0.45, 1, 4, 12]} />
    default:
      return <torusKnotGeometry args={[0.6, 0.18, 96, 12]} />
  }
}

/** Polyèdres / capsules flottants, qui apparaissent à l'approche de la caméra */
function Floaters({ stateRef }) {
  const items = useMemo(() => {
    const rnd = mulberry32(7)
    const colors = ['#38f0ff', '#a98bff', '#7fe9ff', '#ff7fd5']
    return Array.from({ length: 14 }, (_, i) => ({
      kind: i % 5,
      x: (i % 2 ? 1 : -1) * (3.6 + rnd() * 5.5),
      y: 1 + rnd() * 4,
      z: -17 - (i / 14) * 34 - rnd() * 2,
      s: 0.45 + rnd() * 0.55,
      sp: 0.3 + rnd() * 0.7,
      ph: rnd() * Math.PI * 2,
      color: colors[i % 4],
    }))
  }, [])
  const refs = useRef([])

  useFrame(() => {
    const { elapsed, camZ } = stateRef.current
    items.forEach((it, i) => {
      const m = refs.current[i]
      if (!m) return
      m.position.y = it.y + Math.sin(elapsed * it.sp + it.ph) * 0.35
      m.rotation.set(elapsed * it.sp * 0.7 + it.ph, elapsed * it.sp, 0)
      m.scale.setScalar(Math.max(0.0001, it.s * ss(it.z + 30, it.z + 12, camZ)))
    })
  })

  return (
    <group>
      {items.map((it, i) => (
        <group key={i} ref={(g) => (refs.current[i] = g)} position={[it.x, it.y, it.z]}>
          <mesh>
            <PolyGeometry kind={it.kind} />
            <meshStandardMaterial color="#0d1630" metalness={0.6} roughness={0.25} emissive={it.color} emissiveIntensity={0.35} />
          </mesh>
          <mesh scale={1.08}>
            <PolyGeometry kind={it.kind} />
            <meshBasicMaterial color={it.color} wireframe transparent opacity={0.6} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Anneaux flottants en rotation */
function FloatingRings({ stateRef }) {
  const rings = useMemo(() => {
    const rnd = mulberry32(21)
    return Array.from({ length: 7 }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * (3 + rnd() * 4),
      y: 1.5 + rnd() * 3,
      z: -19 - i * 5 - rnd() * 2,
      r: 1.1 + rnd() * 1.4,
      sp: 0.3 + rnd() * 0.5,
      color: i % 2 ? '#a98bff' : '#38f0ff',
    }))
  }, [])
  const refs = useRef([])
  useFrame(() => {
    const e = stateRef.current.elapsed
    rings.forEach((r, i) => {
      const m = refs.current[i]
      if (m) m.rotation.set(e * r.sp, e * r.sp * 0.6, 0.4 * i)
    })
  })
  return (
    <group>
      {rings.map((r, i) => (
        <mesh key={i} ref={(m) => (refs.current[i] = m)} position={[r.x, r.y, r.z]}>
          <torusGeometry args={[r.r, 0.035, 8, 96]} />
          <meshBasicMaterial color={r.color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function FutureLights({ stateRef }) {
  const a = useRef()
  const b = useRef()
  const c = useRef()
  useFrame(() => {
    const k = ss(13, 17, stateRef.current.t)
    a.current.intensity = 55 * k
    b.current.intensity = 55 * k
    c.current.intensity = 35 * k
  })
  return (
    <>
      <pointLight ref={a} position={[-5, 3.5, -24]} color="#38f0ff" distance={24} decay={2} intensity={0} />
      <pointLight ref={b} position={[5, 3.5, -37]} color="#a98bff" distance={24} decay={2} intensity={0} />
      <pointLight ref={c} position={[0, 4, -47]} color="#7fe9ff" distance={22} decay={2} intensity={0} />
    </>
  )
}

function FutureZone({ stateRef }) {
  return (
    <group>
      <NeonFloor stateRef={stateRef} />
      <Pillars />
      <Arches stateRef={stateRef} />
      <Floaters stateRef={stateRef} />
      <FloatingRings stateRef={stateRef} />
      <FutureLights stateRef={stateRef} />
      <Sparkles count={320} scale={[24, 8, 50]} position={[0, 3, -38]} size={3.4} speed={0.35} color="#7fe9ff" opacity={0.85} noise={1.2} />
      <Sparkles count={160} scale={[20, 7, 46]} position={[0, 3, -38]} size={4.5} speed={0.25} color="#b99bff" opacity={0.7} />
    </group>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Boule lumineuse finale (survol + clic)                                    */
/* ────────────────────────────────────────────────────────────────────────── */

const SHELL_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const SHELL_FRAG = /* glsl */ `
  uniform float uIntensity;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    vec3 col = mix(vec3(0.20, 0.90, 1.00), vec3(0.65, 0.40, 1.00), f);
    gl_FragColor = vec4(col, f * uIntensity);
  }
`

function OrbRing({ radius, tilt, color, count, bead, groupRef }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => i), [count])
  return (
    <group rotation={tilt}>
      <group ref={groupRef}>
        <mesh>
          <torusGeometry args={[radius, 0.05, 12, 160]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} toneMapped={false} />
        </mesh>
        {items.map((i) => {
          const a = (i / count) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}>
              <sphereGeometry args={[i === 0 ? bead * 2.2 : bead, 12, 12]} />
              <meshBasicMaterial color={i === 0 ? '#ffffff' : color} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

function FinalOrb({ stateRef, onActivate }) {
  const group = useRef()
  const core = useRef()
  const halo = useRef()
  const light = useRef()
  const floorRing = useRef()
  const ring1 = useRef()
  const ring2 = useRef()
  const shellMatRef = useRef()
  const shellUniforms = useMemo(() => ({ uIntensity: { value: 0.8 } }), [])
  const hover = useRef(0) // valeur lissée 0 → 1
  const hoverTarget = useRef(0)
  const click = useRef(0) // impulsion au clic

  const setHover = useCallback((v) => {
    hoverTarget.current = v
    document.body.style.cursor = v ? 'pointer' : 'auto'
  }, [])
  useEffect(() => () => {
    document.body.style.cursor = 'auto'
  }, [])

  useFrame((_, dt) => {
    const { elapsed, t, interactive } = stateRef.current
    if (!interactive && hoverTarget.current) setHover(0)

    const step = Math.min(dt, 0.1)
    hover.current = lerp(hover.current, hoverTarget.current, 1 - Math.exp(-step * 8))
    click.current = lerp(click.current, 0, 1 - Math.exp(-step * 5))

    const h = hover.current
    const reveal = ss(14, 22, t) // la boule s'éveille pendant l'approche
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.2)

    group.current.scale.setScalar(lerp(0.85, 1, reveal) * (1 + 0.08 * h + 0.025 * pulse + 0.12 * click.current))
    group.current.position.y = ORB_POS[1] + Math.sin(elapsed * 0.9) * 0.08

    core.current.emissiveIntensity = (1.1 + 0.5 * pulse) * lerp(0.4, 1, reveal) * (1 + 0.7 * h + 0.8 * click.current)
    if (shellMatRef.current) {
      shellMatRef.current.uniforms.uIntensity.value = lerp(0.35, 1, reveal) * (0.8 + 0.3 * pulse) * (1 + 0.6 * h)
    }
    halo.current.material.opacity = Math.min(1, (0.35 + 0.2 * pulse) * reveal * (1 + 0.55 * h + 0.5 * click.current))
    halo.current.scale.setScalar(14 + 2 * pulse + 3 * h)
    light.current.intensity = (190 + 80 * pulse) * reveal * (1 + 0.9 * h + click.current)

    ring1.current.rotation.z = elapsed * (0.5 + 0.5 * h)
    ring2.current.rotation.z = -elapsed * (0.35 + 0.4 * h)
    floorRing.current.material.opacity = (0.3 + 0.25 * pulse) * reveal * (1 + 0.5 * h)
  })

  const over = (e) => {
    e.stopPropagation()
    if (stateRef.current.interactive) setHover(1)
  }
  const out = (e) => {
    e.stopPropagation()
    setHover(0)
  }
  const press = (e) => {
    e.stopPropagation()
    if (!stateRef.current.interactive) return
    click.current = 1
    onActivate()
  }

  return (
    <>
      <group ref={group} position={ORB_POS}>
        {/* Noyau */}
        <mesh>
          <sphereGeometry args={[2.2, 64, 48]} />
          <meshStandardMaterial ref={core} color="#bff6ff" emissive="#4fe3ff" emissiveIntensity={1.4} roughness={0.2} metalness={0.1} />
        </mesh>
        {/* Atmosphère (fresnel) */}
        <mesh scale={1.14}>
          <sphereGeometry args={[2.2, 48, 36]} />
          <shaderMaterial
            ref={shellMatRef}
            uniforms={shellUniforms}
            vertexShader={SHELL_VERT}
            fragmentShader={SHELL_FRAG}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Anneaux orbitaux */}
        <OrbRing radius={3.6} tilt={[1.15, 0.2, 0]} color="#6ff3ff" count={12} bead={0.06} groupRef={ring1} />
        <OrbRing radius={4.5} tilt={[-0.7, 0.3, 0.5]} color="#a98bff" count={16} bead={0.05} groupRef={ring2} />
        <Glow ref={halo} color="#7fe9ff" scale={14} opacity={0.4} />
        <pointLight ref={light} color="#7fe9ff" distance={50} decay={2} intensity={190} />
        {/* Zone sensible (invisible, un peu plus grande que la boule) */}
        <mesh onPointerOver={over} onPointerOut={out} onClick={press}>
          <sphereGeometry args={[2.7, 24, 18]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Anneau au sol */}
      <mesh ref={floorRing} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, ORB_POS[2]]}>
        <ringGeometry args={[4.6, 5.1, 96]} />
        <meshBasicMaterial color="#6ff3ff" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Scène                                                                     */
/* ────────────────────────────────────────────────────────────────────────── */

function Scene({ stateRef, fadeRef, flashRef, onActivate }) {
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 35, 150]} />

      <Director stateRef={stateRef} fadeRef={fadeRef} flashRef={flashRef} />
      <AmbientRig stateRef={stateRef} />

      <Museum stateRef={stateRef} />
      <Portal stateRef={stateRef} />
      <FutureZone stateRef={stateRef} />
      <FinalOrb stateRef={stateRef} onActivate={onActivate} />
    </>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Composant exporté                                                         */
/* ────────────────────────────────────────────────────────────────────────── */

export default function Teaser30s({ onGoHome }) {
  // État partagé mutable (hors cycle de rendu React → 60 FPS)
  const stateRef = useRef({ t: 0, elapsed: 0, progress: 0, camZ: 9.5, interactive: false })
  const fadeRef = useRef(null)
  const flashRef = useRef(null)

  const handleActivate = useCallback(() => {
    if (typeof onGoHome === 'function') {
      onGoHome()
      return
    }
    // Fallback propre tant que la prop n'est pas branchée
    console.info('[Teaser30s] onGoHome non fourni — événement "televora:go-home" émis.')
    window.dispatchEvent(new CustomEvent('televora:go-home'))
  }, [onGoHome])

  const overlay = { position: 'absolute', inset: 0, pointerEvents: 'none' }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: BG }}>
      <Canvas
        camera={{ fov: 52, near: 0.1, far: 200, position: [0, 1.65, 9.5] }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.1
        }}
      >
        <Suspense fallback={null}>
          <Scene stateRef={stateRef} fadeRef={fadeRef} flashRef={flashRef} onActivate={handleActivate} />
        </Suspense>
      </Canvas>

      {/* Vignette */}
      <div style={{ ...overlay, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(3,5,14,0.55) 100%)' }} />

      {/* Éclat au franchissement du portail */}
      <div
        ref={flashRef}
        style={{
          ...overlay,
          opacity: 0,
          background: 'radial-gradient(circle at center, rgba(170,240,255,0.95) 0%, rgba(140,100,255,0.55) 55%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Fondu depuis le noir */}
      <div ref={fadeRef} style={{ ...overlay, background: '#000', opacity: 1 }} />
    </div>
  )
}
import SpaceBackdrop from './SpaceBackdrop.jsx';
import { useEffect, useRef, useState } from 'react';

const MESSAGE = 'We call it Orbit because your agents work together in one system, each moving around the goals you set.';
const CREDIT = 'Om Aman Srivastava';

export default function OrbitLoader() {
  const host = useRef(null);
  const [typed, setTyped] = useState('');
  const [credit, setCredit] = useState('');

  useEffect(() => {
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(MESSAGE.slice(0, index));
      if (index >= MESSAGE.length) window.clearInterval(timer);
    }, 27);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let index = 0;
    let interval;
    const timeout = window.setTimeout(() => {
      interval = window.setInterval(() => {
        index += 1;
        setCredit(CREDIT.slice(0, index));
        if (index >= CREDIT.length) window.clearInterval(interval);
      }, 34);
    }, MESSAGE.length * 27 + 320);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let cleanup;
    createScene(host.current)
      .then(dispose => {
        if (active) cleanup = dispose;
        else dispose();
      })
      .catch(error => console.warn('3D loading animation unavailable', error));
    return () => {
      active = false;
      cleanup?.();
    };
  }, []);

  return (
    <div className="boot orbit-boot" role="status"><SpaceBackdrop loading/>
      <div className="orbit-loader-word">orbit<span>.</span></div>
      <div className="orbit-loader-scene" ref={host} aria-hidden="true" />
      <p className="orbit-loader-copy" aria-live="polite">{typed}<i className="typing-caret" /></p>
      <div className="orbit-loader-credit"><span>Made by {credit}</span>{credit === CREDIT && <><span className="loader-credit-dot">·</span><a href="https://www.linkedin.com/in/sukhilaal/" target="_blank" rel="noreferrer">Follow on LinkedIn <span aria-hidden="true">↗</span></a></>}</div>
      <span className="orbit-loading-status">Connecting your workspace</span>
    </div>
  );
}

async function createScene(host) {
  if (!host) return () => {};
  const THREE = await import('three');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const system = new THREE.Group();
  system.rotation.x = -0.13;
  scene.add(system);

  // A soft lens of light gives the central dark body the look of a tiny black hole.
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 128;
  const context = glowCanvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 62);
  gradient.addColorStop(0, 'rgba(255,255,255,0.68)');
  gradient.addColorStop(0.18, 'rgba(255,255,255,0.24)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.56 }));
  glow.scale.set(3.8, 1.7, 1);
  glow.position.z = -0.12;
  system.add(glow);

  // Tiny white square particles create the bright, spinning accretion disk.
  const particleCount = 2200;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.5 + Math.pow(Math.random(), 0.72) * 2.15;
    const thickness = (Math.random() - 0.5) * (0.035 + radius * 0.035);
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.28 + thickness;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  }
  const diskGeometry = new THREE.BufferGeometry();
  diskGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const disk = new THREE.Points(diskGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.022, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  system.add(disk);

  // Dim concentric bands add depth behind the particles.
  const diskBands = [];
  [0.72, 1.03, 1.42, 1.9, 2.35].forEach((radius, index) => {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(radius, index < 2 ? 0.006 : 0.003, 4, 180),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: index < 2 ? 0.12 : 0.055, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    band.scale.y = 0.28;
    system.add(band);
    diskBands.push(band);
  });

  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.37, 40, 32), new THREE.MeshBasicMaterial({ color: 0x020202 }));
  hole.position.z = 0.12;
  system.add(hole);
  const horizon = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.012, 6, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending }));
  horizon.position.z = 0.13;
  system.add(horizon);

  // Three tilted orbital paths and small moons keep the scene recognizably planetary.
  const orbiters = [];
  const orbitData = [
    { radius: 1.28, tilt: [0.72, 0.24, 0.12], speed: 0.78, size: 0.06, phase: 1.2 },
    { radius: 1.92, tilt: [1.14, -0.26, -0.2], speed: -0.48, size: 0.082, phase: 3.6 },
    { radius: 2.62, tilt: [0.46, 0.4, 0.23], speed: 0.29, size: 0.052, phase: 5.2 },
  ];
  orbitData.forEach((item, index) => {
    const orbit = new THREE.Group();
    orbit.rotation.set(...item.tilt);
    system.add(orbit);
    const track = new THREE.Mesh(new THREE.TorusGeometry(item.radius, 0.0035, 4, 180), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 - index * 0.025, depthWrite: false }));
    track.scale.y = 0.68;
    orbit.add(track);
    const pivot = new THREE.Group();
    pivot.rotation.z = item.phase;
    orbit.add(pivot);
    const moon = new THREE.Mesh(new THREE.IcosahedronGeometry(item.size, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    moon.position.x = item.radius;
    pivot.add(moon);
    const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.62 }));
    moonGlow.scale.set(item.size * 8, item.size * 8, 1);
    moonGlow.position.x = item.radius;
    pivot.add(moonGlow);
    orbiters.push({ orbit, pivot, speed: item.speed });
  });

  const starPositions = new Float32Array(520 * 3);
  for (let i = 0; i < 520; i += 1) {
    starPositions[i * 3] = (Math.random() - 0.5) * 10;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
    starPositions[i * 3 + 2] = -1.5 - Math.random() * 3;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, transparent: true, opacity: 0.58, depthWrite: false }));
  scene.add(stars);

  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let animationFrame;
  const clock = new THREE.Clock();
  const draw = () => {
    const time = clock.getElapsedTime();
    if (!reduceMotion) {
      disk.rotation.z = time * 0.11;
      glow.material.opacity = 0.48 + Math.sin(time * 1.4) * 0.08;
      system.rotation.y = Math.sin(time * 0.24) * 0.1;
      orbiters.forEach(orbiter => { orbiter.pivot.rotation.z += orbiter.speed * 0.008; });
      stars.rotation.z = time * -0.003;
      frame += 1;
    }
    renderer.render(scene, camera);
    if (!reduceMotion) animationFrame = window.requestAnimationFrame(draw);
  };
  draw();

  return () => {
    window.cancelAnimationFrame(animationFrame);
    observer.disconnect();
    scene.traverse(object => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
      else object.material?.dispose();
    });
    glowTexture.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

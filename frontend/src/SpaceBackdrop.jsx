import { useEffect, useRef } from 'react';

export default function SpaceBackdrop({ loading = false }) {
  const host = useRef(null);

  useEffect(() => {
    let active = true;
    let cleanup;
    createSpaceBackdrop(host.current)
      .then(dispose => {
        if (active) cleanup = dispose;
        else dispose();
      })
      .catch(error => console.warn('Space backdrop unavailable', error));
    return () => {
      active = false;
      cleanup?.();
    };
  }, []);

  return <div className={`space-backdrop${loading ? ' space-backdrop-loading' : ''}`} ref={host} aria-hidden="true" />;
}

async function createSpaceBackdrop(host) {
  if (!host) return () => {};
  const THREE = await import('three');
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 50);
  camera.position.z = 12;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const random = (min, max) => min + Math.random() * (max - min);
  const starCount = Math.min(1650, Math.round((window.innerWidth * window.innerHeight) / 1050));
  const initialHalfW = 5 * window.innerWidth / Math.max(1, window.innerHeight);
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    starPositions[i * 3] = random(-initialHalfW, initialHalfW);
    starPositions[i * 3 + 1] = random(-5, 5);
    starPositions[i * 3 + 2] = random(-4, 1);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.028, transparent: true, opacity: 0.48, depthWrite: false, sizeAttenuation: true }));
  scene.add(stars);

  const meteors = [];
  const bounds = () => ({ halfW: camera.right, halfH: camera.top });
  const spawn = meteor => {
    const { halfW, halfH } = bounds();
    meteor.x = random(-halfW * 0.65, halfW * 1.05);
    meteor.y = halfH + random(0.3, 2.4);
    meteor.vx = -random(3.2, 6.1);
    meteor.vy = -random(4.8, 8.2);
    meteor.length = random(0.7, 1.45);
    meteor.life = random(1.05, 1.7);
    meteor.age = 0;
    meteor.delay = 0;
    meteor.head.visible = true;
    meteor.trail.visible = true;
    meteor.material.opacity = random(0.62, 0.92);
  };

  for (let i = 0; i < 10; i += 1) {
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 }));
    const positions = new Float32Array(8 * 3);
    const colors = new Float32Array(8 * 3);
    for (let segment = 0; segment < 4; segment += 1) {
      const brightness = 0.75 - segment * 0.17;
      colors.set([brightness, brightness, brightness], segment * 6);
      colors.set([brightness * 0.72, brightness * 0.72, brightness * 0.72], segment * 6 + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending });
    const trail = new THREE.LineSegments(geometry, material);
    scene.add(trail, head);
    const meteor = { head, trail, geometry, material, x: 0, y: 0, vx: 0, vy: 0, length: 0, age: 0, life: 0, delay: 0 };
    meteor.head.visible = false;
    meteor.trail.visible = false;
    meteor.delay = i * 0.2 + random(0, 0.3);
    meteors.push(meteor);
  }

  const resize = () => {
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    const halfH = 5;
    const halfW = halfH * width / height;
    camera.left = -halfW;
    camera.right = halfW;
    camera.top = halfH;
    camera.bottom = -halfH;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  let animationFrame;
  let previous = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = now => {
    const delta = Math.min((now - previous) / 1000 || 0, 0.04);
    previous = now;
    if (!reduceMotion) {
      stars.rotation.z += delta * 0.002;
      const { halfW, halfH } = bounds();
      meteors.forEach(meteor => {
        if (meteor.delay > 0) {
          meteor.delay -= delta;
          return;
        }
        if (!meteor.head.visible) spawn(meteor);
        meteor.age += delta;
        meteor.x += meteor.vx * delta;
        meteor.y += meteor.vy * delta;
        const fade = Math.min(1, (meteor.life - meteor.age) * 4, meteor.age * 5);
        meteor.head.position.set(meteor.x, meteor.y, 0.2);
        meteor.head.scale.setScalar(Math.max(0.35, fade));
        meteor.head.material.opacity = Math.max(0, fade * 0.88);
        const tailX = meteor.x - meteor.vx * meteor.length * 0.12;
        const tailY = meteor.y - meteor.vy * meteor.length * 0.12;
        const points = meteor.geometry.attributes.position;
        for (let segment = 0; segment < 4; segment += 1) {
          const from = segment / 4;
          const to = (segment + 1) / 4;
          points.setXYZ(segment * 2, meteor.x + (tailX - meteor.x) * from, meteor.y + (tailY - meteor.y) * from, 0.15);
          points.setXYZ(segment * 2 + 1, meteor.x + (tailX - meteor.x) * to, meteor.y + (tailY - meteor.y) * to, 0.15);
        }
        points.needsUpdate = true;
        meteor.material.opacity = Math.max(0, fade * 0.68);
        if (meteor.age >= meteor.life || meteor.x < -halfW - 1 || meteor.y < -halfH - 1) {
          meteor.head.visible = false;
          meteor.trail.visible = false;
          meteor.delay = random(0.12, 0.85);
        }
      });
    }
    renderer.render(scene, camera);
    if (!reduceMotion) animationFrame = window.requestAnimationFrame(draw);
  };
  draw(performance.now());

  return () => {
    window.cancelAnimationFrame(animationFrame);
    observer.disconnect();
    scene.traverse(object => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
      else object.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}

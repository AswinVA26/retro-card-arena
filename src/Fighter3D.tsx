
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Fighter3DProps = { id: string; color: string; rarity: string };

const PALETTES: Record<string, { primary: string; secondary: string; glow: string }> = {
  cyan: { primary: '#168ca8', secondary: '#7ff4ff', glow: '#39dff5' },
  red: { primary: '#a52c3c', secondary: '#ff9c78', glow: '#ff5c68' },
  violet: { primary: '#6541a3', secondary: '#d5a2ff', glow: '#a76cff' },
  gold: { primary: '#a87822', secondary: '#ffe09a', glow: '#ffc84d' },
  ice: { primary: '#527e9b', secondary: '#d4f4ff', glow: '#8edfff' },
  green: { primary: '#32764c', secondary: '#b5f08b', glow: '#8be36c' },
  orange: { primary: '#b65d24', secondary: '#ffd18a', glow: '#ff9b42' },
  blue: { primary: '#315a9d', secondary: '#9bc7ff', glow: '#6aa7ff' },
};

const seedFromId = (id: string) => {
  const value = Number(id.replace(/\D/g, ''));
  return Number.isFinite(value) && value > 0 ? value : 1;
};

function randomFrom(seed: number) {
  let state = (seed * 9301 + 49297) % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

function buildFighter(scene: THREE.Scene, id: string, color: string, rarity: string) {
  const random = randomFrom(seedFromId(id));
  const choose = <T,>(items: T[]): T => items[Math.floor(random() * items.length)];
  const palette = PALETTES[color] || PALETTES.blue;
  const accent = new THREE.Color(palette.secondary);
  const main = new THREE.Color(palette.primary);
  const dark = main.clone().multiplyScalar(0.48);
  const rareMetal = rarity === 'LEGEND' ? '#ffe08a' : rarity === 'EPIC' ? '#c4b5fd' : '#d4dce8';
  const makeMaterial = (hex: string | THREE.Color, metalness = 0.42, roughness = 0.48) =>
    new THREE.MeshStandardMaterial({ color: hex, metalness, roughness, flatShading: true });
  const armor = makeMaterial(main, 0.62, 0.34);
  const armorDark = makeMaterial(dark, 0.55, 0.42);
  const trim = makeMaterial(rareMetal, 0.82, 0.25);
  const light = makeMaterial(accent, 0.48, 0.3);
  const shadow = makeMaterial('#171b28', 0.28, 0.7);
  const skin = makeMaterial(choose(['#c98f68', '#8c5d45', '#e0ad84', '#9c725c', '#d7a47c']), 0.08, 0.72);
  const group = new THREE.Group();

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const torsoWidth = 0.58 + random() * 0.18;
  const torsoHeight = 0.72 + random() * 0.2;
  const torsoGeometry = choose([
    new THREE.BoxGeometry(torsoWidth, torsoHeight, 0.42),
    new THREE.CylinderGeometry(0.27, 0.39, torsoHeight, 7),
    new THREE.DodecahedronGeometry(0.43, 0),
  ]);
  const torso = add(torsoGeometry, armor, 0, 1.34, 0);
  torso.scale.y = torsoHeight / 0.86;

  const headGeometry = choose([
    new THREE.IcosahedronGeometry(0.31, 0),
    new THREE.DodecahedronGeometry(0.32, 0),
    new THREE.SphereGeometry(0.3, 8, 6),
    new THREE.BoxGeometry(0.52, 0.55, 0.48),
  ]);
  const head = add(headGeometry, skin, 0, 2.08, 0.015);
  head.scale.set(0.96 + random() * 0.2, 0.96 + random() * 0.18, 0.9 + random() * 0.2);

  add(new THREE.BoxGeometry(0.39, 0.13, 0.075), light, 0, 2.09, 0.285);
  const eyeMaterial = makeMaterial('#101521', 0.2, 0.22);
  add(new THREE.BoxGeometry(0.065, 0.035, 0.025), eyeMaterial, -0.105, 2.105, 0.33);
  add(new THREE.BoxGeometry(0.065, 0.035, 0.025), eyeMaterial, 0.105, 2.105, 0.33);

  add(new THREE.BoxGeometry(0.47, 0.36, 0.105), armorDark, 0, 1.42, 0.235);
  add(new THREE.BoxGeometry(0.19, 0.2, 0.07), trim, 0, 1.43, 0.3);
  add(new THREE.BoxGeometry(0.34, 0.08, 0.12), trim, 0, 1.78, 0.12);

  for (const side of [-1, 1]) {
    add(new THREE.DodecahedronGeometry(0.22 + random() * 0.06, 0), choose([armor, armorDark, trim]), side * 0.49, 1.69, 0);
    add(new THREE.CylinderGeometry(0.12, 0.15, 0.62, 6), armorDark, side * 0.54, 1.28, 0, 0, 0, side * -0.12);
    add(new THREE.DodecahedronGeometry(0.14, 0), trim, side * 0.57, 0.94, 0.02);
    add(new THREE.CylinderGeometry(0.15, 0.19, 0.62, 6), armor, side * 0.22, 0.52, 0);
    add(new THREE.BoxGeometry(0.27, 0.17, 0.36), armorDark, side * 0.22, 0.17, 0.08);
    add(new THREE.BoxGeometry(0.31, 0.08, 0.4), trim, side * 0.22, 0.26, 0.08);
  }

  const helmetType = Math.floor(random() * 6);
  if (helmetType === 0) {
    add(new THREE.ConeGeometry(0.17, 0.42, 5), trim, -0.17, 2.42, 0, 0, 0, -0.24);
    add(new THREE.ConeGeometry(0.17, 0.42, 5), trim, 0.17, 2.42, 0, 0, 0, 0.24);
  } else if (helmetType === 1) {
    add(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 7), trim, 0, 2.38, 0);
    for (let i = -1; i <= 1; i += 1) add(new THREE.ConeGeometry(0.075, 0.22, 4), light, i * 0.16, 2.55, 0);
  } else if (helmetType === 2) {
    add(new THREE.BoxGeometry(0.58, 0.18, 0.55), armorDark, 0, 2.37, 0);
    add(new THREE.ConeGeometry(0.11, 0.34, 5), trim, 0, 2.61, 0);
  } else if (helmetType === 3) {
    add(new THREE.TorusGeometry(0.37, 0.035, 5, 12), trim, 0, 2.48, 0, 0.18, 0, 0);
  } else if (helmetType === 4) {
    add(new THREE.ConeGeometry(0.25, 0.55, 5), armorDark, 0, 2.43, -0.02);
    add(new THREE.ConeGeometry(0.08, 0.27, 5), light, 0.02, 2.74, 0.03);
  } else {
    add(new THREE.BoxGeometry(0.63, 0.22, 0.54), armor, 0, 2.37, 0);
    add(new THREE.BoxGeometry(0.11, 0.36, 0.1), trim, 0, 2.59, 0.05);
  }

  const backStyle = Math.floor(random() * 4);
  if (backStyle === 0) {
    add(new THREE.BoxGeometry(0.74, 0.88, 0.075), armorDark, 0, 1.3, -0.29, 0.08, 0, 0.04);
  } else if (backStyle === 1) {
    for (const side of [-1, 1]) add(new THREE.ConeGeometry(0.24, 0.78, 5), light, side * 0.53, 1.62, -0.2, 0, 0, side * -0.72);
  } else if (backStyle === 2) {
    add(new THREE.BoxGeometry(0.42, 0.5, 0.28), trim, 0, 1.42, -0.35);
    add(new THREE.SphereGeometry(0.18, 7, 5), light, 0, 1.72, -0.44);
  } else {
    add(new THREE.TorusGeometry(0.49, 0.055, 5, 9), trim, 0, 1.5, -0.42, 0.2, 0, 0);
  }

  const weaponType = Math.floor(random() * 5);
  const weaponX = 0.82;
  if (weaponType === 0) {
    add(new THREE.CylinderGeometry(0.035, 0.045, 0.86, 6), trim, weaponX, 1.45, 0.02, 0, 0, -0.08);
    add(new THREE.BoxGeometry(0.13, 0.7, 0.07), light, weaponX, 1.94, 0.02, 0, 0, -0.08);
    add(new THREE.DodecahedronGeometry(0.14, 0), trim, weaponX, 2.34, 0.02);
  } else if (weaponType === 1) {
    add(new THREE.CylinderGeometry(0.045, 0.055, 1.05, 6), armorDark, weaponX, 1.35, 0);
    add(new THREE.BoxGeometry(0.43, 0.27, 0.24), trim, weaponX, 1.96, 0);
    add(new THREE.DodecahedronGeometry(0.13, 0), light, weaponX, 1.96, 0.13);
  } else if (weaponType === 2) {
    add(new THREE.CylinderGeometry(0.035, 0.045, 1.25, 6), armorDark, weaponX, 1.5, 0);
    add(new THREE.ConeGeometry(0.13, 0.38, 5), light, weaponX, 2.31, 0);
  } else if (weaponType === 3) {
    add(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 6), trim, weaponX, 1.44, 0);
    add(new THREE.SphereGeometry(0.2, 7, 5), light, weaponX, 2, 0);
    add(new THREE.TorusGeometry(0.25, 0.025, 5, 9), trim, weaponX, 2, 0, 0.5, 0, 0);
  } else {
    add(new THREE.BoxGeometry(0.42, 0.12, 0.1), trim, -0.78, 1.43, 0.19, 0, 0, -0.2);
    add(new THREE.CircleGeometry(0.27, 7), armor, -0.78, 1.43, 0.24);
    add(new THREE.DodecahedronGeometry(0.11, 0), light, -0.78, 1.43, 0.3);
  }

  if (random() > 0.38) add(new THREE.ConeGeometry(0.1, 0.24, 5), trim, choose([-0.48, 0.48]), 1.83 + random() * 0.12, 0.08, 0, 0, choose([-0.5, 0.5]));
  if (random() > 0.52) add(new THREE.TorusGeometry(0.16, 0.035, 5, 8), light, choose([-0.22, 0.22]), 0.78, 0.15, 0.9, 0, 0);

  add(new THREE.CylinderGeometry(0.46, 0.52, 0.08, 8), shadow, 0, 0.02, 0);
  add(new THREE.TorusGeometry(0.43, 0.018, 4, 16), trim, 0, 0.07, 0);
  group.rotation.y = -0.2 + random() * 0.4;
  group.rotation.x = -0.035;
  scene.add(group);
}

export default function Fighter3D({ id, color, rarity }: Fighter3DProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = host.current;
    if (!node) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const dispose = () => {
      resizeObserver?.disconnect();
      resizeObserver = null;
      if (scene) {
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
      }
      scene = null;
      camera = null;
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
        renderer = null;
      }
    };

    const render = () => {
      if (!renderer || !camera || !node) return;
      const width = Math.max(1, node.clientWidth);
      const height = Math.max(1, node.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene!, camera);
    };

    const create = () => {
      if (renderer || !node) return;
      const width = Math.max(1, node.clientWidth);
      const height = Math.max(1, node.clientHeight);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
      camera.position.set(0, 1.48, 4.65);
      camera.lookAt(0, 1.28, 0);
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      node.appendChild(renderer.domElement);
      scene.add(new THREE.HemisphereLight(0xddeaff, 0x202030, 2.0));
      const key = new THREE.DirectionalLight(0xffffff, 3.1);
      key.position.set(2.5, 4, 4);
      scene.add(key);
      const rim = new THREE.PointLight(PALETTES[color]?.glow || '#6aa7ff', 3.5, 8);
      rim.position.set(-2, 2.2, -1);
      scene.add(rim);
      buildFighter(scene, id, color, rarity);
      render();
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(render);
        resizeObserver.observe(node);
      }
    };

    if (typeof IntersectionObserver === 'undefined') {
      create();
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) create();
          else dispose();
        });
      }, { rootMargin: '180px 0px' });
      observer.observe(node);
      return () => {
        observer.disconnect();
        dispose();
      };
    }

    return () => dispose();
  }, [id, color, rarity]);

  return <div ref={host} className="fighter3d-wrap" role="img" aria-label={`Original low-poly 3D fighter ${id}`} />;
}

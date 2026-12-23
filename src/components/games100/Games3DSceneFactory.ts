import * as THREE from 'three';
import { createContactShadowTexture } from '../../utils/threeSetup';

export interface ParticleBurstItem {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function create3DLabelTexture(
  text: string,
  bgHex: string,
  fgHex = '#FFFFFF',
  borderHex = 'rgba(255,255,255,0.85)',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = fgHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const len = text.length;
    const size = len > 22 ? 32 : len > 14 ? 42 : len > 7 ? 56 : 74;
    ctx.font = `900 ${size}px Cairo, Plus Jakarta Sans, sans-serif`;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function spawn3DBurst(
  scene: THREE.Scene,
  origin: THREE.Vector3,
  bursts: ParticleBurstItem[],
  colors = [0xfbbf24, 0x38bdf8, 0xf43f5e, 0x10b981, 0xa855f7],
  count = 18
) {
  const geo = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: colors[i % colors.length],
      roughness: 0.25,
      metalness: 0.35,
      emissive: colors[i % colors.length],
      emissiveIntensity: 0.35,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(origin);
    scene.add(mesh);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 2.2 + Math.random() * 3.4;
    bursts.push({
      mesh,
      vel: new THREE.Vector3(
        Math.cos(angle) * speed,
        3.2 + Math.random() * 3.6,
        Math.sin(angle) * speed * 0.7
      ),
      life: 0,
      maxLife: 1.0 + Math.random() * 0.45,
    });
  }
}

export function update3DBursts(scene: THREE.Scene, bursts: ParticleBurstItem[], delta: number) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.life += delta;
    if (p.life >= p.maxLife) {
      scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
      if (i === 0) p.mesh.geometry.dispose();
      bursts.splice(i, 1);
      continue;
    }
    p.vel.y -= 9.5 * delta;
    p.mesh.position.addScaledVector(p.vel, delta);
    p.mesh.rotation.x += delta * 7;
    p.mesh.rotation.y += delta * 5;
    const s = Math.max(0.01, 1 - p.life / p.maxLife);
    p.mesh.scale.setScalar(s);
  }
}

export function addGroundedShadow(
  parent: THREE.Group,
  shadowTex: THREE.CanvasTexture,
  scale = 1.4,
  y = 0.02
) {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(scale, scale),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = y;
  parent.add(shadow);
  return shadow;
}

/**
 * Builds composite 3–9 part procedural 3D PBR hero actors with realistic material contrasts
 */
export function buildProceduralActor(
  variant: string,
  primaryHex: string,
  shadowTex?: THREE.CanvasTexture
): THREE.Group {
  const root = new THREE.Group();
  const sTex = shadowTex ?? createContactShadowTexture();
  addGroundedShadow(root, sTex, 1.5);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    roughness: 0.28,
    metalness: 0.22,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
    metalness: 0.05,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.9,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.72,
    metalness: 0.1,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    metalness: 0.85,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1,
  });

  if (variant === 'rocket' || variant === 'meteor_shield') {
    const body = new THREE.Group();
    body.position.y = 0.75;
    body.rotation.z = -Math.PI / 2;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.1, 20), creamMat);
    hull.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 20), primaryMat);
    nose.position.y = 0.8;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.05, 10, 24), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.18;
    const port = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), glassMat);
    port.position.set(0, 0.18, 0.27);
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.36), primaryMat);
    finL.position.set(-0.34, -0.35, 0);
    const finR = finL.clone();
    finR.position.x = 0.34;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 16), metalMat);
    nozzle.position.y = -0.62;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.46, 14),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    flame.rotation.x = Math.PI;
    flame.position.y = -0.92;
    flame.name = 'flame';
    body.add(hull, nose, ring, port, finL, finR, nozzle, flame);
    root.add(body);
    return root;
  }

  if (variant === 'car' || variant === 'coaster' || variant === 'relay') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 0.78), primaryMat);
    chassis.position.y = 0.34;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.34, 0.64), glassMat);
    cabin.position.set(-0.08, 0.65, 0);
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.8), goldMat);
    spoiler.position.set(-0.66, 0.62, 0);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.82), metalMat);
    bumper.position.set(0.72, 0.26, 0);
    root.add(chassis, cabin, spoiler, bumper);
    const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 18);
    const hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.16, 12);
    for (const [wx, wz] of [
      [0.46, 0.42],
      [0.46, -0.42],
      [-0.46, 0.42],
      [-0.46, -0.42],
    ]) {
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.22, wz);
      const h = new THREE.Mesh(hubGeo, metalMat);
      h.rotation.x = Math.PI / 2;
      h.position.copy(w.position);
      root.add(w, h);
    }
    return root;
  }

  if (variant === 'boat' || variant === 'submarine') {
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 1.35, 18), primaryMat);
    hull.rotation.z = Math.PI / 2;
    hull.position.y = 0.32;
    hull.castShadow = true;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.56), creamMat);
    deck.position.y = 0.56;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 10), metalMat);
    mast.position.set(0, 1.15, 0);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.68), goldMat);
    sail.position.set(0.06, 1.25, 0);
    const cabin = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), glassMat);
    cabin.position.set(-0.22, 0.72, 0);
    root.add(hull, deck, mast, sail, cabin);
    return root;
  }

  if (variant === 'balloon_race') {
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
    );
    basket.position.y = 0.35;
    basket.castShadow = true;
    const ropeMat = metalMat;
    for (const [rx, rz] of [
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), ropeMat);
      rope.position.set(rx, 0.74, rz);
      root.add(rope);
    }
    const envelope = new THREE.Mesh(new THREE.SphereGeometry(0.58, 22, 18), primaryMat);
    envelope.scale.set(1, 1.25, 1);
    envelope.position.y = 1.48;
    envelope.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 10, 24), goldMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 1.48;
    root.add(basket, envelope, stripe);
    return root;
  }

  if (variant === 'boss' || variant === 'knight') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.65), primaryMat);
    torso.position.y = 0.75;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), creamMat);
    head.position.y = 1.45;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.35, 6), goldMat);
    crown.position.y = 1.88;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.25), glassMat);
    visor.position.set(0, 1.46, 0.28);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 16), metalMat);
    shield.rotation.z = Math.PI / 2;
    shield.position.set(0.54, 0.8, 0.18);
    root.add(torso, head, crown, visor, shield);
    return root;
  }

  if (variant === 'gift_box' || variant === 'swap_boxes') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 1.1), primaryMat);
    box.position.y = 0.5;
    box.castShadow = true;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 1.22), primaryMat);
    lid.position.y = 1.05;
    lid.name = 'lid';
    const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.2), goldMat);
    ribbonA.position.y = 1.05;
    const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 1.24), goldMat);
    ribbonB.position.y = 1.05;
    const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 18), goldMat);
    bowL.position.set(-0.14, 1.24, 0);
    bowL.rotation.y = Math.PI / 4;
    const bowR = bowL.clone();
    bowR.position.x = 0.14;
    bowR.rotation.y = -Math.PI / 4;
    root.add(box, lid, ribbonA, ribbonB, bowL, bowR);
    return root;
  }

  if (variant === 'trophy_gala' || variant === 'podium_climb' || variant === 'star_ladder') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.54, 0.28, 20), darkMat);
    base.position.y = 0.16;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.52, 16), goldMat);
    stem.position.y = 0.55;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.22, 0.65, 22), goldMat);
    cup.position.y = 1.08;
    cup.castShadow = true;
    const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 18, Math.PI), goldMat);
    handleL.rotation.z = Math.PI / 2;
    handleL.position.set(-0.4, 1.12, 0);
    const handleR = handleL.clone();
    handleR.rotation.z = -Math.PI / 2;
    handleR.position.x = 0.4;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glassMat);
    gem.position.y = 1.56;
    root.add(base, stem, cup, handleL, handleR, gem);
    return root;
  }

  // Generic playful 3D character / mascot / chess-like token for climber, runner, etc.
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.2, 20), metalMat);
  base.position.y = 0.12;
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.85, 20), primaryMat);
  body.position.y = 0.62;
  body.castShadow = true;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 10, 20), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.96;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 18), creamMat);
  head.position.y = 1.24;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.28, 14), primaryMat);
  cap.position.y = 1.54;
  root.add(base, body, collar, head, cap);
  return root;
}

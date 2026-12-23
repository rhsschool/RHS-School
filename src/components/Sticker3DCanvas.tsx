import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AnimatedStickerDef } from '../data/stampsAndStickers';
import { Language } from '../i18n';
import {
  createContactShadowTexture,
  createStudioThreeContext,
  hasWebGLSupport,
} from '../utils/threeSetup';

interface Sticker3DCanvasProps {
  sticker: AnimatedStickerDef;
  language: Language;
  darkMode?: boolean;
  triggerKey?: number;
  onPop?: () => void;
  onInteract?: () => void;
}

const _dummy = new THREE.Object3D();
const _sparklePalette = [0xfacc15, 0xf43f5e, 0x38bdf8, 0xa855f7, 0x34d399];

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.48, hh * 0.48);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function buildStickerFrontFallbackTexture(
  sticker: AnimatedStickerDef,
  language: Language,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, sticker.gradFrom);
    grad.addColorStop(0.55, '#FFFFFF');
    grad.addColorStop(1, sticker.gradTo);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = sticker.border;
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, size - 36, size - 36);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '156px sans-serif';
    ctx.fillText(sticker.emoji, size / 2, size * 0.37);

    ctx.fillStyle = '#0F172A';
    const title = language === 'ar' ? sticker.ar : sticker.en;
    ctx.font = `900 ${title.length > 22 ? 32 : 38}px Cairo, Plus Jakarta Sans, sans-serif`;
    ctx.fillText(title, size / 2, size * 0.69, size - 64);

    ctx.fillStyle = sticker.border;
    ctx.font = '800 22px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(language === 'ar' ? sticker.badgeAr : sticker.badgeEn, size / 2, size * 0.83, size - 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildStickerBackSealTexture(
  sticker: AnimatedStickerDef,
  language: Language,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 24, size / 2, size / 2, size * 0.65);
    grad.addColorStop(0, '#FFFBEB');
    grad.addColorStop(0.65, sticker.gradFrom);
    grad.addColorStop(1, sticker.gradTo);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = sticker.border;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 214, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = sticker.border;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 192, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '76px sans-serif';
    ctx.fillText(sticker.accentEmoji || '⭐', size / 2, size * 0.34);

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 32px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText('RHS School', size / 2, size * 0.54);

    ctx.fillStyle = sticker.border;
    ctx.font = '800 24px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(
      language === 'ar' ? 'سبورة رضوى الشافعي' : "Tr. Radwa El-Shafe'y",
      size / 2,
      size * 0.67
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const Sticker3DCanvas: React.FC<Sticker3DCanvasProps> = ({
  sticker,
  language,
  darkMode = false,
  triggerKey = 0,
  onPop,
  onInteract,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const onPopRef = useRef(onPop);
  const onInteractRef = useRef(onInteract);
  onPopRef.current = onPop;
  onInteractRef.current = onInteract;

  const popImpulseRef = useRef<() => void>(() => {});
  const [fallbackMode, setFallbackMode] = useState<boolean>(() => !hasWebGLSupport());
  const [fallbackPopping, setFallbackPopping] = useState(false);

  useEffect(() => {
    popImpulseRef.current();
  }, [triggerKey]);

  useEffect(() => {
    if (fallbackMode || !mountRef.current) return;
    const container = mountRef.current;
    let alive = true;

    const bgHex = darkMode ? 0x0f172a : 0xeff6ff;
    const threeCtx = createStudioThreeContext(container, {
      backgroundColor: bgHex,
      fogNear: 12,
      fogFar: 28,
      fov: 38,
      cameraPosition: [0, 0.45, 6.2],
      cameraTarget: [0, -0.06, 0],
      enableOrbit: true,
      minDistance: 4.2,
      maxDistance: 9.2,
      maxPolarAngle: Math.PI * 0.72,
      onContextLost: () => setFallbackMode(true),
    });

    if (threeCtx.controls) {
      threeCtx.controls.minPolarAngle = Math.PI * 0.22;
      threeCtx.controls.enablePan = false;
    }

    const { scene, renderer, maxAnisotropy, controls } = threeCtx;
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Metallic outer beveled frame collar
    const outerFrameShape = createRoundedRectShape(3.26, 3.26, 0.44);
    const outerFrameGeo = new THREE.ExtrudeGeometry(outerFrameShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.055,
      bevelSegments: 4,
    });
    outerFrameGeo.center();
    const borderColor = new THREE.Color(sticker.border || '#D97706');
    const outerFrameMat = new THREE.MeshPhysicalMaterial({
      color: borderColor,
      metalness: 0.78,
      roughness: 0.2,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const outerFrameMesh = new THREE.Mesh(outerFrameGeo, outerFrameMat);
    outerFrameMesh.castShadow = !threeCtx.isSoftwareGl;
    outerFrameMesh.receiveShadow = !threeCtx.isSoftwareGl;
    rootGroup.add(outerFrameMesh);

    // 2. Ceramic pearl glossy inner plaque body (roughness contrast >= 0.25 vs metallic collar/gems)
    const innerCardShape = createRoundedRectShape(2.96, 2.96, 0.34);
    const innerCardGeo = new THREE.ExtrudeGeometry(innerCardShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    innerCardGeo.center();
    const innerCardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.48,
      metalness: 0.04,
      clearcoat: 0.8,
      clearcoatRoughness: 0.16,
    });
    const innerCardMesh = new THREE.Mesh(innerCardGeo, innerCardMat);
    innerCardMesh.castShadow = !threeCtx.isSoftwareGl;
    rootGroup.add(innerCardMesh);

    // 3. Front high-res sticker artwork plane
    const fallbackTex = buildStickerFrontFallbackTexture(sticker, language, maxAnisotropy);
    const frontMat = new THREE.MeshStandardMaterial({
      map: fallbackTex,
      roughness: 0.38,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const frontGeo = new THREE.PlaneGeometry(2.74, 2.74);
    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.z = 0.156;
    rootGroup.add(frontMesh);

    // Load sharp PNG artwork for the front face
    let loadedArtTex: THREE.Texture | null = null;
    if (sticker.imageUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(
        sticker.imageUrl,
        (tex) => {
          if (!alive) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAnisotropy;
          tex.needsUpdate = true;
          loadedArtTex = tex;
          frontMat.map = tex;
          frontMat.needsUpdate = true;
        },
        undefined,
        () => {
          // Keep clean procedural canvas texture if load fails
        }
      );
    }

    // 4. Reverse collector RHS School seal plane
    const backSealTex = buildStickerBackSealTexture(sticker, language, maxAnisotropy);
    const backMat = new THREE.MeshStandardMaterial({
      map: backSealTex,
      roughness: 0.35,
      metalness: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const backGeo = new THREE.PlaneGeometry(2.7, 2.7);
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -0.156;
    rootGroup.add(backMesh);

    // 5. Four sculpted 3D orbiting star/gem accents around plaque corners
    const starShape = createStarShape(0.24, 0.11, 5);
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    starGeo.center();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      metalness: 0.9,
      roughness: 0.14,
      clearcoat: 0.7,
    });
    const accentGemMat = new THREE.MeshPhysicalMaterial({
      color: borderColor,
      metalness: 0.82,
      roughness: 0.16,
      clearcoat: 0.8,
    });
    const charmPositions: Array<[number, number, number]> = [
      [-1.72, 1.52, 0.14],
      [1.72, 1.52, -0.06],
      [-1.78, -1.36, -0.06],
      [1.78, -1.36, 0.14],
    ];
    const charms: THREE.Mesh[] = charmPositions.map(([x, y, z], idx) => {
      const m = new THREE.Mesh(starGeo, idx % 2 === 0 ? goldMat : accentGemMat);
      m.position.set(x, y, z);
      rootGroup.add(m);
      return m;
    });

    // 6. Grounded turntable ring + radial contact shadow beneath plaque
    const turntableGroup = new THREE.Group();
    turntableGroup.position.set(0, -1.94, 0);
    scene.add(turntableGroup);

    const ringGeo = new THREE.TorusGeometry(1.48, 0.045, 14, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: borderColor,
      metalness: 0.78,
      roughness: 0.22,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    turntableGroup.add(ringMesh);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: darkMode ? 0.65 : 0.42,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.04;
    turntableGroup.add(shadowMesh);

    // 7. Instanced 3D sparkle burst particles (24 diamond crystals)
    const PARTICLE_COUNT = 24;
    const sparkleGeo = new THREE.OctahedronGeometry(0.085, 0);
    const sparkleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.72,
      emissive: 0xfef08a,
      emissiveIntensity: 0.35,
    });
    const sparkles = new THREE.InstancedMesh(sparkleGeo, sparkleMat, PARTICLE_COUNT);
    sparkles.frustumCulled = false;
    const sparkleData = Array.from({ length: PARTICLE_COUNT }, (_, idx) => {
      const col = new THREE.Color(_sparklePalette[idx % _sparklePalette.length]);
      sparkles.setColorAt(idx, col);
      return {
        vx: 0,
        vy: 0,
        vz: 0,
        px: 0,
        py: 0,
        pz: 0,
        life: 0,
        maxLife: 1,
        rotSpeed: 4 + (idx % 5) * 1.5,
      };
    });
    if (sparkles.instanceColor) sparkles.instanceColor.needsUpdate = true;
    scene.add(sparkles);

    // Animation state (spring + spin + sparkle burst)
    let scaleVal = 0.74;
    let scaleVel = 6.2;
    let spinRemaining = Math.PI * 2;
    let userOrbiting = false;

    const triggerBurst = (withFullSpin: boolean) => {
      scaleVel = Math.max(scaleVel, 5.2);
      if (withFullSpin) {
        spinRemaining = Math.PI * 2;
      }
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ang = (i / PARTICLE_COUNT) * Math.PI * 2 + Math.random() * 0.25;
        const speed = 2.6 + Math.random() * 2.8;
        sparkleData[i].px = Math.cos(ang) * 0.4;
        sparkleData[i].py = Math.sin(ang) * 0.4;
        sparkleData[i].pz = (Math.random() - 0.5) * 0.6;
        sparkleData[i].vx = Math.cos(ang) * speed;
        sparkleData[i].vy = Math.sin(ang) * speed + 1.1;
        sparkleData[i].vz = (Math.random() - 0.5) * 2.4;
        sparkleData[i].life = 0.01;
        sparkleData[i].maxLife = 0.85 + Math.random() * 0.45;
      }
    };

    popImpulseRef.current = () => triggerBurst(true);
    // Entrance celebration burst
    triggerBurst(true);

    const handleControlStart = () => {
      userOrbiting = true;
      spinRemaining = 0;
      onInteractRef.current?.();
    };
    const handleControlEnd = () => {
      userOrbiting = false;
    };
    controls?.addEventListener('start', handleControlStart);
    controls?.addEventListener('end', handleControlEnd);

    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 7) {
        triggerBurst(true);
        onPopRef.current?.();
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let currentSpinAngle = -0.35;
    threeCtx.startLoop((delta, elapsed) => {
      // Second-order spring scale bounce
      const force = (1 - scaleVal) * 145 - scaleVel * 12;
      scaleVel += force * delta;
      scaleVal = THREE.MathUtils.clamp(scaleVal + scaleVel * delta, 0.5, 1.38);

      // Gentle levitation & playful 3D sway
      const bobY = Math.sin(elapsed * 2.4) * 0.085;
      rootGroup.position.y = bobY;
      rootGroup.scale.setScalar(scaleVal);

      if (spinRemaining > 0.01) {
        const step = Math.min(spinRemaining, Math.max(spinRemaining * 5.2, 2.2) * delta);
        currentSpinAngle += step;
        spinRemaining -= step;
      } else if (!userOrbiting) {
        const idleTarget = Math.sin(elapsed * 1.35) * 0.24;
        currentSpinAngle = THREE.MathUtils.damp(currentSpinAngle, idleTarget, 2.8, delta);
      }

      rootGroup.rotation.y = currentSpinAngle;
      rootGroup.rotation.x = Math.sin(elapsed * 1.65) * 0.06;
      rootGroup.rotation.z = Math.cos(elapsed * 1.4) * 0.04;

      // Animate corner 3D star charms
      for (let i = 0; i < charms.length; i++) {
        const c = charms[i];
        c.rotation.y = elapsed * (1.8 + i * 0.25);
        c.rotation.z = Math.sin(elapsed * 2.2 + i) * 0.28;
        c.position.y = charmPositions[i][1] + Math.sin(elapsed * 2.8 + i * 1.3) * 0.06;
      }

      // Update instanced 3D sparkle burst
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = sparkleData[i];
        if (p.life > 0 && p.life < p.maxLife) {
          p.life += delta;
          p.vy -= 3.6 * delta;
          p.px += p.vx * delta;
          p.py += p.vy * delta;
          p.pz += p.vz * delta;
          const t = p.life / p.maxLife;
          const sc = Math.max(0, Math.sin(t * Math.PI) * 1.25);
          _dummy.position.set(p.px, p.py, p.pz);
          _dummy.rotation.set(elapsed * p.rotSpeed, elapsed * p.rotSpeed * 0.7, 0);
          _dummy.scale.setScalar(sc);
        } else {
          p.life = 0;
          _dummy.position.set(0, -10, 0);
          _dummy.scale.setScalar(0);
        }
        _dummy.updateMatrix();
        sparkles.setMatrixAt(i, _dummy.matrix);
      }
      sparkles.instanceMatrix.needsUpdate = true;
    });

    return () => {
      alive = false;
      controls?.removeEventListener('start', handleControlStart);
      controls?.removeEventListener('end', handleControlEnd);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      if (loadedArtTex) loadedArtTex.dispose();
      fallbackTex.dispose();
      threeCtx.dispose();
    };
  }, [sticker, language, darkMode, fallbackMode]);

  if (fallbackMode) {
    return (
      <div
        onClick={() => {
          setFallbackPopping(true);
          window.setTimeout(() => setFallbackPopping(false), 500);
          onPop?.();
        }}
        style={{
          background: `linear-gradient(145deg, ${sticker.gradFrom}, #ffffff 55%, ${sticker.gradTo})`,
          borderColor: sticker.border,
          transform: 'perspective(900px) rotateY(-6deg) rotateX(4deg)',
        }}
        className={`w-full h-56 sm:h-64 rounded-2xl border-2 flex flex-col items-center justify-center p-4 cursor-pointer select-none shadow-xl transition-transform ${
          fallbackPopping ? 'animate-pop' : ''
        }`}
      >
        {sticker.imageUrl ? (
          <img
            src={sticker.imageUrl}
            alt={language === 'ar' ? sticker.ar : sticker.en}
            className="w-36 h-36 object-contain rounded-xl bg-white/95 p-1 shadow-inner"
          />
        ) : (
          <span className="text-6xl">{sticker.emoji}</span>
        )}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-56 sm:h-64 rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing select-none"
      title={
        language === 'ar'
          ? 'اسحب لتدوير الاستيكر 360° أو انقر للتشغيل والتشجيع'
          : 'Drag to rotate 360° or click to pop & celebrate'
      }
    />
  );
};

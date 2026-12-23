import * as THREE from 'three';
import { drawDetailedGlobeAtlas } from './globeTextureHelper';
import {
  createCytoplasmTexture,
  createEarthCutawayFaceTexture,
  createGraduatedGlassTexture,
  createGraniteTexture,
  createLabBenchPcbTexture,
  createMantleTexture,
  createMarbleTexture,
  createOuterCoreTexture,
  createSedimentaryStrataTexture,
  createThermometerScaleTexture,
  createVolcanicRockTextures,
  createWoodTexture,
} from './realisticScienceTextures';

export type TeacherTool3DModelKey =
  | 'ruler'
  | 'protractor'
  | 'compass'
  | 'setsquare'
  | 'calculator'
  | 'balance'
  | 'fractions'
  | 'coordinate'
  | 'solids3d'
  | 'numberline'
  | 'placevalue'
  | 'base10'
  | 'clock'
  | 'thermometer'
  | 'cylinder'
  | 'magnifier'
  | 'states'
  | 'pendulum'
  | 'circuit'
  | 'optics'
  | 'density'
  | 'waves'
  | 'atom'
  | 'molecule'
  | 'beaker'
  | 'cell'
  | 'globe'
  | 'earthLayers'
  | 'rockCycle'
  | 'volcano'
  | 'binary'
  | 'logicGates'
  | 'flowchart'
  | 'network'
  | 'timeline'
  | 'compassRose'
  | 'hourglass'
  | 'colorWheel'
  | 'piano'
  | 'valuesTree'
  | 'timer'
  | 'stageCard';

export type MaterialFinish3D = 'studio' | 'metallic' | 'wood' | 'glass';

export interface TeacherTool3DState {
  explode: number; // 0..1
  actionCount: number; // increments when user clicks interactive action
  finish: MaterialFinish3D;
  playing: boolean;
}

export interface BuiltTeacherTool3D {
  group: THREE.Group;
  actionLabelAr: string;
  actionLabelEn: string;
  defaultCameraPos: [number, number, number];
  defaultTarget: [number, number, number];
  update: (delta: number, elapsed: number, state: TeacherTool3DState) => void;
}

const FINISH_CONFIG: Record<
  MaterialFinish3D,
  { metalnessBoost: number; roughnessOverride?: number; tint?: number; glassOpacity?: number }
> = {
  studio: { metalnessBoost: 0 },
  metallic: { metalnessBoost: 0.72, roughnessOverride: 0.24 },
  wood: { metalnessBoost: -0.25, roughnessOverride: 0.76, tint: 0xd9b382 },
  glass: { metalnessBoost: 0.05, roughnessOverride: 0.14, glassOpacity: 0.58 },
};

/** Maps every toolId in TEACHER_TOOLS_CATALOG (and standalone board tools) to a rich procedural 3D model. */
export function resolve3DModelKey(toolId: string): TeacherTool3DModelKey {
  const id = (toolId || '').toLowerCase();
  if (id.includes('ruler')) return 'ruler';
  if (id.includes('protractor')) return 'protractor';
  if (id.includes('setsquare') || id.includes('set-square') || id.includes('set_square')) return 'setsquare';
  if (id.includes('geo-compass') || id.includes('tt-geo-compass')) return 'compassRose';
  if (id.includes('compass')) return 'compass';
  if (id.includes('calculator') || id.includes('calc')) return 'calculator';
  if (id.includes('hourglass')) return 'hourglass';
  if (id.includes('timer') || id.includes('interval')) return 'timer';

  if (id.includes('algebra') || id.includes('balance') || id.includes('scale') || id.includes('compare') || id.includes('balancer')) return 'balance';
  if (id.includes('fraction') || id.includes('meal')) return 'fractions';
  if (id.includes('coordinate') || id.includes('vectors') || id.includes('graph')) return 'coordinate';
  if (id.includes('solid') || id.includes('3d')) {
    if (id.includes('globe')) return 'globe';
    if (id.includes('earth')) return 'earthLayers';
    return 'solids3d';
  }
  if (id.includes('numberline') || id.includes('number-line')) return 'numberline';
  if (id.includes('placevalue') || id.includes('budget')) return 'placevalue';
  if (id.includes('base10') || id.includes('array')) return 'base10';
  if (id.includes('clock') || id.includes('measure')) return 'clock';

  if (id.includes('thermometer')) return 'thermometer';
  if (id.includes('cylinder')) return 'cylinder';
  if (id.includes('magnifier') || id.includes('fallacy')) return 'magnifier';
  if (id.includes('states')) return 'states';
  if (id.includes('pendulum')) return 'pendulum';
  if (id.includes('circuit')) return 'circuit';
  if (id.includes('optics') || id.includes('prism')) return 'optics';
  if (id.includes('density')) return 'density';
  if (id.includes('waves') || id.includes('magnet')) return 'waves';

  if (id.includes('periodic') || id.includes('atom')) return 'atom';
  if (id.includes('bonds') || id.includes('genetics')) return 'molecule';
  if (id.includes('beaker')) return 'beaker';
  if (id.includes('cell') || id.includes('classify')) return 'cell';

  if (id.includes('globe') || id.includes('maps') || id.includes('soc-board')) return 'globe';
  if (id.includes('earth')) return 'earthLayers';
  if (id.includes('rockcycle') || id.includes('rock')) return 'rockCycle';
  if (id.includes('minerals') || id.includes('volcan')) return 'volcano';

  if (id.includes('binary')) return 'binary';
  if (id.includes('logic') || id.includes('syllogism')) return 'logicGates';
  if (id.includes('flowchart') || id.includes('project') || id.includes('investigation') || id.includes('entrepreneur')) return 'flowchart';
  if (id.includes('network') || id.includes('routes')) return 'network';
  if (id.includes('timeline') || id.includes('causes')) return 'timeline';

  if (id.includes('art') || id.includes('color')) return 'colorWheel';
  if (id.includes('music') || id.includes('piano')) return 'piano';
  if (id.includes('values') || id.includes('eco') || id.includes('rel-')) return 'valuesTree';

  return 'stageCard';
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function applyMaterialFinish(root: THREE.Object3D, finish: MaterialFinish3D) {
  const cfg = FINISH_CONFIG[finish];
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || mesh.userData.preserveMaterial) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat || !('roughness' in mat)) return;
    if (mesh.userData.baseRoughness === undefined) {
      mesh.userData.baseRoughness = mat.roughness;
      mesh.userData.baseMetalness = mat.metalness;
      mesh.userData.baseColor = mat.color.getHex();
      mesh.userData.baseTransparent = mat.transparent;
      mesh.userData.baseOpacity = mat.opacity;
    }
    const baseR = mesh.userData.baseRoughness as number;
    const baseM = mesh.userData.baseMetalness as number;
    const baseC = mesh.userData.baseColor as number;
    const baseT = Boolean(mesh.userData.baseTransparent);
    const baseO = mesh.userData.baseOpacity as number;

    if (finish === 'studio') {
      mat.roughness = baseR;
      mat.metalness = baseM;
      mat.color.setHex(baseC);
      mat.transparent = baseT;
      mat.opacity = baseO;
    } else if (finish === 'metallic') {
      mat.roughness = Math.max(0.14, Math.min(0.45, cfg.roughnessOverride ?? 0.24));
      mat.metalness = Math.min(0.96, Math.max(0.65, baseM + cfg.metalnessBoost));
      mat.color.setHex(baseC);
      mat.transparent = baseT;
      mat.opacity = baseO;
    } else if (finish === 'wood') {
      mat.roughness = cfg.roughnessOverride ?? 0.76;
      mat.metalness = 0.04;
      const c = new THREE.Color(baseC);
      c.lerp(new THREE.Color(cfg.tint ?? 0xc89d66), 0.45);
      mat.color.copy(c);
      mat.transparent = baseT;
      mat.opacity = baseO;
    } else if (finish === 'glass') {
      mat.roughness = 0.12;
      mat.metalness = 0.08;
      mat.color.setHex(baseC);
      mat.transparent = true;
      mat.opacity = Math.min(baseO, cfg.glassOpacity ?? 0.6);
    }
    mat.needsUpdate = true;
  });
}

function enableShadows(group: THREE.Object3D, cast = true, receive = true) {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && !mesh.userData.noShadow) {
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
    }
  });
}

function groundGroup(group: THREE.Group, yFloor = 0) {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (!box.isEmpty()) {
    group.position.y += yFloor - box.min.y;
  }
}

export function buildTeacherTool3D(
  modelKey: TeacherTool3DModelKey,
  meta: { titleAr: string; titleEn: string; icon?: string; maxAnisotropy?: number }
): BuiltTeacherTool3D {
  const aniso = meta.maxAnisotropy ?? 4;
  const root = new THREE.Group();
  let lastFinish: MaterialFinish3D = 'studio';
  let lastAction = -1;

  let actionLabelAr = 'تفاعل';
  let actionLabelEn = 'Interact';
  let defaultCameraPos: [number, number, number] = [4.6, 3.6, 5.4];
  let defaultTarget: [number, number, number] = [0, 1.1, 0];
  let tickImpl: (dt: number, elapsed: number, state: TeacherTool3DState) => void = () => {};

  const std = (color: number, roughness = 0.45, metalness = 0.1) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const makePedestal = (radius = 1.9, height = 0.18, color = 0x1e293b) => {
    const base = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius + 0.12, height, 40),
      std(color, 0.42, 0.25)
    );
    plate.position.y = height / 2;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.01, 0.035, 12, 48),
      std(0x38bdf8, 0.3, 0.65)
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = height;
    base.add(plate, rim);
    return base;
  };

  switch (modelKey) {
    case 'ruler': {
      actionLabelAr = 'تبديل زاوية القياس';
      actionLabelEn = 'Tilt Ruler';
      defaultCameraPos = [3.4, 3.2, 5.2];
      defaultTarget = [0, 0.5, 0];
      const tex = makeCanvasTexture(1024, 256, (ctx, w, h) => {
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#D97706';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.fillStyle = '#78350F';
        ctx.strokeStyle = '#78350F';
        ctx.font = 'bold 34px Cairo, Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        const cmCount = 15;
        const pad = 44;
        const step = (w - pad * 2) / cmCount;
        for (let i = 0; i <= cmCount * 10; i++) {
          const x = pad + (i / 10) * step;
          const isCm = i % 10 === 0;
          const isHalf = i % 5 === 0;
          ctx.lineWidth = isCm ? 4 : isHalf ? 2.6 : 1.5;
          const tickH = isCm ? 64 : isHalf ? 42 : 24;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, tickH);
          ctx.stroke();
          if (isCm) ctx.fillText(String(i / 10), x, 108);
        }
        ctx.font = 'bold 26px Plus Jakarta Sans, sans-serif';
        ctx.fillStyle = '#B45309';
        ctx.fillText('15 cm  •  RHS Precision 3D Ruler', w / 2, 206);
      }, aniso);

      const rulerPivot = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.14, 1.15),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.96 })
      );
      body.userData.preserveMaterial = true;
      const bevelEdge = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.08, 0.12), std(0xf59e0b, 0.28, 0.65));
      bevelEdge.position.set(0, 0.02, -0.58);
      const gripBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 20), std(0xd97706, 0.28, 0.72));
      gripBar.rotation.z = Math.PI / 2;
      gripBar.position.set(0, 0.16, 0.2);
      const endCapL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), std(0xb45309, 0.25, 0.8));
      endCapL.position.set(-1.1, 0.16, 0.2);
      const endCapR = endCapL.clone();
      endCapR.position.x = 1.1;
      rulerPivot.add(body, bevelEdge, gripBar, endCapL, endCapR);
      rulerPivot.position.y = 0.52;

      const pencil = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), std(0x0284c7, 0.5, 0.1));
      shaft.rotation.z = Math.PI / 2;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 16), std(0xfde68a, 0.7, 0.05));
      cone.rotation.z = -Math.PI / 2;
      cone.position.x = 1.44;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.1, 12), std(0x0f172a, 0.4, 0.2));
      tip.rotation.z = -Math.PI / 2;
      tip.position.x = 1.59;
      pencil.add(shaft, cone, tip);
      pencil.position.set(0, 0.12, 0.92);

      const deskBase = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.12, 2.8), std(0x334155, 0.65, 0.15));
      deskBase.position.y = 0.06;
      root.add(deskBase, rulerPivot, pencil);

      let tiltState = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          tiltState = (tiltState + 1) % 3;
        }
        const targetRotX = tiltState === 0 ? 0.18 : tiltState === 1 ? -0.22 : 0.78;
        rulerPivot.rotation.x += (targetRotX - rulerPivot.rotation.x) * Math.min(1, dt * 6);
        rulerPivot.position.y = 0.52 + state.explode * 0.95;
        pencil.position.z = 0.92 + state.explode * 0.65;
        gripBar.position.y = 0.16 + state.explode * 0.45;
        endCapL.position.y = gripBar.position.y;
        endCapR.position.y = gripBar.position.y;
        if (state.playing) pencil.position.x = Math.sin(elapsed * 1.4) * 1.1;
      };
      break;
    }

    case 'protractor': {
      actionLabelAr = 'تحريك مؤشر الزاوية';
      actionLabelEn = 'Sweep Angle';
      defaultCameraPos = [0, 3.3, 5.2];
      defaultTarget = [0, 1.0, 0];
      const tex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h - 22;
        const R = 468;
        ctx.fillStyle = 'rgba(224,242,254,0.92)';
        ctx.beginPath();
        ctx.arc(cx, cy, R, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.strokeStyle = '#0369A1';
        ctx.fillStyle = '#0C4A6E';
        ctx.font = 'bold 26px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let d = 0; d <= 180; d += 5) {
          const rad = (d * Math.PI) / 180;
          const isTen = d % 10 === 0;
          const r1 = R - (isTen ? 42 : 24);
          ctx.lineWidth = isTen ? 4 : 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(rad) * r1, cy - Math.sin(rad) * r1);
          ctx.lineTo(cx + Math.cos(rad) * R, cy - Math.sin(rad) * R);
          ctx.stroke();
          if (isTen && d % 20 === 0) {
            ctx.fillText(`${d}°`, cx + Math.cos(rad) * (R - 80), cy - Math.sin(rad) * (R - 80));
          }
        }
      }, aniso);

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(2.3, 2.3, 0.12, 48, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.2, metalness: 0.08, transparent: true, opacity: 0.85 })
      );
      disc.rotation.z = Math.PI / 2;
      disc.rotation.y = Math.PI / 2;
      disc.rotation.x = Math.PI / 2;
      disc.position.y = 0.22;

      const faceShape = new THREE.Shape();
      faceShape.absarc(0, 0, 2.28, 0, Math.PI, false);
      faceShape.lineTo(-2.28, 0);
      const faceGeo = new THREE.ExtrudeGeometry(faceShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
      const arcBody = new THREE.Mesh(faceGeo, std(0xbae6fd, 0.22, 0.12));
      arcBody.position.set(0, 0.2, -0.06);

      const facePlate = new THREE.Mesh(
        new THREE.CircleGeometry(2.26, 48, 0, Math.PI),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.25, metalness: 0.05 })
      );
      facePlate.userData.preserveMaterial = true;
      facePlate.position.set(0, 0.2, 0.095);

      const needlePivot = new THREE.Group();
      needlePivot.position.set(0, 0.2, 0.16);
      const needle = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.07, 0.06), std(0xe11d48, 0.3, 0.35));
      needle.position.x = 1.07;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 20), std(0x0284c7, 0.25, 0.72));
      knob.rotation.x = Math.PI / 2;
      needlePivot.add(needle, knob);

      const rimArc = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.06, 14, 48, Math.PI), std(0x0284c7, 0.28, 0.68));
      rimArc.position.set(0, 0.2, 0);

      const stand = makePedestal(2.5, 0.18, 0x0f172a);
      root.add(stand, arcBody, facePlate, rimArc, needlePivot);

      const angles = [45, 90, 120, 150, 30, 60];
      let aIdx = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          aIdx = (aIdx + 1) % angles.length;
        }
        const targetDeg = state.playing ? 90 + Math.sin(elapsed * 0.9) * 65 : angles[aIdx];
        const targetRad = (targetDeg * Math.PI) / 180;
        needlePivot.rotation.z += (targetRad - needlePivot.rotation.z) * Math.min(1, dt * 6);
        needlePivot.position.z = 0.16 + state.explode * 0.9;
        facePlate.position.z = 0.095 + state.explode * 0.45;
      };
      break;
    }

    case 'compass': {
      actionLabelAr = 'رسم دائرة 360°';
      actionLabelEn = 'Draw Circle';
      defaultCameraPos = [4.0, 3.6, 4.8];
      defaultTarget = [0, 1.35, 0];
      const stand = makePedestal(2.3, 0.16, 0x1e293b);
      const compassGroup = new THREE.Group();
      compassGroup.position.y = 0.18;

      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 24), std(0xf59e0b, 0.22, 0.85));
      hinge.rotation.x = Math.PI / 2;
      hinge.position.y = 2.65;
      const topKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.55, 20), std(0x0f172a, 0.35, 0.6));
      topKnob.position.y = 3.05;

      const leg1Pivot = new THREE.Group();
      leg1Pivot.position.set(0, 2.65, 0);
      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 2.65, 16), std(0xcbd5e1, 0.2, 0.88));
      leg1.position.y = -1.32;
      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.35, 12), std(0x334155, 0.18, 0.95));
      needle.rotation.x = Math.PI;
      needle.position.y = -2.68;
      leg1Pivot.add(leg1, needle);

      const leg2Pivot = new THREE.Group();
      leg2Pivot.position.set(0, 2.65, 0);
      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 2.45, 16), std(0xcbd5e1, 0.2, 0.88));
      leg2.position.y = -1.22;
      const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.45, 16), std(0x0284c7, 0.35, 0.5));
      holder.position.set(0.06, -2.15, 0);
      const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.3, 6), std(0xe11d48, 0.45, 0.15));
      pencil.position.set(0.06, -2.08, 0);
      const lead = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 12), std(0x0f172a, 0.3, 0.3));
      lead.rotation.x = Math.PI;
      lead.position.set(0.06, -2.76, 0);
      leg2Pivot.add(leg2, holder, pencil, lead);

      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.08), std(0xf59e0b, 0.28, 0.8));
      crossBar.position.set(0.45, 1.7, 0);

      const arcRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.035, 12, 64),
        std(0xe11d48, 0.35, 0.3)
      );
      arcRing.rotation.x = Math.PI / 2;
      arcRing.position.y = 0.21;

      compassGroup.add(hinge, topKnob, leg1Pivot, leg2Pivot, crossBar);
      root.add(stand, compassGroup, arcRing);

      let spread = 0.48;
      let sweepSpeed = 0.8;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          spread = spread === 0.48 ? 0.65 : spread === 0.65 ? 0.32 : 0.48;
          sweepSpeed = 2.0;
        } else {
          sweepSpeed += (0.85 - sweepSpeed) * Math.min(1, dt * 2);
        }
        leg1Pivot.rotation.z = -0.1;
        leg2Pivot.rotation.z += (spread - leg2Pivot.rotation.z) * Math.min(1, dt * 6);
        const r = Math.sin(spread + 0.1) * 2.65;
        arcRing.scale.setScalar(r / 1.45);
        crossBar.position.x = r * 0.3;
        crossBar.scale.x = Math.max(0.4, r / 1.2);
        if (state.playing) {
          compassGroup.rotation.y += dt * sweepSpeed;
        }
        topKnob.position.y = 3.05 + state.explode * 0.6;
        leg2Pivot.position.x = state.explode * 0.55;
        void elapsed;
      };
      break;
    }

    case 'setsquare': {
      actionLabelAr = 'تبديل نوع المثلث';
      actionLabelEn = 'Switch Triangle';
      defaultCameraPos = [2.8, 3.0, 4.9];
      defaultTarget = [0, 1.1, 0];
      const stand = makePedestal(2.3, 0.16, 0x0f172a);
      const tri45Shape = new THREE.Shape();
      tri45Shape.moveTo(-1.7, 0);
      tri45Shape.lineTo(1.7, 0);
      tri45Shape.lineTo(-1.7, 2.7);
      tri45Shape.closePath();
      const hole45 = new THREE.Path();
      hole45.moveTo(-1.15, 0.48);
      hole45.lineTo(0.42, 0.48);
      hole45.lineTo(-1.15, 1.72);
      hole45.closePath();
      tri45Shape.holes.push(hole45);

      const tri45 = new THREE.Mesh(
        new THREE.ExtrudeGeometry(tri45Shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
        std(0x10b981, 0.24, 0.15)
      );
      tri45.position.set(0, 0.2, -0.35);

      const tri60Shape = new THREE.Shape();
      tri60Shape.moveTo(-1.3, 0);
      tri60Shape.lineTo(1.3, 0);
      tri60Shape.lineTo(-1.3, 3.05);
      tri60Shape.closePath();
      const hole60 = new THREE.Path();
      hole60.moveTo(-0.82, 0.45);
      hole60.lineTo(0.32, 0.45);
      hole60.lineTo(-0.82, 1.75);
      hole60.closePath();
      tri60Shape.holes.push(hole60);

      const tri60 = new THREE.Mesh(
        new THREE.ExtrudeGeometry(tri60Shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }),
        std(0x0ea5e9, 0.24, 0.15)
      );
      tri60.position.set(0.3, 0.2, 0.22);

      const rightMark = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.18), std(0xf59e0b, 0.3, 0.5));
      rightMark.position.set(-1.54, 0.36, -0.28);

      root.add(stand, tri45, tri60, rightMark);

      let swap = false;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          swap = !swap;
        }
        const z45 = (swap ? 0.32 : -0.35) - state.explode * 0.65;
        const z60 = (swap ? -0.35 : 0.25) + state.explode * 0.65;
        tri45.position.z += (z45 - tri45.position.z) * Math.min(1, dt * 6);
        tri60.position.z += (z60 - tri60.position.z) * Math.min(1, dt * 6);
        tri45.position.x = -state.explode * 0.5;
        tri60.position.x = 0.3 + state.explode * 0.5;
        rightMark.position.z = tri45.position.z + 0.08;
        if (state.playing) {
          tri60.rotation.y = Math.sin(elapsed * 0.8) * 0.14;
        }
      };
      break;
    }

    case 'calculator': {
      actionLabelAr = 'ضغط الأزرار';
      actionLabelEn = 'Press Keys';
      defaultCameraPos = [2.6, 3.6, 4.4];
      defaultTarget = [0, 0.6, 0];
      const screenTex = makeCanvasTexture(512, 160, (ctx, w, h) => {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#A7F3D0';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('sin(30°) + √16 =', w - 24, 54);
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 58px monospace';
        ctx.fillText('4.50', w - 24, 128);
      }, aniso);

      const calc = new THREE.Group();
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.36, 4.1), std(0x1e293b, 0.35, 0.3));
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.08, 0.88), std(0x0f172a, 0.25, 0.4));
      bezel.position.set(0, 0.2, -1.35);
      const lcd = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 0.68),
        new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0x0e7490, emissiveIntensity: 0.45, roughness: 0.15 })
      );
      lcd.userData.preserveMaterial = true;
      lcd.rotation.x = -Math.PI / 2;
      lcd.position.set(0, 0.25, -1.35);

      const keyMeshes: THREE.Mesh[] = [];
      const cols = 4;
      const rows = 5;
      const keyColors = [0x0284c7, 0x334155, 0x334155, 0xf59e0b];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const isEq = r === 4 && c === 3;
          const color = isEq ? 0x10b981 : c === 3 ? 0xd97706 : r === 0 ? 0x0284c7 : 0x475569;
          const k = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.36), std(color, 0.35, 0.25));
          k.position.set(-0.81 + c * 0.54, 0.22, -0.52 + r * 0.5);
          k.userData.baseY = 0.22;
          calc.add(k);
          keyMeshes.push(k);
          void keyColors;
        }
      }
      calc.add(chassis, bezel, lcd);
      calc.rotation.x = 0.24;
      calc.position.y = 0.9;

      const stand = makePedestal(2.3, 0.18, 0x0f172a);
      root.add(stand, calc);

      let pressIdx = -1;
      let pressTimer = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          pressIdx = (pressIdx + 3) % keyMeshes.length;
          pressTimer = 0.55;
        }
        pressTimer = Math.max(0, pressTimer - dt);
        keyMeshes.forEach((k, idx) => {
          const active = idx === pressIdx && pressTimer > 0;
          const targetY = (k.userData.baseY as number) + state.explode * 0.55 - (active ? 0.08 : 0);
          k.position.y += (targetY - k.position.y) * Math.min(1, dt * 14);
        });
        lcd.position.y = 0.25 + state.explode * 0.35;
        if (state.playing) {
          calc.rotation.y = Math.sin(elapsed * 0.6) * 0.12;
        }
      };
      break;
    }

    case 'balance': {
      actionLabelAr = 'موازنة الكفتين';
      actionLabelEn = 'Balance Weights';
      defaultCameraPos = [0, 3.0, 6.2];
      defaultTarget = [0, 1.4, 0];
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 1.2), std(0x334155, 0.45, 0.35));
      base.position.y = 0.11;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 24), std(0xf59e0b, 0.24, 0.85));
      pillar.position.y = 1.25;
      const beamPivot = new THREE.Group();
      beamPivot.position.y = 2.35;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 0.22), std(0xfbbf24, 0.22, 0.88));
      const panL = new THREE.Group();
      panL.position.set(-1.95, 0, 0);
      const chainL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 8), std(0x94a3b8, 0.2, 0.9));
      chainL.position.y = -0.64;
      const plateL = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 0.1, 28), std(0xe2e8f0, 0.2, 0.85));
      plateL.position.y = -1.28;
      const weightL1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), std(0x0284c7, 0.3, 0.4));
      weightL1.position.set(-0.18, -1.0, 0);
      const weightL2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 20), std(0x0ea5e9, 0.3, 0.4));
      weightL2.position.set(0.26, -1.05, 0);
      panL.add(chainL, plateL, weightL1, weightL2);

      const panR = new THREE.Group();
      panR.position.set(1.95, 0, 0);
      const chainR = chainL.clone();
      const plateR = plateL.clone();
      const weightR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), std(0xe11d48, 0.3, 0.35));
      weightR.position.set(0, -0.94, 0);
      panR.add(chainR, plateR, weightR);

      beamPivot.add(beam, panL, panR);
      const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 16), std(0xe11d48, 0.3, 0.4));
      pointer.position.y = 2.65;
      root.add(base, pillar, beamPivot, pointer);

      const tilts = [0.22, 0, -0.22];
      let tIdx = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          tIdx = (tIdx + 1) % tilts.length;
        }
        const targetTilt = state.playing ? Math.sin(elapsed * 1.4) * 0.16 : tilts[tIdx];
        beamPivot.rotation.z += (targetTilt - beamPivot.rotation.z) * Math.min(1, dt * 5);
        panL.rotation.z = -beamPivot.rotation.z;
        panR.rotation.z = -beamPivot.rotation.z;
        weightL1.position.y = -1.0 + state.explode * 0.55;
        weightR.position.y = -0.94 + state.explode * 0.55;
      };
      break;
    }

    case 'fractions': {
      actionLabelAr = 'تقسيم وفرد الشرائح';
      actionLabelEn = 'Explode Slices';
      defaultCameraPos = [3.6, 3.8, 4.4];
      defaultTarget = [0, 0.4, 0];
      const stand = makePedestal(2.3, 0.16, 0x1e293b);
      const slices: Array<{ mesh: THREE.Mesh; angle: number }> = [];
      const colors = [0xef4444, 0xf97316, 0xf59e0b, 0x10b981, 0x0ea5e9, 0x6366f1, 0x8b5cf6, 0xec4899];
      const count = 8;
      const seg = (Math.PI * 2) / count;
      for (let i = 0; i < count; i++) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.absarc(0, 0, 1.55, i * seg + 0.03, (i + 1) * seg - 0.03, false);
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 });
        const mesh = new THREE.Mesh(geo, std(colors[i], 0.32, 0.15));
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.y = 0.24;
        slices.push({ mesh, angle: (i + 0.5) * seg });
        root.add(mesh);
      }
      root.add(stand);

      let popToggle = false;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          popToggle = !popToggle;
        }
        const spread = state.explode * 0.95 + (popToggle ? 0.32 : 0.02);
        slices.forEach(({ mesh, angle }, i) => {
          const targetX = Math.cos(angle) * spread;
          const targetZ = -Math.sin(angle) * spread;
          const targetY = 0.24 + (i % 2 === 0 && popToggle ? 0.28 : 0) + state.explode * (i * 0.06);
          mesh.position.x += (targetX - mesh.position.x) * Math.min(1, dt * 6);
          mesh.position.z += (targetZ - mesh.position.z) * Math.min(1, dt * 6);
          mesh.position.y += (targetY - mesh.position.y) * Math.min(1, dt * 6);
        });
        if (state.playing) root.rotation.y += dt * 0.28;
      };
      break;
    }

    case 'coordinate': {
      actionLabelAr = 'تحديث المنحنى';
      actionLabelEn = 'Pulse Surface';
      defaultCameraPos = [4.4, 3.8, 5.2];
      defaultTarget = [0, 1.0, 0];
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 4.4), std(0x0f172a, 0.5, 0.2));
      base.position.y = 0.07;
      const grid = new THREE.GridHelper(4.0, 8, 0x38bdf8, 0x334155);
      grid.position.y = 0.15;
      const axX = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.3, 12), std(0xef4444, 0.3, 0.3));
      axX.rotation.z = Math.PI / 2;
      axX.position.y = 0.2;
      const axY = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 12), std(0x22c55e, 0.3, 0.3));
      axY.position.y = 1.5;
      const axZ = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.3, 12), std(0x3b82f6, 0.3, 0.3));
      axZ.rotation.x = Math.PI / 2;
      axZ.position.y = 0.2;

      const points: THREE.Mesh[] = [];
      for (let i = -3; i <= 3; i++) {
        const px = i * 0.52;
        const py = 0.35 + (i * i) * 0.19;
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), std(0xf59e0b, 0.25, 0.45));
        node.position.set(px, py, 0);
        const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, py - 0.15, 8), std(0x94a3b8, 0.4, 0.5));
        drop.position.set(px, (py + 0.15) / 2, 0);
        node.userData.drop = drop;
        points.push(node);
        root.add(node, drop);
      }
      root.add(base, grid, axX, axY, axZ);

      let mode = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          mode = (mode + 1) % 3;
        }
        points.forEach((p, idx) => {
          const i = idx - 3;
          const phase = state.playing ? Math.sin(elapsed * 2 + i * 0.6) * 0.18 : 0;
          const py =
            mode === 0
              ? 0.35 + i * i * 0.19
              : mode === 1
              ? 1.15 + Math.sin(i * 0.85) * 0.72
              : 1.1 + i * 0.26;
          const targetY = Math.max(0.28, py + phase + state.explode * 0.4);
          p.position.y += (targetY - p.position.y) * Math.min(1, dt * 6);
          const drop = p.userData.drop as THREE.Mesh;
          const h = Math.max(0.05, p.position.y - 0.15);
          drop.scale.y = h / Math.max(0.1, (drop.geometry as THREE.CylinderGeometry).parameters.height);
          drop.position.y = 0.15 + h / 2;
        });
      };
      break;
    }

    case 'solids3d': {
      actionLabelAr = 'تبديل المجسم';
      actionLabelEn = 'Next Solid';
      defaultCameraPos = [4.0, 3.2, 4.8];
      defaultTarget = [0, 1.35, 0];
      const stand = makePedestal(2.1, 0.18, 0x0f172a);
      const solids: THREE.Group[] = [];

      // Cube with explodeable faces
      const cubeG = new THREE.Group();
      const faceSize = 1.45;
      const cubeColors = [0x3b82f6, 0x0ea5e9, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6];
      const dirs: Array<[number, number, number, number, number, number]> = [
        [0, 0, 1, 0, 0, 0],
        [0, 0, -1, 0, Math.PI, 0],
        [1, 0, 0, 0, Math.PI / 2, 0],
        [-1, 0, 0, 0, -Math.PI / 2, 0],
        [0, 1, 0, -Math.PI / 2, 0, 0],
        [0, -1, 0, Math.PI / 2, 0, 0],
      ];
      dirs.forEach(([dx, dy, dz, rx, ry, rz], i) => {
        const f = new THREE.Mesh(
          new THREE.BoxGeometry(faceSize, faceSize, 0.08),
          std(cubeColors[i], 0.28, 0.18)
        );
        f.userData.dir = new THREE.Vector3(dx, dy, dz);
        f.position.set(dx * (faceSize / 2), dy * (faceSize / 2), dz * (faceSize / 2));
        f.rotation.set(rx, ry, rz);
        cubeG.add(f);
      });
      cubeG.position.y = 1.45;
      solids.push(cubeG);

      // Cylinder
      const cylG = new THREE.Group();
      const cylBody = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.7, 36, 1, true), std(0x0ea5e9, 0.28, 0.15));
      cylBody.material.side = THREE.DoubleSide;
      const cylTop = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 36), std(0xf59e0b, 0.26, 0.25));
      cylTop.position.y = 0.86;
      const cylBot = cylTop.clone();
      cylBot.position.y = -0.86;
      cylTop.userData.dir = new THREE.Vector3(0, 1, 0);
      cylBot.userData.dir = new THREE.Vector3(0, -1, 0);
      cylG.add(cylBody, cylTop, cylBot);
      cylG.position.y = 1.45;
      solids.push(cylG);

      // Pyramid
      const pyrG = new THREE.Group();
      const pyrMesh = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.85, 4), std(0x10b981, 0.3, 0.2));
      const pyrBase = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 1.62), std(0xf59e0b, 0.3, 0.25));
      pyrBase.rotation.y = Math.PI / 4;
      pyrBase.position.y = -0.95;
      pyrMesh.userData.dir = new THREE.Vector3(0, 0.6, 0);
      pyrBase.userData.dir = new THREE.Vector3(0, -0.6, 0);
      pyrG.add(pyrMesh, pyrBase);
      pyrG.position.y = 1.45;
      solids.push(pyrG);

      // Cone
      const coneG = new THREE.Group();
      const coneBody = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.85, 36), std(0x8b5cf6, 0.28, 0.2));
      const coneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.08, 36), std(0xec4899, 0.28, 0.22));
      coneBase.position.y = -0.94;
      coneBody.userData.dir = new THREE.Vector3(0, 0.6, 0);
      coneBase.userData.dir = new THREE.Vector3(0, -0.6, 0);
      coneG.add(coneBody, coneBase);
      coneG.position.y = 1.45;
      solids.push(coneG);

      // Torus
      const torG = new THREE.Group();
      const tor = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.3, 24, 48), std(0xf43f5e, 0.24, 0.35));
      torG.add(tor);
      torG.position.y = 1.45;
      solids.push(torG);

      solids.forEach((g, i) => {
        g.visible = i === 0;
        root.add(g);
      });
      root.add(stand);

      let sIdx = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          sIdx = (sIdx + 1) % solids.length;
          solids.forEach((g, i) => (g.visible = i === sIdx));
        }
        const active = solids[sIdx];
        if (state.playing) {
          active.rotation.y += dt * 0.65;
          active.rotation.x = Math.sin(elapsed * 0.5) * 0.22;
        }
        active.children.forEach((ch) => {
          const d = ch.userData.dir as THREE.Vector3 | undefined;
          if (!d) return;
          if (ch.userData.basePos === undefined) ch.userData.basePos = ch.position.clone();
          const bp = ch.userData.basePos as THREE.Vector3;
          ch.position.copy(bp).addScaledVector(d, state.explode * 0.85);
        });
      };
      break;
    }

    case 'numberline': {
      actionLabelAr = 'قفز المؤشر +1';
      actionLabelEn = 'Jump +1';
      defaultCameraPos = [0, 2.5, 5.4];
      defaultTarget = [0, 0.6, 0];
      const rail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 0.6), std(0x334155, 0.45, 0.3));
      rail.position.y = 0.25;
      const ticks: THREE.Mesh[] = [];
      for (let i = -4; i <= 4; i++) {
        const t = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.36, 0.45),
          std(i === 0 ? 0xef4444 : i > 0 ? 0x10b981 : 0xf59e0b, 0.35, 0.2)
        );
        t.position.set(i * 0.6, 0.42, 0);
        ticks.push(t);
        root.add(t);
      }
      const hopper = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), std(0x0ea5e9, 0.25, 0.3));
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 16), std(0xfbbf24, 0.25, 0.6));
      crown.position.y = 0.3;
      hopper.add(body, crown);
      hopper.position.set(0, 0.82, 0);
      root.add(rail, hopper);

      let stepVal = 0;
      let jumpAnim = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          stepVal = stepVal >= 4 ? -4 : stepVal + 1;
          jumpAnim = 1;
        }
        jumpAnim = Math.max(0, jumpAnim - dt * 2.8);
        const tx = stepVal * 0.6;
        hopper.position.x += (tx - hopper.position.x) * Math.min(1, dt * 8);
        hopper.position.y = 0.82 + Math.sin(jumpAnim * Math.PI) * 0.95 + state.explode * 0.65;
        if (state.playing) hopper.rotation.y += dt * 1.4;
        ticks.forEach((t, i) => (t.position.z = (i % 2 === 0 ? 1 : -1) * state.explode * 0.15));
        void elapsed;
      };
      break;
    }

    case 'placevalue':
    case 'base10': {
      actionLabelAr = 'تفكيك / تجميع';
      actionLabelEn = 'Regroup Blocks';
      defaultCameraPos = [4.4, 3.4, 4.8];
      defaultTarget = [0, 0.9, 0];
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.8), std(0x1e293b, 0.55, 0.2));
      base.position.y = 0.08;
      // Thousand cube
      const thousand = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), std(0x8b5cf6, 0.32, 0.15));
      thousand.position.set(-1.55, 0.74, 0);
      // Hundred flat
      const hundred = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.16), std(0x10b981, 0.32, 0.15));
      hundred.position.set(-0.08, 0.69, 0);
      // Ten rods
      const rods: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), std(0x0ea5e9, 0.3, 0.18));
        r.position.set(0.85 + i * 0.26, 0.69, 0);
        rods.push(r);
        root.add(r);
      }
      // Ones cubes
      const ones: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), std(0xf59e0b, 0.3, 0.18));
        c.position.set(1.88, 0.28 + i * 0.28, 0);
        ones.push(c);
        root.add(c);
      }
      root.add(base, thousand, hundred);

      let spread = false;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          spread = !spread;
        }
        const e = state.explode + (spread ? 0.35 : 0);
        thousand.position.x = -1.55 - e * 0.45;
        hundred.position.y = 0.69 + e * 0.3;
        rods.forEach((r, i) => (r.position.z = (i - 1) * e * 0.5));
        ones.forEach((c, i) => (c.position.y = 0.28 + i * (0.28 + e * 0.16)));
        if (state.playing) root.rotation.y += dt * 0.28;
        void elapsed;
      };
      break;
    }

    case 'clock': {
      actionLabelAr = 'تقديم +1 ساعة';
      actionLabelEn = '+1 Hour';
      defaultCameraPos = [0, 2.2, 5.1];
      defaultTarget = [0, 1.5, 0];
      const dialTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
        const cx = w / 2;
        const cy = h / 2;
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, 232, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 60; i++) {
          const a = (i * Math.PI) / 30 - Math.PI / 2;
          const isH = i % 5 === 0;
          ctx.lineWidth = isH ? 7 : 3;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (isH ? 198 : 212), cy + Math.sin(a) * (isH ? 198 : 212));
          ctx.lineTo(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224);
          ctx.stroke();
        }
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 42px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let n = 1; n <= 12; n++) {
          const a = (n * Math.PI) / 6 - Math.PI / 2;
          ctx.fillText(String(n), cx + Math.cos(a) * 164, cy + Math.sin(a) * 164);
        }
      }, aniso);

      const stand = makePedestal(1.5, 0.18, 0x1e293b);
      const clockGroup = new THREE.Group();
      clockGroup.position.y = 1.68;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.36, 48), std(0xd97706, 0.24, 0.85));
      body.rotation.x = Math.PI / 2;
      const face = new THREE.Mesh(
        new THREE.CircleGeometry(1.32, 48),
        new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.35 })
      );
      face.userData.preserveMaterial = true;
      face.position.z = 0.19;

      const hourPivot = new THREE.Group();
      hourPivot.position.z = 0.24;
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.05), std(0x0f172a, 0.3, 0.5));
      hourHand.position.y = 0.32;
      hourPivot.add(hourHand);

      const minPivot = new THREE.Group();
      minPivot.position.z = 0.29;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.04, 0.05), std(0x0284c7, 0.3, 0.4));
      minHand.position.y = 0.48;
      minPivot.add(minHand);

      const secPivot = new THREE.Group();
      secPivot.position.z = 0.33;
      const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.15, 0.04), std(0xe11d48, 0.3, 0.4));
      secHand.position.y = 0.46;
      secPivot.add(secHand);

      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), std(0xf59e0b, 0.2, 0.9));
      pin.position.z = 0.35;

      clockGroup.add(body, face, hourPivot, minPivot, secPivot, pin);
      root.add(stand, clockGroup);

      let extraHours = 0;
      tickImpl = (_dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          extraHours += 1;
        }
        const now = new Date();
        const s = state.playing ? elapsed * 10 : now.getSeconds();
        const m = now.getMinutes() + (state.playing ? elapsed * 0.6 : 0);
        const h = ((now.getHours() + extraHours) % 12) + m / 60;
        secPivot.rotation.z = -(s * Math.PI) / 30;
        minPivot.rotation.z = -(m * Math.PI) / 30;
        hourPivot.rotation.z = -(h * Math.PI) / 6;
        face.position.z = 0.19 + state.explode * 0.35;
        hourPivot.position.z = 0.24 + state.explode * 0.62;
        minPivot.position.z = 0.29 + state.explode * 0.85;
        secPivot.position.z = 0.33 + state.explode * 1.1;
      };
      break;
    }

    case 'thermometer': {
      actionLabelAr = 'رفع الحرارة';
      actionLabelEn = 'Heat Up';
      defaultCameraPos = [2.2, 2.3, 4.8];
      defaultTarget = [0, 1.55, 0];
      const woodTex = createWoodTexture('#6B3E21', aniso);
      const scaleTex = createThermometerScaleTexture(aniso);
      const stand = makePedestal(1.35, 0.18, 0x0f172a);
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 3.28, 0.18),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0.06 })
      );
      frame.userData.preserveMaterial = true;
      frame.position.set(0, 1.82, -0.14);

      const backplate = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 3.02, 0.06),
        new THREE.MeshStandardMaterial({ map: scaleTex, roughness: 0.32, metalness: 0.05 })
      );
      backplate.userData.preserveMaterial = true;
      backplate.position.set(0, 1.82, -0.02);

      // Brass clamp rings
      const clampGeo = new THREE.TorusGeometry(0.155, 0.028, 12, 28);
      const clampMat = std(0xd97706, 0.22, 0.88);
      [1.25, 2.15, 2.95].forEach((yy) => {
        const clamp = new THREE.Mesh(clampGeo, clampMat);
        clamp.position.set(0, yy, 0.08);
        clamp.rotation.x = Math.PI / 2;
        root.add(clamp);
      });

      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.135, 0.135, 2.65, 28),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          roughness: 0.06,
          metalness: 0.04,
          transparent: true,
          opacity: 0.38,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        })
      );
      tube.userData.preserveMaterial = true;
      tube.position.set(0, 1.98, 0.12);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 14), std(0xcbd5e1, 0.18, 0.85));
      cap.position.set(0, 3.3, 0.12);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 28, 28),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.22, roughness: 0.14, metalness: 0.25 })
      );
      bulb.userData.preserveMaterial = true;
      bulb.position.set(0, 0.65, 0.12);

      const mercury = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 1.0, 20),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.3 })
      );
      mercury.userData.preserveMaterial = true;
      mercury.position.set(0, 1.22, 0.12);

      root.add(stand, frame, backplate, tube, cap, bulb, mercury);

      let heatLevel = 0.58;
      tickImpl = (_dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          heatLevel = heatLevel >= 0.9 ? 0.18 : heatLevel + 0.24;
        }
        const level = state.playing ? 0.54 + Math.sin(elapsed * 1.1) * 0.34 : heatLevel;
        const h = 0.28 + level * 2.18;
        mercury.scale.y = h;
        mercury.position.y = 0.72 + h / 2;
        const col = level < 0.35 ? 0x0ea5e9 : level < 0.68 ? 0xf59e0b : 0xef4444;
        const em = level < 0.35 ? 0x0369a1 : level < 0.68 ? 0xb45309 : 0x991b1b;
        const mm = mercury.material as THREE.MeshStandardMaterial;
        const bm = bulb.material as THREE.MeshStandardMaterial;
        mm.color.setHex(col);
        mm.emissive.setHex(em);
        bm.color.setHex(col);
        bm.emissive.setHex(em);
        tube.position.z = 0.12 + state.explode * 0.55;
        cap.position.z = 0.12 + state.explode * 0.55;
        frame.position.z = -0.14 - state.explode * 0.45;
      };
      break;
    }

    case 'cylinder':
    case 'beaker': {
      actionLabelAr = 'إضافة سائل وتغيير اللون';
      actionLabelEn = 'Pour / Mix Liquid';
      defaultCameraPos = [2.8, 2.7, 4.7];
      defaultTarget = [0, 1.25, 0];
      const isCyl = modelKey === 'cylinder';
      const r = isCyl ? 0.58 : 1.02;
      const hGlass = isCyl ? 2.95 : 2.18;

      const stand = makePedestal(isCyl ? 1.25 : 1.68, 0.18, 0x1e293b);
      const scaleTex = createGraduatedGlassTexture(isCyl ? 100 : 500, aniso);

      // Thick borosilicate glass base
      const glassBase = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, 0.12, 40),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.62 })
      );
      glassBase.userData.preserveMaterial = true;
      glassBase.position.y = 0.24;

      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, hGlass, 44, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          roughness: 0.05,
          metalness: 0.05,
          transparent: true,
          opacity: 0.3,
          side: THREE.DoubleSide,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        })
      );
      glass.userData.preserveMaterial = true;
      glass.position.y = 0.24 + hGlass / 2;

      // Crisp etched measurement markings overlay
      const scaleMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(r + 0.008, r + 0.008, hGlass - 0.16, 40, 1, true),
        new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide })
      );
      scaleMesh.userData.preserveMaterial = true;
      scaleMesh.position.y = 0.26 + hGlass / 2;

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.052, 16, 44),
        new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.1, metalness: 0.22, transparent: true, opacity: 0.85 })
      );
      rim.userData.preserveMaterial = true;
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.24 + hGlass;

      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x065f46,
        emissiveIntensity: 0.2,
        roughness: 0.12,
        metalness: 0.05,
        transparent: true,
        opacity: 0.82,
        clearcoat: 0.8,
      });
      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.045, r - 0.045, 1.0, 36), liquidMat);
      liquid.userData.preserveMaterial = true;
      liquid.position.y = 0.72;

      // Meniscus ring at liquid surface
      const meniscus = new THREE.Mesh(
        new THREE.TorusGeometry(r - 0.06, 0.025, 10, 36),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
      );
      meniscus.userData.preserveMaterial = true;
      meniscus.rotation.x = Math.PI / 2;

      // Magnetic stir bar at bottom
      const stirBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, isCyl ? 0.35 : 0.6, 8, 12), std(0xf8fafc, 0.22, 0.05));
      stirBar.rotation.z = Math.PI / 2;
      stirBar.position.y = 0.34;

      const bubbles: THREE.Mesh[] = [];
      for (let i = 0; i < 12; i++) {
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.035 + (i % 3) * 0.018, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })
        );
        b.userData.preserveMaterial = true;
        b.position.set(Math.cos(i * 1.3) * (r * 0.52), 0.4 + i * 0.12, Math.sin(i * 1.3) * (r * 0.52));
        bubbles.push(b);
        root.add(b);
      }
      root.add(stand, glassBase, glass, scaleMesh, rim, liquid, meniscus, stirBar);

      const palette = [
        { c: 0x10b981, e: 0x065f46 },
        { c: 0x0ea5e9, e: 0x075985 },
        { c: 0xa855f7, e: 0x6b21a8 },
        { c: 0xf43f5e, e: 0x9f1239 },
        { c: 0xf59e0b, e: 0x92400e },
      ];
      let cIdx = 0;
      let fill = 0.58;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          cIdx = (cIdx + 1) % palette.length;
          fill = fill >= 0.84 ? 0.26 : fill + 0.18;
          liquidMat.color.setHex(palette[cIdx].c);
          liquidMat.emissive.setHex(palette[cIdx].e);
        }
        const h = fill * (hGlass - 0.25);
        liquid.scale.y += (h - liquid.scale.y) * Math.min(1, dt * 6);
        liquid.position.y = 0.29 + liquid.scale.y / 2;
        meniscus.position.y = 0.29 + liquid.scale.y;
        const lift = state.explode * 0.85;
        glass.position.y = 0.24 + hGlass / 2 + lift;
        scaleMesh.position.y = 0.26 + hGlass / 2 + lift;
        rim.position.y = 0.24 + hGlass + lift;
        if (state.playing) {
          stirBar.rotation.y += dt * 7.5;
        }
        bubbles.forEach((b, i) => {
          const speed = state.playing ? 0.72 + (i % 3) * 0.2 : 0.2;
          b.position.y = 0.34 + ((elapsed * speed + i * 0.24) % Math.max(0.24, liquid.scale.y - 0.08));
        });
      };
      break;
    }

    case 'magnifier': {
      actionLabelAr = 'تكبير العينة';
      actionLabelEn = 'Zoom Specimen';
      defaultCameraPos = [2.9, 2.8, 4.7];
      defaultTarget = [0, 1.15, 0];
      const woodTex = createWoodTexture('#5B341B', aniso);
      const stand = makePedestal(1.78, 0.18, 0x1e293b);

      // Detailed Emerald / Quartz Crystal Cluster Specimen
      const specGroup = new THREE.Group();
      specGroup.position.y = 0.42;
      const matrix = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45, 0),
        std(0x44403c, 0.88, 0.08)
      );
      matrix.scale.set(1.2, 0.55, 1.1);
      specGroup.add(matrix);

      const crystalMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x064e3b,
        emissiveIntensity: 0.22,
        roughness: 0.12,
        metalness: 0.15,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.88,
      });
      [
        [0, 0.38, 0, 0.18, 0.78, 0.05, 0.08],
        [-0.22, 0.28, 0.12, 0.13, 0.55, -0.35, 0.2],
        [0.24, 0.26, -0.08, 0.14, 0.58, 0.4, -0.18],
        [0.08, 0.22, 0.22, 0.11, 0.42, 0.25, 0.42],
      ].forEach(([x, y, z, rad, h, rx, rz]) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, rad, h, 6), crystalMat);
        c.userData.preserveMaterial = true;
        c.position.set(x, y, z);
        c.rotation.set(rx, 0.4, rz);
        specGroup.add(c);
      });

      const lensGroup = new THREE.Group();
      lensGroup.position.set(0.12, 1.72, 0.28);
      const brassMat = std(0xd97706, 0.2, 0.9);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.095, 20, 56), brassMat);
      const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.032, 12, 48), std(0x92400e, 0.28, 0.82));
      const glass = new THREE.Mesh(
        new THREE.SphereGeometry(0.88, 36, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          roughness: 0.04,
          metalness: 0.06,
          transparent: true,
          opacity: 0.36,
          clearcoat: 1.0,
        })
      );
      glass.userData.preserveMaterial = true;
      glass.scale.z = 0.22;

      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.34, 20), brassMat);
      ferrule.rotation.z = -0.62;
      ferrule.position.set(0.82, -0.68, 0);

      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.14, 1.4, 20),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48, metalness: 0.06 })
      );
      handle.userData.preserveMaterial = true;
      handle.rotation.z = -0.62;
      handle.position.set(1.36, -1.16, 0);

      const endCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), brassMat);
      endCap.position.set(1.76, -1.56, 0);

      lensGroup.add(ring, innerBezel, glass, ferrule, handle, endCap);
      lensGroup.rotation.x = -0.38;
      root.add(stand, specGroup, lensGroup);

      let zoomed = false;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          zoomed = !zoomed;
        }
        const targetS = zoomed ? 1.55 : 1.0;
        specGroup.scale.setScalar(specGroup.scale.x + (targetS - specGroup.scale.x) * Math.min(1, dt * 6));
        lensGroup.position.y = 1.72 + state.explode * 0.68;
        if (state.playing) {
          specGroup.rotation.y += dt * 0.65;
          lensGroup.rotation.y = Math.sin(elapsed * 0.75) * 0.24;
        }
      };
      break;
    }

    case 'states': {
      actionLabelAr = 'تبديل حالة المادة';
      actionLabelEn = 'Change State';
      defaultCameraPos = [3.5, 2.7, 4.7];
      defaultTarget = [0, 1.25, 0];
      const floor = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.22, 2.85), std(0x1e293b, 0.52, 0.35));
      floor.position.y = 0.11;

      // Glowing thermal heater plate inside chamber base
      const heaterMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.4,
      });
      const heater = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 2.2), heaterMat);
      heater.userData.preserveMaterial = true;
      heater.position.y = 0.23;

      // Beveled corner glass frame posts
      const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.25, 14);
      const postMat = std(0x64748b, 0.28, 0.8);
      [
        [-1.32, -1.32],
        [1.32, -1.32],
        [-1.32, 1.32],
        [1.32, 1.32],
      ].forEach(([px, pz]) => {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(px, 1.3, pz);
        root.add(post);
      });

      const chamberGlass = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.15, 2.6),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.08, transparent: true, opacity: 0.16, depthWrite: false })
      );
      chamberGlass.userData.preserveMaterial = true;
      chamberGlass.position.y = 1.3;

      const topFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.64, 2.18, 2.64)),
        new THREE.LineBasicMaterial({ color: 0x38bdf8 })
      );
      topFrame.position.y = 1.3;

      // Realistic H2O-style triatomic molecules (oxygen + 2 hydrogens)
      const particles: THREE.Group[] = [];
      const baseGrid: THREE.Vector3[] = [];
      const coreMat = std(0x0ea5e9, 0.2, 0.2);
      const hMat = std(0xf8fafc, 0.25, 0.1);
      for (let x = 0; x < 3; x++) {
        for (let y = 0; y < 3; y++) {
          for (let z = 0; z < 3; z++) {
            const g = new THREE.Group();
            const o = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), coreMat.clone());
            const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), hMat);
            h1.position.set(0.13, 0.1, 0);
            const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), hMat);
            h2.position.set(-0.13, 0.1, 0);
            g.add(o, h1, h2);
            const bp = new THREE.Vector3((x - 1) * 0.48, 0.56 + y * 0.46, (z - 1) * 0.48);
            g.position.copy(bp);
            baseGrid.push(bp);
            particles.push(g);
            root.add(g);
          }
        }
      }
      root.add(floor, heater, chamberGlass, topFrame);

      let mode = 0; // 0 solid, 1 liquid, 2 gas
      const modeColors = [0x38bdf8, 0x0284c7, 0xf97316];
      const heaterGlow = [0x0ea5e9, 0xf59e0b, 0xef4444];
      tickImpl = (_dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          mode = (mode + 1) % 3;
          particles.forEach((p) => {
            ((p.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).color.setHex(modeColors[mode]);
          });
          heaterMat.color.setHex(heaterGlow[mode]);
          heaterMat.emissive.setHex(heaterGlow[mode]);
          heaterMat.emissiveIntensity = mode === 0 ? 0.35 : mode === 1 ? 0.85 : 1.5;
        }
        particles.forEach((p, i) => {
          const bp = baseGrid[i];
          const vib = mode === 0 ? 0.035 : mode === 1 ? 0.32 : 0.78;
          const speed = mode === 0 ? 6.5 : mode === 1 ? 2.4 : 3.6;
          const lift = mode === 2 ? 0.42 : mode === 1 ? 0.08 : 0;
          const ex = 1 + state.explode * 0.55;
          p.position.set(
            Math.max(-1.05, Math.min(1.05, (bp.x + Math.sin(elapsed * speed + i * 1.7) * vib) * ex)),
            Math.max(0.42, Math.min(2.15, bp.y + lift + Math.cos(elapsed * speed * 0.9 + i * 2.1) * vib * 0.7)),
            Math.max(-1.05, Math.min(1.05, (bp.z + Math.sin(elapsed * speed * 0.8 + i * 2.9) * vib) * ex))
          );
          p.rotation.y = mode === 0 ? 0 : elapsed * (mode === 1 ? 1.2 : 3.2) + i;
        });
      };
      break;
    }

    case 'pendulum': {
      actionLabelAr = 'دفع البندول';
      actionLabelEn = 'Swing Bob';
      defaultCameraPos = [2.4, 2.5, 5.2];
      defaultTarget = [0, 1.45, 0];
      const woodTex = createWoodTexture('#5D3A1A', aniso);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 0.24, 1.4),
        new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0.06 })
      );
      base.userData.preserveMaterial = true;
      base.position.y = 0.12;

      const steelMat = std(0x94a3b8, 0.24, 0.85);
      const brassMat = std(0xd97706, 0.18, 0.9);
      // A-frame twin steel supports
      [-1, 1].forEach((side) => {
        const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 3.08, 16), steelMat);
        legF.position.set(side * 1.02, 1.62, 0.34);
        legF.rotation.x = -0.11;
        const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 3.08, 16), steelMat);
        legB.position.set(side * 1.02, 1.62, -0.34);
        legB.rotation.x = 0.11;
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 16), brassMat);
        foot.position.set(side * 1.02, 0.26, 0);
        root.add(legF, legB, foot);
      });
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.32, 18), steelMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.y = 3.1;

      // Brass protractor arc at pivot
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.024, 10, 40, Math.PI), brassMat);
      arc.rotation.z = Math.PI;
      arc.position.set(0, 3.08, -0.08);

      const pivot = new THREE.Group();
      pivot.position.set(0, 3.08, 0);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.24, 18), brassMat);
      collar.rotation.z = Math.PI / 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.25, 12), std(0xe2e8f0, 0.18, 0.92));
      rod.position.y = -1.12;
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), brassMat);
      bob.position.y = -2.25;
      const bobRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 12, 32), std(0xfef08a, 0.16, 0.92));
      bobRing.position.y = -2.25;
      pivot.add(collar, rod, bob, bobRing);
      root.add(base, crossbar, arc, pivot);

      let amp = 0.62;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          amp = 0.95;
        }
        amp += (0.55 - amp) * Math.min(1, dt * 0.18);
        const angle = state.playing ? Math.sin(elapsed * 2.2) * amp : Math.sin(0.6) * amp;
        pivot.rotation.z = angle;
        bob.position.y = -2.25 - state.explode * 0.3;
        bobRing.position.y = bob.position.y;
      };
      break;
    }

    case 'circuit': {
      actionLabelAr = 'تبديل المفتاح';
      actionLabelEn = 'Toggle Switch';
      defaultCameraPos = [3.5, 3.7, 4.7];
      defaultTarget = [0, 0.62, 0];
      const pcbTex = createLabBenchPcbTexture(aniso);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.2, 3.25),
        new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.44, metalness: 0.2 })
      );
      board.userData.preserveMaterial = true;
      board.position.y = 0.1;

      // Detailed DC battery with metallic terminals
      const batBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.15, 28), std(0x0284c7, 0.32, 0.35));
      batBody.rotation.z = Math.PI / 2;
      batBody.position.set(-1.32, 0.54, 0.88);
      const batBand = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.36, 28), std(0xf59e0b, 0.3, 0.55));
      batBand.rotation.z = Math.PI / 2;
      batBand.position.set(-1.05, 0.54, 0.88);
      const batCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 16), std(0xe2e8f0, 0.18, 0.9));
      batCap.rotation.z = Math.PI / 2;
      batCap.position.set(-0.68, 0.54, 0.88);

      // Ceramic color-banded resistor
      const resBody = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.68, 20), std(0xfde68a, 0.55, 0.08));
      resBody.rotation.z = Math.PI / 2;
      resBody.position.set(-0.2, 0.42, -0.78);
      [0xb45309, 0x0f172a, 0xef4444, 0xd97706].forEach((bc, bi) => {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.134, 0.134, 0.055, 20), std(bc, 0.45, 0.15));
        band.rotation.z = Math.PI / 2;
        band.position.set(-0.4 + bi * 0.13, 0.42, -0.78);
        root.add(band);
      });

      // Porcelain socket + glass bulb + glowing tungsten filament
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.36, 24), std(0x475569, 0.32, 0.68));
      socket.position.set(1.28, 0.38, -0.78);
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 20), std(0xd97706, 0.22, 0.88));
      screw.position.set(1.28, 0.6, -0.78);
      const filamentMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 2.2,
        roughness: 0.15,
      });
      const filament = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 10, 20, Math.PI), filamentMat);
      filament.userData.preserveMaterial = true;
      filament.position.set(1.28, 0.92, -0.78);
      const bulbMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef9c3,
        emissive: 0xfacc15,
        emissiveIntensity: 0.72,
        roughness: 0.06,
        transparent: true,
        opacity: 0.56,
        clearcoat: 1.0,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 28), bulbMat);
      bulb.userData.preserveMaterial = true;
      bulb.position.set(1.28, 0.96, -0.78);

      // Knife switch assembly
      const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.4), std(0x334155, 0.48, 0.38));
      swBase.position.set(1.2, 0.27, 0.88);
      const swLever = new THREE.Group();
      swLever.position.set(0.82, 0.38, 0.88);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.065, 0.1), std(0xd97706, 0.2, 0.88));
      blade.position.x = 0.38;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 12), std(0xef4444, 0.35, 0.1));
      knob.position.set(0.76, 0.08, 0);
      swLever.add(blade, knob);

      // Insulated braided loop wire
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.95, 0.38, 0.88),
        new THREE.Vector3(-1.95, 0.38, -0.78),
        new THREE.Vector3(1.28, 0.38, -0.78),
        new THREE.Vector3(1.98, 0.38, -0.78),
        new THREE.Vector3(1.98, 0.38, 0.88),
        new THREE.Vector3(1.2, 0.38, 0.88),
      ]);
      const wires = new THREE.Mesh(new THREE.TubeGeometry(curve, 56, 0.055, 12, false), std(0xef4444, 0.42, 0.2));
      const electrons: THREE.Mesh[] = [];
      for (let i = 0; i < 10; i++) {
        const e = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        e.userData.preserveMaterial = true;
        electrons.push(e);
        root.add(e);
      }
      root.add(board, batBody, batBand, batCap, resBody, socket, screw, filament, bulb, swBase, swLever, wires);

      let isOn = true;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          isOn = !isOn;
        }
        swLever.rotation.z += ((isOn ? 0 : 0.65) - swLever.rotation.z) * Math.min(1, dt * 8);
        filamentMat.emissiveIntensity = isOn ? 2.2 + Math.sin(elapsed * 5) * 0.25 : 0.04;
        bulbMat.emissiveIntensity = isOn ? 0.72 + Math.sin(elapsed * 4) * 0.12 : 0.02;
        bulb.position.y = 0.96 + state.explode * 0.68;
        filament.position.y = 0.92 + state.explode * 0.45;
        batBody.position.y = 0.54 + state.explode * 0.38;
        batBand.position.y = batBody.position.y;
        batCap.position.y = batBody.position.y;
        electrons.forEach((el, i) => {
          el.visible = isOn;
          const t = ((elapsed * (state.playing ? 0.36 : 0.04) + i / electrons.length) % 1 + 1) % 1;
          el.position.copy(curve.getPointAt(t));
        });
      };
      break;
    }

    case 'optics': {
      actionLabelAr = 'تدوير المنشور';
      actionLabelEn = 'Rotate Prism';
      defaultCameraPos = [0, 2.7, 5.5];
      defaultTarget = [0, 1.15, 0];
      const rail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 1.5), std(0x0f172a, 0.48, 0.45));
      rail.position.y = 0.09;

      // Brass light collimator emitter
      const emitterBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.55, 20), std(0x334155, 0.4, 0.6));
      emitterBase.position.set(-2.35, 0.42, 0);
      const emitterTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.75, 24), std(0xd97706, 0.22, 0.88));
      emitterTube.rotation.z = Math.PI / 2;
      emitterTube.position.set(-2.15, 1.12, 0);

      // Crystal crown glass prism
      const prismStand = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.22, 24), std(0x334155, 0.38, 0.6));
      prismStand.position.y = 0.28;
      const prism = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 1.62, 3),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          roughness: 0.04,
          metalness: 0.08,
          transparent: true,
          opacity: 0.52,
          clearcoat: 1.0,
        })
      );
      prism.userData.preserveMaterial = true;
      prism.position.y = 1.18;

      const inBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 2.0, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 1.8 })
      );
      inBeam.userData.preserveMaterial = true;
      inBeam.rotation.z = Math.PI / 2 - 0.08;
      inBeam.position.set(-1.18, 1.12, 0);

      // White projection screen
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 1.25), std(0xf8fafc, 0.65, 0.05));
      screen.position.set(2.55, 1.1, 0);

      const rainbow = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x0ea5e9, 0x6366f1, 0xa855f7];
      const rays: THREE.Mesh[] = rainbow.map((col, idx) => {
        const ray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 2.35, 10),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.45 })
        );
        ray.userData.preserveMaterial = true;
        ray.rotation.z = Math.PI / 2 + 0.06 + idx * 0.065;
        ray.position.set(1.42, 1.18 - idx * 0.12, 0);
        root.add(ray);
        return ray;
      });
      root.add(rail, emitterBase, emitterTube, prismStand, prism, inBeam, screen);

      let pRot = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          pRot += Math.PI / 3;
        }
        prism.rotation.y += (pRot - prism.rotation.y) * Math.min(1, dt * 5);
        prism.position.y = 1.18 + state.explode * 0.62;
        rays.forEach((r, i) => {
          const spread = state.explode * 0.14;
          r.position.y = 1.18 - i * (0.12 + spread);
        });
        if (state.playing) root.rotation.y = Math.sin(elapsed * 0.4) * 0.22;
      };
      break;
    }

    case 'density': {
      actionLabelAr = 'تبديل كثافة المكعب';
      actionLabelEn = 'Switch Density';
      defaultCameraPos = [3.5, 2.7, 4.8];
      defaultTarget = [0, 1.15, 0];
      const woodCubeTex = createWoodTexture('#A16207', aniso);
      const scaleTex = createGraduatedGlassTexture(1000, aniso);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.2, 2.5), std(0x0f172a, 0.52, 0.3));
      floor.position.y = 0.1;

      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(2.85, 2.15, 2.25),
        new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, clearcoat: 1.0 })
      );
      tank.userData.preserveMaterial = true;
      tank.position.y = 1.25;

      const rulerFace = new THREE.Mesh(
        new THREE.PlaneGeometry(2.85, 2.15),
        new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true, opacity: 0.8, depthWrite: false })
      );
      rulerFace.userData.preserveMaterial = true;
      rulerFace.position.set(0, 1.25, 1.132);

      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(2.88, 2.18, 2.28)),
        new THREE.LineBasicMaterial({ color: 0x94a3b8 })
      );
      frame.position.y = 1.25;

      const water = new THREE.Mesh(
        new THREE.BoxGeometry(2.72, 1.48, 2.12),
        new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.12, transparent: true, opacity: 0.5, clearcoat: 0.9 })
      );
      water.userData.preserveMaterial = true;
      water.position.y = 0.94;

      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.76, 0.76),
        new THREE.MeshStandardMaterial({ map: woodCubeTex, roughness: 0.65, metalness: 0.08 })
      );
      block.userData.preserveMaterial = true;
      block.position.y = 1.62;

      const ripple = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.58, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
      );
      ripple.userData.preserveMaterial = true;
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.y = 1.69;

      root.add(floor, tank, rulerFace, frame, water, block, ripple);

      let denseIdx = 0; // 0 oak wood (float), 1 polymer (neutral), 2 cast iron (sink)
      const targetYs = [1.62, 1.0, 0.58];
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          denseIdx = (denseIdx + 1) % 3;
          const bm = block.material as THREE.MeshStandardMaterial;
          if (denseIdx === 0) {
            bm.map = woodCubeTex;
            bm.color.setHex(0xffffff);
            bm.roughness = 0.65;
            bm.metalness = 0.05;
          } else if (denseIdx === 1) {
            bm.map = null;
            bm.color.setHex(0x10b981);
            bm.roughness = 0.35;
            bm.metalness = 0.15;
          } else {
            bm.map = null;
            bm.color.setHex(0x475569);
            bm.roughness = 0.28;
            bm.metalness = 0.88;
          }
          bm.needsUpdate = true;
        }
        const bob = state.playing ? Math.sin(elapsed * 2.2) * (denseIdx === 0 ? 0.085 : 0.025) : 0;
        block.position.y += (targetYs[denseIdx] + bob + state.explode * 0.62 - block.position.y) * Math.min(1, dt * 5);
        tank.position.y = 1.25 + state.explode * 0.85;
        rulerFace.position.y = tank.position.y;
        frame.position.y = tank.position.y;
        ripple.scale.setScalar(1 + ((elapsed * 0.65) % 0.65));
        (ripple.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.45 - ((elapsed * 0.65) % 0.65) * 0.65);
      };
      break;
    }

    case 'waves': {
      actionLabelAr = 'تغيير السعة والتردد';
      actionLabelEn = 'Change Wave';
      defaultCameraPos = [0, 2.5, 5.4];
      defaultTarget = [0, 1.05, 0];
      const stand = makePedestal(2.75, 0.16, 0x0f172a);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.9, 14), std(0x94a3b8, 0.25, 0.85));
      rail.rotation.z = Math.PI / 2;
      rail.position.y = 1.38;

      const nodes: Array<{ stem: THREE.Mesh; bead: THREE.Mesh }> = [];
      for (let i = 0; i < 24; i++) {
        const x = -2.3 + i * 0.2;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 10), std(0x64748b, 0.3, 0.72));
        stem.position.set(x, 1.38, 0);
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 16, 16),
          std(i < 12 ? 0xef4444 : 0x3b82f6, 0.22, 0.35)
        );
        bead.position.set(x, 1.38, 0);
        nodes.push({ stem, bead });
        root.add(stem, bead);
      }

      // Realistic bar magnet + 3D dipole magnetic field arcs
      const magGroup = new THREE.Group();
      magGroup.position.set(0, 0.42, 1.15);
      const magnetN = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.55), std(0xef4444, 0.32, 0.45));
      magnetN.position.x = -0.375;
      const magnetS = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.55), std(0x2563eb, 0.32, 0.45));
      magnetS.position.x = 0.375;
      [0.62, 0.88].forEach((fr, fi) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(fr, 0.015, 8, 40, Math.PI),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 - fi * 0.16 })
        );
        arc.userData.preserveMaterial = true;
        arc.position.y = 0.08;
        magGroup.add(arc);
      });
      magGroup.add(magnetN, magnetS);
      root.add(stand, rail, magGroup);

      let amp = 0.72;
      let freq = 0.6;
      tickImpl = (_dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          amp = amp > 0.9 ? 0.35 : amp + 0.28;
          freq = freq > 0.9 ? 0.42 : freq + 0.24;
        }
        nodes.forEach(({ stem, bead }, i) => {
          const v = Math.sin((state.playing ? elapsed * 3.5 : 1) + i * freq) * amp;
          const yOff = 1.38 + v * 0.78 + state.explode * 0.35;
          bead.position.y = yOff;
          stem.scale.y = Math.max(0.08, Math.abs(v) * 1.65);
          stem.position.y = 1.38 + v * 0.39 + state.explode * 0.35;
        });
        magnetN.position.x = -0.375 - state.explode * 0.45;
        magnetS.position.x = 0.375 + state.explode * 0.45;
      };
      break;
    }

    case 'atom': {
      actionLabelAr = 'إضافة مدار إلكتروني';
      actionLabelEn = 'Pulse Orbits';
      defaultCameraPos = [3.4, 2.7, 4.7];
      defaultTarget = [0, 1.55, 0];
      const nucleus = new THREE.Group();
      nucleus.position.y = 1.58;
      // Tightly packed 12-nucleon carbon-style nucleus
      const offsets: Array<[number, number, number, number]> = [
        [0.18, 0.14, 0, 0xef4444], [-0.18, -0.1, 0.12, 0x3b82f6],
        [0.06, -0.18, -0.14, 0xef4444], [-0.14, 0.18, -0.12, 0x3b82f6],
        [0, 0, 0.22, 0xef4444], [0, 0, -0.22, 0x3b82f6],
        [0.24, -0.04, 0.12, 0x3b82f6], [-0.22, 0.08, 0.16, 0xef4444],
        [0.1, 0.22, 0.12, 0x3b82f6], [-0.08, -0.22, 0.1, 0xef4444],
        [0.15, -0.12, -0.18, 0x3b82f6], [-0.16, 0.06, -0.2, 0xef4444],
      ];
      offsets.forEach(([x, y, z, col]) => {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.19, 20, 20),
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col === 0xef4444 ? 0x7f1d1d : 0x1e3a8a,
            emissiveIntensity: 0.22,
            roughness: 0.22,
            metalness: 0.28,
          })
        );
        s.userData.preserveMaterial = true;
        s.position.set(x, y, z);
        nucleus.add(s);
      });

      // Soft quantum electron cloud halo
      const cloud = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 28, 28),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.08, depthWrite: false })
      );
      cloud.userData.preserveMaterial = true;
      cloud.position.y = 1.58;

      const rings: Array<{ group: THREE.Group; electrons: THREE.Mesh[]; speed: number; radius: number }> = [];
      const tilts: Array<[number, number]> = [[1.1, 0.2], [0.3, 1.0], [-0.9, -0.6]];
      tilts.forEach(([rx, rz], i) => {
        const g = new THREE.Group();
        g.position.y = 1.58;
        g.rotation.set(rx, 0, rz);
        const radius = 1.2 + i * 0.36;
        const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.024, 12, 72), std(0x38bdf8, 0.22, 0.72));
        const electrons: THREE.Mesh[] = [];
        for (let k = 0; k < 2; k++) {
          const e = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x38bdf8, emissiveIntensity: 1.5 })
          );
          e.userData.preserveMaterial = true;
          electrons.push(e);
          g.add(e);
        }
        g.add(torus);
        rings.push({ group: g, electrons, speed: 1.45 + i * 0.55, radius });
        root.add(g);
      });
      const stand = makePedestal(1.5, 0.16, 0x0f172a);
      root.add(stand, cloud, nucleus);

      let boost = 1;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          boost = boost === 1 ? 2.4 : 1;
        }
        rings.forEach(({ group, electrons, speed, radius }, i) => {
          const r = radius + state.explode * (0.28 * (i + 1));
          const baseA = (state.playing ? elapsed : 0.8 + i) * speed * boost;
          electrons.forEach((el, k) => {
            const a = baseA + k * Math.PI;
            el.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
          });
          group.scale.setScalar(r / radius);
        });
        if (state.playing) nucleus.rotation.y += dt * 0.55 * boost;
      };
      break;
    }

    case 'molecule': {
      actionLabelAr = 'تبديل الجزيء';
      actionLabelEn = 'Switch Molecule';
      defaultCameraPos = [3.2, 2.5, 4.7];
      defaultTarget = [0, 1.4, 0];
      const stand = makePedestal(1.85, 0.16, 0x0f172a);
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 32, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.16, metalness: 0.15, clearcoat: 0.9 })
      );
      center.userData.preserveMaterial = true;
      center.position.y = 1.48;

      const bonds: Array<{ atom: THREE.Mesh; bond: THREE.Mesh; base: THREE.Vector3; collar: THREE.Mesh }> = [];
      const addBond = (vec: THREE.Vector3, col: number, r = 0.32) => {
        const atom = new THREE.Mesh(
          new THREE.SphereGeometry(r, 28, 28),
          new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.18, metalness: 0.12, clearcoat: 0.85 })
        );
        atom.userData.preserveMaterial = true;
        atom.position.copy(vec).add(new THREE.Vector3(0, 1.48, 0));
        const len = vec.length();
        const bond = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, len, 16), std(0xcbd5e1, 0.22, 0.78));
        bond.position.copy(vec).multiplyScalar(0.5).add(new THREE.Vector3(0, 1.48, 0));
        bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize());
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 20), std(0x64748b, 0.25, 0.8));
        collar.position.copy(vec).multiplyScalar(0.5).add(new THREE.Vector3(0, 1.48, 0));
        collar.quaternion.copy(bond.quaternion);
        collar.rotateX(Math.PI / 2);
        bonds.push({ atom, bond, base: vec, collar });
        root.add(atom, bond, collar);
      };
      addBond(new THREE.Vector3(-1.12, -0.56, 0), 0xf8fafc);
      addBond(new THREE.Vector3(1.12, -0.56, 0), 0xf8fafc);
      addBond(new THREE.Vector3(0, 1.24, 0.45), 0xf8fafc);
      addBond(new THREE.Vector3(0, -0.35, -1.2), 0xf8fafc);
      root.add(stand, center);

      let molIdx = 0; // 0 H2O, 1 CO2, 2 CH4
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          molIdx = (molIdx + 1) % 3;
        }
        (center.material as THREE.MeshPhysicalMaterial).color.setHex(molIdx === 0 ? 0xef4444 : 0x334155);
        bonds.forEach(({ atom, bond, base, collar }, i) => {
          const show = molIdx === 0 ? i < 2 : molIdx === 1 ? i < 2 : true;
          atom.visible = show;
          bond.visible = show;
          collar.visible = show;
          const v = molIdx === 1 ? new THREE.Vector3(i === 0 ? -1.3 : 1.3, 0, 0) : base;
          const stretched = v.clone().multiplyScalar(1 + state.explode * 0.52);
          atom.position.copy(stretched).add(new THREE.Vector3(0, 1.48, 0));
          (atom.material as THREE.MeshPhysicalMaterial).color.setHex(molIdx === 1 ? 0xef4444 : 0xf8fafc);
          bond.position.copy(v).multiplyScalar(0.5).add(new THREE.Vector3(0, 1.48, 0));
          bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
          collar.position.copy(bond.position);
          collar.quaternion.copy(bond.quaternion);
          collar.rotateX(Math.PI / 2);
        });
        if (state.playing) root.rotation.y += dt * 0.52;
      };
      break;
    }

    case 'cell': {
      actionLabelAr = 'فصل العضيات';
      actionLabelEn = 'Separate Organelles';
      defaultCameraPos = [3.4, 3.2, 4.4];
      defaultTarget = [0, 1.2, 0];
      const cytoTex = createCytoplasmTexture(aniso);
      const stand = makePedestal(2.15, 0.16, 0x0f172a);

      // Thick bilayer phospholipid outer membrane cutaway bowl
      const outerMem = new THREE.Mesh(
        new THREE.SphereGeometry(1.52, 40, 28, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.36, metalness: 0.08, side: THREE.DoubleSide })
      );
      outerMem.position.y = 1.42;

      const innerRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.085, 14, 48),
        std(0x4ade80, 0.34, 0.06)
      );
      innerRim.rotation.x = Math.PI / 2;
      innerRim.position.y = 1.44;

      // Textured organic cytoplasm gel surface
      const cyto = new THREE.Mesh(
        new THREE.CylinderGeometry(1.43, 1.28, 0.22, 40),
        new THREE.MeshStandardMaterial({ map: cytoTex, roughness: 0.32, metalness: 0.04 })
      );
      cyto.userData.preserveMaterial = true;
      cyto.position.y = 1.32;

      // Nucleus with open cutaway + glowing nucleolus
      const nucGroup = new THREE.Group();
      nucGroup.position.set(0, 1.54, 0);
      const nucShell = new THREE.Mesh(
        new THREE.SphereGeometry(0.46, 28, 24, 0, Math.PI * 1.6),
        new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.34, metalness: 0.12, side: THREE.DoubleSide })
      );
      nucShell.userData.preserveMaterial = true;
      const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), std(0xc084fc, 0.26, 0.18));
      nucGroup.add(nucShell, nucleolus);

      // Rough Endoplasmic Reticulum curved folds around nucleus
      const erGroup = new THREE.Group();
      [0.62, 0.78].forEach((rr, idx) => {
        const fold = new THREE.Mesh(
          new THREE.TorusGeometry(rr, 0.055, 10, 28, Math.PI * 0.9),
          std(0x0284c7, 0.38, 0.08)
        );
        fold.rotation.x = Math.PI / 2;
        fold.rotation.z = idx * 0.4 + 0.5;
        fold.position.y = 1.48;
        erGroup.add(fold);
      });

      // Golgi apparatus stacked sacs
      const golgi = new THREE.Group();
      golgi.position.set(-0.72, 1.48, 0.42);
      for (let i = 0; i < 4; i++) {
        const sac = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28 - i * 0.03, 6, 10), std(0xeab308, 0.34, 0.08));
        sac.rotation.z = Math.PI / 2;
        sac.position.z = i * 0.09;
        golgi.add(sac);
      }

      // Detailed Mitochondria (bean capsule + cristae inner ridge)
      const organelles: Array<{ obj: THREE.Object3D; base: THREE.Vector3 }> = [
        { obj: nucGroup, base: new THREE.Vector3(0, 1.54, 0) },
        { obj: erGroup, base: new THREE.Vector3(0, 0, 0) },
        { obj: golgi, base: new THREE.Vector3(-0.72, 1.48, 0.42) },
      ];
      [
        [0.82, 1.5, 0.22, 0.5],
        [-0.78, 1.49, -0.35, -0.7],
        [0.45, 1.48, -0.82, 1.1],
      ].forEach(([mx, my, mz, rot]) => {
        const mito = new THREE.Group();
        mito.position.set(mx, my, mz);
        mito.rotation.y = rot;
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.26, 8, 14), std(0xf97316, 0.32, 0.12));
        body.rotation.z = Math.PI / 2;
        const cristae = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 18), std(0xfef08a, 0.4, 0.05));
        cristae.position.y = 0.05;
        mito.add(body, cristae);
        organelles.push({ obj: mito, base: new THREE.Vector3(mx, my, mz) });
        root.add(mito);
      });

      // Tiny Ribosomes scattered across cytoplasm
      const riboGeo = new THREE.SphereGeometry(0.036, 8, 8);
      const riboMat = std(0xec4899, 0.35, 0.1);
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const rr = 0.6 + (i % 3) * 0.26;
        const rMesh = new THREE.Mesh(riboGeo, riboMat);
        rMesh.position.set(Math.cos(ang) * rr, 1.44, Math.sin(ang) * rr);
        root.add(rMesh);
      }

      root.add(stand, outerMem, innerRim, cyto, nucGroup, erGroup, golgi);

      let pop = false;
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          pop = !pop;
        }
        const e = state.explode + (pop ? 0.45 : 0);
        organelles.forEach(({ obj, base }, idx) => {
          const lift = idx === 0 ? e * 0.72 : idx === 1 ? e * 0.45 : e * 0.52;
          obj.position.set(base.x * (1 + e * 0.22), base.y + lift, base.z * (1 + e * 0.22));
        });
        if (state.playing) root.rotation.y += dt * 0.32;
      };
      break;
    }

    case 'globe': {
      actionLabelAr = 'تدوير سريع للقارات';
      actionLabelEn = 'Spin Globe';
      defaultCameraPos = [3.6, 2.8, 4.8];
      defaultTarget = [0, 1.65, 0];
      const tex = makeCanvasTexture(2048, 1024, (ctx, w, h) => {
        drawDetailedGlobeAtlas(ctx, w, h, 'ar');
      }, aniso);
      tex.colorSpace = THREE.SRGBColorSpace;

      const stand = makePedestal(1.15, 0.18, 0x334155);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.55, 20), std(0xd97706, 0.22, 0.85));
      pillar.position.y = 0.42;
      const cradle = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.065, 14, 48, Math.PI), std(0xf59e0b, 0.22, 0.85));
      cradle.rotation.z = -Math.PI / 2;
      cradle.position.y = 1.9;
      const tiltGroup = new THREE.Group();
      tiltGroup.position.y = 1.9;
      tiltGroup.rotation.z = 0.41; // 23.5°
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(1.3, 64, 48),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.06 })
      );
      globe.userData.preserveMaterial = true;
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 14), std(0xef4444, 0.3, 0.2));
      pin.position.set(0.32, 0.68, 1.18);
      pin.rotation.x = 1.15;
      globe.add(pin);
      tiltGroup.add(globe);
      root.add(stand, pillar, cradle, tiltGroup);

      let spinBoost = 0;
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          spinBoost = 3.2;
        }
        spinBoost = Math.max(0, spinBoost - dt * 1.6);
        if (state.playing || spinBoost > 0.05) {
          globe.rotation.y += dt * (0.45 + spinBoost);
        }
        cradle.scale.setScalar(1 + state.explode * 0.2);
        tiltGroup.position.y = 1.9 + state.explode * 0.45;
      };
      break;
    }

    case 'earthLayers': {
      actionLabelAr = 'فصل طبقات الأرض';
      actionLabelEn = 'Separate Layers';
      defaultCameraPos = [3.6, 2.7, 4.7];
      defaultTarget = [0, 1.48, 0];
      const crustTex = makeCanvasTexture(2048, 1024, (ctx, w, h) => {
        drawDetailedGlobeAtlas(ctx, w, h, 'ar');
      }, aniso);
      const mantleTex = createMantleTexture(aniso);
      const outerTex = createOuterCoreTexture(aniso);
      const cutTex = createEarthCutawayFaceTexture(aniso);

      const stand = makePedestal(1.75, 0.16, 0x0f172a);

      // Solid glowing Iron-Nickel Inner Core
      const innerCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0xfef9c3,
          emissive: 0xfde047,
          emissiveIntensity: 0.95,
          roughness: 0.2,
          metalness: 0.65,
        })
      );
      innerCore.userData.preserveMaterial = true;

      // Liquid Molten Outer Core (cutaway 3/4 sphere)
      const outerCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.76, 36, 28, 0, Math.PI * 1.5),
        new THREE.MeshStandardMaterial({
          map: outerTex,
          emissive: 0xd97706,
          emissiveIntensity: 0.52,
          roughness: 0.28,
          metalness: 0.35,
          side: THREE.DoubleSide,
        })
      );
      outerCore.userData.preserveMaterial = true;

      // Hot Convective Silicate Mantle
      const mantle = new THREE.Mesh(
        new THREE.SphereGeometry(1.16, 40, 32, 0, Math.PI * 1.5),
        new THREE.MeshStandardMaterial({
          map: mantleTex,
          emissive: 0x9a3412,
          emissiveIntensity: 0.38,
          roughness: 0.52,
          metalness: 0.08,
          side: THREE.DoubleSide,
        })
      );
      mantle.userData.preserveMaterial = true;

      // Real Continent-Textured Earth Crust
      const crust = new THREE.Mesh(
        new THREE.SphereGeometry(1.42, 48, 36, 0, Math.PI * 1.5),
        new THREE.MeshStandardMaterial({
          map: crustTex,
          roughness: 0.48,
          metalness: 0.05,
          side: THREE.DoubleSide,
        })
      );
      crust.userData.preserveMaterial = true;

      // Realistic glowing cutaway wedge cross-section caps
      const capGeo = new THREE.CircleGeometry(1.41, 40, -Math.PI / 2, Math.PI);
      const capMat = new THREE.MeshBasicMaterial({ map: cutTex, side: THREE.DoubleSide });
      const capA = new THREE.Mesh(capGeo, capMat);
      capA.userData.preserveMaterial = true;
      const capB = new THREE.Mesh(capGeo, capMat);
      capB.userData.preserveMaterial = true;
      capB.rotation.y = Math.PI / 2;

      const layers = [innerCore, outerCore, mantle, crust];
      layers.forEach((l) => {
        l.position.y = 1.62;
        root.add(l);
      });
      capA.position.y = 1.62;
      capB.position.y = 1.62;
      root.add(capA, capB, stand);

      // Magnetic dipole field lines subtly orbiting Earth
      const magLines: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(1.72, 0.012, 8, 48, Math.PI),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
        );
        arc.userData.preserveMaterial = true;
        arc.position.y = 1.62;
        arc.rotation.z = -Math.PI / 2;
        arc.rotation.y = (i * Math.PI) / 2;
        magLines.push(arc);
        root.add(arc);
      }

      let opened = false;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          opened = !opened;
        }
        const e = state.explode + (opened ? 0.55 : 0);
        capA.visible = e < 0.08;
        capB.visible = e < 0.08;
        layers.forEach((l, i) => {
          const targetX = (i - 1.5) * e * 0.65;
          l.position.x += (targetX - l.position.x) * Math.min(1, dt * 6);
        });
        innerCore.rotation.y = elapsed * 0.35;
        outerCore.rotation.y = -elapsed * 0.14;
        if (state.playing) root.rotation.y += dt * 0.24;
      };
      break;
    }

    case 'rockCycle': {
      actionLabelAr = 'تحول الصخور';
      actionLabelEn = 'Cycle Rocks';
      defaultCameraPos = [3.6, 3.2, 4.9];
      defaultTarget = [0, 1.0, 0];
      const base = makePedestal(2.35, 0.18, 0x1e293b);
      const graniteTex = createGraniteTexture(aniso);
      const strataTex = createSedimentaryStrataTexture(aniso);
      const marbleTex = createMarbleTexture(aniso);
      const mantleTex = createMantleTexture(aniso);

      // Central glowing magma pool
      const magmaPool = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.72, 0.16, 32),
        new THREE.MeshStandardMaterial({ map: mantleTex, emissive: 0xea580c, emissiveIntensity: 0.9, roughness: 0.35 })
      );
      magmaPool.userData.preserveMaterial = true;
      magmaPool.position.y = 0.24;

      // 3 Realistic textured rock specimens positioned at triangle vertices
      const igneous = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.62, 1),
        new THREE.MeshStandardMaterial({ map: graniteTex, roughness: 0.72, metalness: 0.12 })
      );
      igneous.userData.preserveMaterial = true;
      igneous.position.set(0, 0.82, -1.35);

      const sedimentary = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.88, 0.95),
        new THREE.MeshStandardMaterial({ map: strataTex, roughness: 0.86, metalness: 0.04 })
      );
      sedimentary.userData.preserveMaterial = true;
      sedimentary.position.set(1.25, 0.65, 0.75);

      const metamorphic = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.6, 1),
        new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.32, metalness: 0.14 })
      );
      metamorphic.userData.preserveMaterial = true;
      metamorphic.position.set(-1.25, 0.78, 0.75);

      // Glowing transformation arrow ring linking the 3 rock types
      const cycleRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.045, 12, 64),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.25 })
      );
      cycleRing.userData.preserveMaterial = true;
      cycleRing.rotation.x = Math.PI / 2;
      cycleRing.position.y = 0.36;

      root.add(base, magmaPool, igneous, sedimentary, metamorphic, cycleRing);

      let stage = 0;
      const specimens = [igneous, sedimentary, metamorphic];
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          stage = (stage + 1) % 3;
        }
        specimens.forEach((sp, idx) => {
          const active = idx === stage;
          const targetS = active ? 1.24 : 0.94;
          sp.scale.setScalar(sp.scale.x + (targetS - sp.scale.x) * Math.min(1, dt * 6));
          sp.position.y = (idx === 1 ? 0.65 : 0.82) + state.explode * 0.48 + (active ? Math.sin(elapsed * 2.5) * 0.08 : 0);
          if (state.playing) sp.rotation.y += dt * (active ? 0.85 : 0.25);
        });
        cycleRing.rotation.z = elapsed * 0.25;
      };
      break;
    }

    case 'volcano': {
      actionLabelAr = 'ثوران / تحول';
      actionLabelEn = 'Erupt / Cycle';
      defaultCameraPos = [3.6, 2.8, 4.9];
      defaultTarget = [0, 1.15, 0];
      const { map: rockMap, bumpMap: rockBump } = createVolcanicRockTextures(aniso);
      const mantleTex = createMantleTexture(aniso);
      const strataTex = createSedimentaryStrataTexture(aniso);

      // Terrain island base with layered bedrock rim
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2.15, 2.35, 0.34, 40),
        new THREE.MeshStandardMaterial({ map: strataTex, roughness: 0.88, metalness: 0.04 })
      );
      base.userData.preserveMaterial = true;
      base.position.y = 0.17;

      // Displaced rugged stratovolcano cone geometry
      const coneGeo = new THREE.ConeGeometry(1.78, 2.25, 48, 12, false);
      const pos = coneGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        if (vy < 1.05) {
          const ang = Math.atan2(vz, vx);
          const ridge = 1 + Math.sin(ang * 7 + vy * 1.4) * 0.06 + Math.cos(ang * 13) * 0.03;
          pos.setX(i, vx * ridge);
          pos.setZ(i, vz * ridge);
        }
      }
      coneGeo.computeVertexNormals();
      const cone = new THREE.Mesh(
        coneGeo,
        new THREE.MeshStandardMaterial({
          map: rockMap,
          bumpMap: rockBump,
          bumpScale: 0.14,
          roughness: 0.86,
          metalness: 0.05,
        })
      );
      cone.userData.preserveMaterial = true;
      cone.position.y = 1.42;

      // Glowing magma chamber visible near base side
      const magmaChamber = new THREE.Mesh(
        new THREE.SphereGeometry(0.56, 20, 16),
        new THREE.MeshStandardMaterial({ map: mantleTex, emissive: 0xea580c, emissiveIntensity: 1.25 })
      );
      magmaChamber.userData.preserveMaterial = true;
      magmaChamber.position.set(0, 0.42, 0.18);
      magmaChamber.scale.set(1.2, 0.65, 1.0);

      // Crater glow rim
      const crater = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.24, 0.24, 24),
        new THREE.MeshStandardMaterial({ map: mantleTex, emissive: 0xf97316, emissiveIntensity: 1.65 })
      );
      crater.userData.preserveMaterial = true;
      crater.position.y = 2.48;

      // Flowing molten lava streams down the flanks
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + 0.35;
        const pts = [
          new THREE.Vector3(Math.cos(ang) * 0.28, 2.44, Math.sin(ang) * 0.28),
          new THREE.Vector3(Math.cos(ang + 0.08) * 0.72, 1.68, Math.sin(ang + 0.08) * 0.72),
          new THREE.Vector3(Math.cos(ang - 0.05) * 1.18, 0.96, Math.sin(ang - 0.05) * 1.18),
          new THREE.Vector3(Math.cos(ang) * 1.56, 0.38, Math.sin(ang) * 1.56),
        ];
        const stream = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.075, 8, false),
          new THREE.MeshStandardMaterial({ map: mantleTex, emissive: 0xea580c, emissiveIntensity: 1.45, roughness: 0.35 })
        );
        stream.userData.preserveMaterial = true;
        root.add(stream);
      }

      // Rising volcanic ash + glowing lava bombs
      const ashPlumes: THREE.Mesh[] = [];
      for (let i = 0; i < 9; i++) {
        const isAsh = i >= 3;
        const p = new THREE.Mesh(
          new THREE.SphereGeometry(isAsh ? 0.26 + i * 0.03 : 0.14, 14, 14),
          new THREE.MeshStandardMaterial({
            color: isAsh ? 0x57534e : 0xf97316,
            emissive: isAsh ? 0x1c1917 : 0xea580c,
            emissiveIntensity: isAsh ? 0.1 : 1.4,
            roughness: 0.9,
            transparent: isAsh,
            opacity: isAsh ? 0.78 : 1,
          })
        );
        p.userData.preserveMaterial = true;
        p.position.set(0, 2.6 + i * 0.2, 0);
        ashPlumes.push(p);
        root.add(p);
      }

      root.add(base, cone, magmaChamber, crater);

      let eruptBoost = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          eruptBoost = 1.6;
        }
        eruptBoost = Math.max(0, eruptBoost - dt * 0.55);
        cone.position.y = 1.42 + state.explode * 0.45;
        ashPlumes.forEach((p, i) => {
          const speed = 0.8 + eruptBoost * 1.4;
          const phase = (elapsed * speed + i * 0.22) % 1.65;
          p.position.y = 2.55 + phase * (1.25 + state.explode * 0.65);
          p.position.x = Math.sin(elapsed * 2.1 + i * 1.4) * (phase * 0.45);
          p.position.z = Math.cos(elapsed * 1.7 + i * 1.9) * (phase * 0.28);
          p.scale.setScalar(0.55 + phase * 0.6);
        });
        if (state.playing) root.rotation.y += dt * 0.22;
      };
      break;
    }

    case 'binary':
    case 'logicGates': {
      actionLabelAr = 'تبديل المداخل 0/1';
      actionLabelEn = 'Toggle Bits 0/1';
      defaultCameraPos = [0, 3.3, 4.8];
      defaultTarget = [0, 0.6, 0];
      const pcb = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 2.4), std(0x065f46, 0.45, 0.2));
      pcb.position.y = 0.11;
      const switches: THREE.Mesh[] = [];
      const leds: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const x = -1.55 + i * 1.03;
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 0.72), std(0x334155, 0.4, 0.45));
        sw.position.set(x, 0.44, 0.55);
        const ledMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: i % 2 === 0 ? 1.4 : 0.05, roughness: 0.2 });
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), ledMat);
        led.userData.preserveMaterial = true;
        led.position.set(x, 0.52, -0.58);
        switches.push(sw);
        leds.push(led);
        root.add(sw, led);
      }
      root.add(pcb);

      let mask = 0b1010;
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          mask = (mask + 1) % 16;
        }
        switches.forEach((sw, i) => {
          const on = ((mask >> (3 - i)) & 1) === 1;
          const lm = leds[i].material as THREE.MeshStandardMaterial;
          lm.emissiveIntensity = on ? 1.5 : 0.05;
          lm.color.setHex(on ? 0x22c55e : 0x475569);
          sw.position.y += ((on ? 0.58 : 0.34) + state.explode * 0.45 - sw.position.y) * Math.min(1, dt * 8);
          leds[i].position.y = 0.52 + state.explode * 0.6;
        });
      };
      break;
    }

    case 'flowchart':
    case 'network':
    case 'timeline': {
      actionLabelAr = 'تفعيل المسار';
      actionLabelEn = 'Step Flow';
      defaultCameraPos = [0, 3.0, 5.4];
      defaultTarget = [0, 0.9, 0];
      const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 2.2), std(0x0f172a, 0.55, 0.2));
      base.position.y = 0.07;
      const colors = [0x0ea5e9, 0x10b981, 0xf59e0b, 0x8b5cf6];
      const nodes: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const geo = i === 0 || i === 3
          ? new THREE.CylinderGeometry(0.46, 0.46, 0.46, 20)
          : i === 2
          ? new THREE.OctahedronGeometry(0.48, 0)
          : new THREE.BoxGeometry(0.76, 0.48, 0.76);
        const n = new THREE.Mesh(geo, std(colors[i], 0.3, 0.25));
        n.position.set(-1.85 + i * 1.24, 0.72 + (modelKey === 'timeline' ? i * 0.22 : 0), 0);
        nodes.push(n);
        root.add(n);
        if (i < 3) {
          const link = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.14), std(0x94a3b8, 0.3, 0.6));
          link.position.set(-1.23 + i * 1.24, 0.72, 0);
          root.add(link);
        }
      }
      root.add(base);

      let activeIdx = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          activeIdx = (activeIdx + 1) % nodes.length;
        }
        nodes.forEach((n, i) => {
          const active = i === activeIdx;
          const baseH = 0.72 + (modelKey === 'timeline' ? i * 0.22 : 0);
          const targetY = baseH + (active ? 0.35 : 0) + state.explode * 0.45;
          n.position.y += (targetY - n.position.y) * Math.min(1, dt * 6);
          n.scale.setScalar(active ? 1.22 : 1.0);
          if (state.playing && active) n.rotation.y += dt * 1.6;
        });
        void elapsed;
      };
      break;
    }

    case 'compassRose': {
      actionLabelAr = 'توجيه الإبرة للشمال';
      actionLabelEn = 'Spin Needle';
      defaultCameraPos = [2.6, 3.8, 3.8];
      defaultTarget = [0, 0.5, 0];
      const casing = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.36, 48), std(0xd97706, 0.24, 0.85));
      casing.position.y = 0.18;
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, 0.08, 48), std(0xfefce8, 0.4, 0.05));
      dial.position.y = 0.36;
      const needlePivot = new THREE.Group();
      needlePivot.position.y = 0.48;
      const north = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.22, 4), std(0xef4444, 0.25, 0.35));
      north.rotation.x = -Math.PI / 2;
      north.position.z = -0.6;
      const south = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.22, 4), std(0x334155, 0.25, 0.55));
      south.rotation.x = Math.PI / 2;
      south.position.z = 0.6;
      needlePivot.add(north, south);
      root.add(casing, dial, needlePivot);

      let targetYaw = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          targetYaw += Math.PI / 2;
        }
        const wob = state.playing ? Math.sin(elapsed * 2.2) * 0.18 : 0;
        needlePivot.rotation.y += (targetYaw + wob - needlePivot.rotation.y) * Math.min(1, dt * 4);
        needlePivot.position.y = 0.48 + state.explode * 0.65;
      };
      break;
    }

    case 'hourglass': {
      actionLabelAr = 'قلب الساعة الرملية';
      actionLabelEn = 'Flip Hourglass';
      defaultCameraPos = [3.0, 2.5, 4.6];
      defaultTarget = [0, 1.55, 0];
      const hg = new THREE.Group();
      hg.position.y = 1.65;
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.18, 32), std(0x78350f, 0.58, 0.12));
      capTop.position.y = 1.48;
      const capBot = capTop.clone();
      capBot.position.y = -1.48;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.95, 12), std(0xf59e0b, 0.22, 0.88));
        rod.position.set(Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88);
        hg.add(rod);
      }
      const profile: THREE.Vector2[] = [
        new THREE.Vector2(0.08, 0),
        new THREE.Vector2(0.18, 0.25),
        new THREE.Vector2(0.68, 0.85),
        new THREE.Vector2(0.75, 1.38),
      ];
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.08, metalness: 0.06, transparent: true, opacity: 0.34, side: THREE.DoubleSide });
      const topBulb = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), glassMat);
      const botBulb = topBulb.clone();
      botBulb.rotation.x = Math.PI;
      const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.9, 24), std(0xf59e0b, 0.82, 0.05));
      sandTop.rotation.x = Math.PI;
      sandTop.position.y = 0.72;
      const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.72, 24), std(0xf59e0b, 0.82, 0.05));
      sandBot.position.y = -1.04;
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 10), std(0xfbbf24, 0.7, 0.05));
      stream.position.y = -0.35;
      hg.add(capTop, capBot, topBulb, botBulb, sandTop, sandBot, stream);
      root.add(hg);

      let flipped = false;
      let progress = 0.35;
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          flipped = !flipped;
          progress = 0.05;
        }
        const targetRot = flipped ? Math.PI : 0;
        hg.rotation.z += (targetRot - hg.rotation.z) * Math.min(1, dt * 5);
        if (state.playing) progress = (progress + dt * 0.14) % 1;
        sandTop.scale.set(1 - progress * 0.75, 1 - progress * 0.75, 1 - progress * 0.75);
        sandBot.scale.set(0.25 + progress * 0.85, 0.25 + progress * 0.85, 0.25 + progress * 0.85);
        capTop.position.y = 1.48 + state.explode * 0.45;
        capBot.position.y = -1.48 - state.explode * 0.45;
      };
      break;
    }

    case 'colorWheel': {
      actionLabelAr = 'تدوير عجلة الألوان';
      actionLabelEn = 'Spin Colors';
      defaultCameraPos = [0, 3.0, 4.6];
      defaultTarget = [0, 1.25, 0];
      const stand = makePedestal(1.5, 0.16, 0x0f172a);
      const wheel = new THREE.Group();
      wheel.position.y = 1.5;
      const hues = [0xef4444, 0xf97316, 0xeab308, 0x84cc16, 0x10b981, 0x06b6d4, 0x3b82f6, 0x8b5cf6, 0xd946ef, 0xf43f5e, 0xf59e0b, 0x22c55e];
      const seg = (Math.PI * 2) / hues.length;
      hues.forEach((col, i) => {
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.absarc(0, 0, 1.35, i * seg + 0.02, (i + 1) * seg - 0.02, false);
        s.closePath();
        const m = new THREE.Mesh(
          new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 }),
          std(col, 0.28, 0.12)
        );
        m.position.z = -0.13;
        m.userData.ang = (i + 0.5) * seg;
        wheel.add(m);
      });
      root.add(stand, wheel);

      let spin = 0;
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          spin = 4.2;
        }
        spin = Math.max(0, spin - dt * 1.4);
        if (state.playing || spin > 0.02) wheel.rotation.z += dt * (0.4 + spin);
        wheel.children.forEach((ch) => {
          const a = ch.userData.ang as number;
          ch.position.x = Math.cos(a) * state.explode * 0.45;
          ch.position.y = Math.sin(a) * state.explode * 0.45;
        });
      };
      break;
    }

    case 'piano': {
      actionLabelAr = 'عزف نغمة';
      actionLabelEn = 'Play Chord';
      defaultCameraPos = [2.4, 3.0, 4.4];
      defaultTarget = [0, 0.5, 0];
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 2.1), std(0x0f172a, 0.3, 0.25));
      body.position.y = 0.22;
      const whiteKeys: THREE.Mesh[] = [];
      for (let i = 0; i < 8; i++) {
        const k = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.18, 1.55), std(0xf8fafc, 0.24, 0.05));
        k.position.set(-1.82 + i * 0.52, 0.54, 0.15);
        whiteKeys.push(k);
        root.add(k);
      }
      const blackIdx = [0, 1, 3, 4, 5];
      blackIdx.forEach((i) => {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.92), std(0x1e293b, 0.25, 0.2));
        bk.position.set(-1.56 + i * 0.52, 0.64, -0.18);
        root.add(bk);
      });
      root.add(body);

      let noteIdx = 0;
      let timer = 0;
      tickImpl = (dt, _elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          noteIdx = (noteIdx + 2) % whiteKeys.length;
          timer = 0.45;
        }
        timer = Math.max(0, timer - dt);
        whiteKeys.forEach((k, i) => {
          const hit = timer > 0 && i === noteIdx;
          const targetY = (hit ? 0.44 : 0.54) + state.explode * 0.35;
          k.position.y += (targetY - k.position.y) * Math.min(1, dt * 16);
        });
      };
      break;
    }

    case 'valuesTree': {
      actionLabelAr = 'إنبات ورقة جديدة';
      actionLabelEn = 'Bloom Leaf';
      defaultCameraPos = [3.6, 2.8, 4.8];
      defaultTarget = [0, 1.4, 0];
      const base = makePedestal(1.8, 0.18, 0x365314);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 1.65, 16), std(0x78350f, 0.85, 0.05));
      trunk.position.y = 0.95;
      const leaves: THREE.Mesh[] = [];
      const cols = [0x16a34a, 0x22c55e, 0x4ade80, 0x10b981, 0x84cc16, 0x15803d, 0xfacc15];
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI * 2;
        const r = i === 6 ? 0 : 0.72;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(i === 6 ? 0.62 : 0.52, 20, 16), std(cols[i], 0.55, 0.05));
        leaf.position.set(Math.cos(a) * r, i === 6 ? 2.45 : 1.95 + (i % 2) * 0.18, Math.sin(a) * r);
        leaf.userData.base = leaf.position.clone();
        leaves.push(leaf);
        root.add(leaf);
      }
      root.add(base, trunk);

      let bloom = 1;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          bloom = bloom > 1.15 ? 0.92 : 1.24;
        }
        leaves.forEach((l, i) => {
          const b = l.userData.base as THREE.Vector3;
          l.position.set(b.x * (1 + state.explode * 0.5), b.y + state.explode * (0.2 + i * 0.06), b.z * (1 + state.explode * 0.5));
          const s = bloom + (state.playing ? Math.sin(elapsed * 1.8 + i) * 0.05 : 0);
          l.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 6));
        });
      };
      break;
    }

    case 'timer': {
      actionLabelAr = 'تشغيل / إيقاف المؤقت';
      actionLabelEn = 'Pulse Ring';
      defaultCameraPos = [0, 2.4, 4.8];
      defaultTarget = [0, 1.45, 0];
      const stand = makePedestal(1.5, 0.18, 0x0f172a);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.42, 48), std(0x1e293b, 0.35, 0.4));
      body.rotation.x = Math.PI / 2;
      body.position.y = 1.6;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.1, 16, 48), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.5 }));
      ring.userData.preserveMaterial = true;
      ring.position.set(0, 1.6, 0.24);
      const tex = makeCanvasTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 122, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 72px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('05:00', w / 2, h / 2);
      }, aniso);
      const face = new THREE.Mesh(new THREE.CircleGeometry(1.06, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }));
      face.userData.preserveMaterial = true;
      face.position.set(0, 1.6, 0.22);
      const topBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.28, 20), std(0xef4444, 0.28, 0.4));
      topBtn.position.y = 3.12;
      root.add(stand, body, face, ring, topBtn);

      let btnDip = 0;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          btnDip = 1;
        }
        btnDip = Math.max(0, btnDip - dt * 4);
        topBtn.position.y = 3.12 - btnDip * 0.14 + state.explode * 0.35;
        ring.position.z = 0.24 + state.explode * 0.55;
        if (state.playing) ring.rotation.z -= dt * 0.9;
        void elapsed;
      };
      break;
    }

    case 'stageCard':
    default: {
      actionLabelAr = 'تدوير / قلب البطاقة';
      actionLabelEn = 'Flip Card';
      defaultCameraPos = [2.6, 2.3, 4.9];
      defaultTarget = [0, 1.4, 0];
      const texFront = makeCanvasTexture(768, 480, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#0F172A');
        g.addColorStop(1, '#1E293B');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 10;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 120px sans-serif';
        ctx.fillText(meta.icon || '🎓', w / 2, 185);
        ctx.font = '900 44px Cairo, Plus Jakarta Sans, sans-serif';
        ctx.fillText((meta.titleAr || 'أداة تعليمية').slice(0, 26), w / 2, 310, w - 80);
        ctx.fillStyle = '#93C5FD';
        ctx.font = '700 28px Plus Jakarta Sans, sans-serif';
        ctx.fillText((meta.titleEn || 'Interactive 3D Tool').slice(0, 34), w / 2, 380, w - 80);
      }, aniso);

      const texBack = makeCanvasTexture(768, 480, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#065F46');
        g.addColorStop(1, '#0F766E');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#A7F3D0';
        ctx.lineWidth = 10;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = '900 46px Cairo, Plus Jakarta Sans, sans-serif';
        ctx.fillText('عرض تفاعلي ثلاثي الأبعاد', w / 2, 200);
        ctx.fillStyle = '#D1FAE5';
        ctx.font = '700 30px Plus Jakarta Sans, sans-serif';
        ctx.fillText('Drag to Orbit • Scroll to Zoom', w / 2, 285);
      }, aniso);

      const stand = makePedestal(1.9, 0.18, 0x0f172a);
      const cardPivot = new THREE.Group();
      cardPivot.position.y = 1.55;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 0.2), std(0x38bdf8, 0.25, 0.65));
      const front = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.0),
        new THREE.MeshStandardMaterial({ map: texFront, roughness: 0.3 })
      );
      front.userData.preserveMaterial = true;
      front.position.z = 0.11;
      const back = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.0),
        new THREE.MeshStandardMaterial({ map: texBack, roughness: 0.3 })
      );
      back.userData.preserveMaterial = true;
      back.rotation.y = Math.PI;
      back.position.z = -0.11;
      cardPivot.add(frame, front, back);
      // Orbiting accent beads
      const orb1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), std(0xf59e0b, 0.25, 0.6));
      orb1.position.set(-2.1, 1.55, 0);
      const orb2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), std(0x10b981, 0.25, 0.6));
      orb2.position.set(2.1, 1.55, 0);
      root.add(stand, cardPivot, orb1, orb2);

      let flipped = false;
      tickImpl = (dt, elapsed, state) => {
        if (state.actionCount !== lastAction) {
          lastAction = state.actionCount;
          flipped = !flipped;
        }
        const ty = flipped ? Math.PI : 0;
        cardPivot.rotation.y += (ty + (state.playing ? Math.sin(elapsed * 0.6) * 0.16 : 0) - cardPivot.rotation.y) * Math.min(1, dt * 5);
        front.position.z = 0.11 + state.explode * 0.5;
        back.position.z = -0.11 - state.explode * 0.5;
        orb1.position.y = 1.55 + Math.sin(elapsed * 1.4) * 0.35;
        orb2.position.y = 1.55 + Math.cos(elapsed * 1.4) * 0.35;
      };
      break;
    }
  }

  enableShadows(root, true, true);
  groundGroup(root, 0);

  return {
    group: root,
    actionLabelAr,
    actionLabelEn,
    defaultCameraPos,
    defaultTarget,
    update: (delta, elapsed, state) => {
      if (state.finish !== lastFinish) {
        lastFinish = state.finish;
        applyMaterialFinish(root, state.finish);
      }
      tickImpl(delta, elapsed, state);
    },
  };
}

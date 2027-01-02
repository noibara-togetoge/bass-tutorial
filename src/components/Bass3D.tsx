import React, { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type {
  BassFinish,
  BassStringNumber,
  CameraPreset,
  FingerNumber,
  PickguardStyle,
} from '../types/bass';
import { BASS_STRINGS, FINGER_META, LOW_TO_HIGH_STRINGS } from '../utils/music';
import { getBodyTexture, getPickguardTexture, getWoodTexture } from '../utils/bassTextures';

// ======== Fender Jazz Bass 正確なスケール寸法 (1 unit ≒ 10cm) ========
const SCALE_LENGTH = 8.64;
const NUT_X = -3.8;
const BRIDGE_X = NUT_X + SCALE_LENGTH; // +4.84
const TOTAL_FRETS = 20;

export function getFretWireX(fret: number): number {
  if (fret <= 0) return NUT_X;
  return NUT_X + SCALE_LENGTH * (1 - Math.pow(2, -fret / 12));
}

export function getFretCenterX(fret: number): number {
  if (fret <= 0) return NUT_X - 0.16;
  const prev = getFretWireX(fret - 1);
  const curr = getFretWireX(fret);
  return prev + (curr - prev) * 0.62;
}

export function getStringYAtX(stringNum: BassStringNumber, x: number): number {
  // 4弦(E)=+1(上側), 3弦(A)=+1/3, 2弦(D)=-1/3, 1弦(G)=-1(下側)
  const norm = (stringNum - 2.5) / 1.5;
  const t = Math.max(0, Math.min(1, (x - NUT_X) / SCALE_LENGTH));
  const halfSpread = 0.145 + (0.265 - 0.145) * t;
  return norm * halfSpread;
}

export interface CameraFocusPoint {
  pos: [number, number, number];
  target: [number, number, number];
  key: number;
}

export interface BassPartHotspot {
  id: string;
  name: string;
  english: string;
  position: [number, number, number];
  labelPosition: [number, number, number];
  focusCamera: {
    pos: [number, number, number];
    target: [number, number, number];
  };
  summary: string;
  tip: string;
}

export const BASS_PART_HOTSPOTS: BassPartHotspot[] = [
  {
    id: 'headstock',
    name: 'ペグ（糸巻き）',
    english: 'TUNING PEGS',
    position: [-4.87, 0.78, 0.12],
    labelPosition: [-4.72, 1.24, 0.24],
    focusCamera: { pos: [-4.85, 0.85, 3.8], target: [-4.85, 0.45, 0.08] },
    summary: '弦の張り具合を調整して音程を合わせるパーツ。4弦それぞれに1つずつ付いています。',
    tip: 'チューニングするときは、少しずつ回して音を合わせます。',
  },
  {
    id: 'nut',
    name: 'ナット',
    english: 'NUT',
    position: [NUT_X, 0.0, 0.17],
    labelPosition: [NUT_X, -0.62, 0.24],
    focusCamera: { pos: [NUT_X, 0.55, 3.1], target: [NUT_X, 0.0, 0.1] },
    summary: 'ネックの付け根で4本の弦を支える白い溝パーツ。左手を押さえずに弾く「開放弦」の支点です。',
    tip: 'TAB譜の「0」はこのナットからそのまま鳴らす開放弦のことです！',
  },
  {
    id: 'fretboard',
    name: '指板＆フレット',
    english: 'FRETBOARD & FRETS',
    position: [-1.1, 0.0, 0.18],
    labelPosition: [-1.1, 0.58, 0.25],
    focusCamera: { pos: [-1.1, 0.85, 4.2], target: [-1.1, 0.0, 0.1] },
    summary: '左手で押さえる板（指板）と金属の棒（フレット）。ボディ側へ行くほど音が高くなります。',
    tip: '金属棒の「少し左側（ヘッド寄り）」を押さえるとビビらず綺麗に鳴ります！',
  },
  {
    id: 'pickups',
    name: 'ピックアップ',
    english: 'J-BASS PICKUPS',
    position: [3.45, 0.0, 0.18],
    labelPosition: [3.35, -0.04, 0.24],
    focusCamera: { pos: [3.65, 0.75, 3.6], target: [3.65, 0.0, 0.1] },
    summary: '弦の振動を電気信号に変える「マイク」の役割。Jazz Bassは2基搭載で多彩な音色が出ます！',
    tip: '右手の親指をピックアップの上に軽く乗せると安定して弾きやすくなります。',
  },
  {
    id: 'controls',
    name: 'ボリューム＆トーンノブ',
    english: 'CONTROL KNOBS',
    position: [4.18, -0.94, 0.22],
    labelPosition: [4.25, -1.58, 0.24],
    focusCamera: { pos: [4.25, -0.45, 3.2], target: [4.25, -0.95, 0.1] },
    summary: '2つのピックアップの音量バランスと、音色の明るさ（トーン）を調節するノブです。',
    tip: '音が出ないときは、まず本体のボリュームが「0」になっていないかチェック！',
  },
  {
    id: 'bridge',
    name: 'ブリッジ',
    english: 'BRIDGE',
    position: [BRIDGE_X + 0.05, 0.0, 0.16],
    labelPosition: [BRIDGE_X + 0.18, 0.74, 0.24],
    focusCamera: { pos: [BRIDGE_X + 0.1, 0.75, 3.5], target: [BRIDGE_X + 0.1, 0.0, 0.1] },
    summary: 'ボディ側で弦をしっかり固定し、振動をボディへ伝える金属パーツ。',
    tip: 'ブリッジ寄りを弾くと硬く締まった音、ネック寄りを弾くと丸く太い音になります。',
  },
  {
    id: 'body',
    name: 'オフセット・ボディ',
    english: 'JAZZ BASS BODY',
    position: [2.25, 1.02, 0.12],
    labelPosition: [2.1, 1.54, 0.2],
    focusCamera: { pos: [3.4, 1.0, 6.2], target: [3.2, 0.0, 0.0] },
    summary: 'Fender Jazz Bass特有のくびれとコンター加工。座ったとき右太ももにフィットする名デザイン！',
    tip: 'ストラップピンにストラップを掛ければ立って弾くこともできます。',
  },
];

export interface ActiveFretHighlight {
  string: BassStringNumber;
  fret: number;
  finger: FingerNumber;
  isCurrent?: boolean;
  label?: string;
  color?: string;
}

export interface Bass3DProps {
  finish: BassFinish;
  pickguard: PickguardStyle;
  cameraPreset: CameraPreset;
  cameraResetKey?: number;
  focusPoint?: CameraFocusPoint | null;
  highlights?: ActiveFretHighlight[];
  /** 弦ごとの振動強度 (0..1) を保持する ref またはオブジェクト */
  vibratingStrings?: Partial<Record<BassStringNumber, number>>;
  showPartHotspots?: boolean;
  discoveredPartIds?: string[];
  selectedPartId?: string | null;
  onSelectPart?: (part: BassPartHotspot) => void;
  onFretClick?: (stringNum: BassStringNumber, fret: number) => void;
  className?: string;
}

const CAMERA_TARGETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // プレイヤー視点：自分の胸元から少し見下ろす感覚（4弦が手前上、ヘッドが左）
  player: { pos: [-1.15, 2.55, 5.45], target: [-0.4, -0.05, 0.08] },
  // 対面視点：正面からくっきり全体＋ネックを見る
  front: { pos: [0.15, 0.2, 9.6], target: [0.15, 0.0, 0.0] },
  // ネック拡大視点：0〜9フレットをドアップで指の位置を確認
  neck: { pos: [-1.55, 1.05, 3.85], target: [-1.45, 0.02, 0.12] },
  // 全体鑑賞視点：Fender Jazz Bassの美しいシルエットを斜めから堪能（ヘッド〜ボディ全体が収まる）
  full: { pos: [0.85, 1.2, 9.8], target: [0.15, 0.0, 0.0] },
};

const PAN_BOUNDS = {
  minX: -7.2,
  maxX: 7.2,
  minY: -3.2,
  maxY: 3.2,
  minZ: -2.5,
  maxZ: 2.5,
};

const ORBIT_TOUCHES = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN,
};

const ORBIT_MOUSE_BUTTONS = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN,
};

function computeAspectScale(preset: CameraPreset, aspect: number): number {
  const safeAspect = Math.max(0.75, aspect);
  if (preset === 'full' || preset === 'front') {
    // ヘッド先端(-6.02)〜ボディ端(+6.42)＋パーツピンがスマホ縦画面でも左右に見切れない距離に自動補正
    return Math.min(2.45, Math.max(1.0, 2.25 / safeAspect));
  }
  return safeAspect < 1.55 ? Math.min(1.6, 1.55 / safeAspect) : 1.0;
}

function CameraRig({
  preset,
  resetKey = 0,
  focusPoint = null,
}: {
  preset: CameraPreset;
  resetKey?: number;
  focusPoint?: CameraFocusPoint | null;
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const isTransitioning = useRef(true);
  const prevPresetKey = useRef<string>('');
  const prevAspectRef = useRef<number | null>(null);
  const prevFocusKey = useRef<number | null>(null);

  const aspect = size.width / Math.max(1, size.height);
  const presetKey = `${preset}-${resetKey}`;
  const significantResize =
    prevAspectRef.current === null || Math.abs(aspect - prevAspectRef.current) > 0.25;

  if (prevPresetKey.current !== presetKey || significantResize) {
    prevPresetKey.current = presetKey;
    prevAspectRef.current = aspect;
    const aspectScale = computeAspectScale(preset, aspect);
    const baseTarget = new THREE.Vector3(...CAMERA_TARGETS[preset].target);
    const basePos = new THREE.Vector3(...CAMERA_TARGETS[preset].pos);
    const offset = basePos.clone().sub(baseTarget).multiplyScalar(aspectScale);
    desiredTarget.current.copy(baseTarget);
    desiredPos.current.copy(baseTarget).add(offset);
    isTransitioning.current = true;
  }

  if (focusPoint && prevFocusKey.current !== focusPoint.key) {
    prevFocusKey.current = focusPoint.key;
    const focusScale = aspect < 1.25 ? Math.min(1.35, 1.25 / Math.max(0.75, aspect)) : 1.0;
    const baseTarget = new THREE.Vector3(...focusPoint.target);
    const basePos = new THREE.Vector3(...focusPoint.pos);
    const offset = basePos.clone().sub(baseTarget).multiplyScalar(focusScale);
    desiredTarget.current.copy(baseTarget);
    desiredPos.current.copy(baseTarget).add(offset);
    isTransitioning.current = true;
  }

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const speed = Math.min(1, delta * 5.2);
      camera.position.lerp(desiredPos.current, speed);
      controls.target.lerp(desiredTarget.current, speed);
      controls.update();
      if (
        camera.position.distanceTo(desiredPos.current) < 0.02 &&
        controls.target.distanceTo(desiredTarget.current) < 0.02
      ) {
        isTransitioning.current = false;
      }
      return;
    }

    // パン移動しすぎてベースを見失わないよう、ベース周辺にやさしくクランプ
    const t = controls.target;
    const clampedX = THREE.MathUtils.clamp(t.x, PAN_BOUNDS.minX, PAN_BOUNDS.maxX);
    const clampedY = THREE.MathUtils.clamp(t.y, PAN_BOUNDS.minY, PAN_BOUNDS.maxY);
    const clampedZ = THREE.MathUtils.clamp(t.z, PAN_BOUNDS.minZ, PAN_BOUNDS.maxZ);
    if (clampedX !== t.x || clampedY !== t.y || clampedZ !== t.z) {
      camera.position.x += clampedX - t.x;
      camera.position.y += clampedY - t.y;
      camera.position.z += clampedZ - t.z;
      t.set(clampedX, clampedY, clampedZ);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      enablePan
      screenSpacePanning
      panSpeed={1.1}
      zoomSpeed={1.0}
      touches={ORBIT_TOUCHES}
      mouseButtons={ORBIT_MOUSE_BUTTONS}
      minDistance={1.6}
      maxDistance={28}
      maxPolarAngle={Math.PI * 0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

/**
 * Fender Jazz Bass の特徴的なオフセット・ボディ形状を生成
 */
function createJazzBassBodyGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // ネックポケット上側から時計回りに輪郭を描く
  s.moveTo(2.05, 0.34);
  // 上側カッタウェイ（くびれ）→ 長いアッパーホーン
  s.bezierCurveTo(1.82, 0.42, 1.62, 0.92, 1.15, 1.24);
  s.bezierCurveTo(0.88, 1.42, 0.82, 1.08, 1.16, 0.94);
  // アッパーホーン外縁 → オフセットウエスト（上側）
  s.bezierCurveTo(1.55, 1.42, 2.22, 1.56, 2.75, 1.26);
  s.bezierCurveTo(3.05, 1.08, 3.25, 1.12, 3.72, 1.38);
  // ボディ上部からテールにかけての豊かなカーブ
  s.bezierCurveTo(4.55, 1.82, 5.88, 1.65, 6.22, 0.55);
  // テール（お尻）の丸み（Jazz Bassらしくわずかに傾いたオフセット）
  s.bezierCurveTo(6.42, -0.25, 6.18, -1.25, 5.25, -1.66);
  // 下側ウエスト（上側よりやや右寄りにずれているのがオフセットの象徴）
  s.bezierCurveTo(4.48, -1.96, 3.72, -1.52, 3.28, -1.26);
  s.bezierCurveTo(2.96, -1.08, 2.68, -1.35, 2.18, -1.22);
  // 下側ホーン（短めでシャープ）
  s.bezierCurveTo(1.85, -1.14, 1.68, -0.92, 1.82, -0.76);
  s.bezierCurveTo(1.94, -0.62, 2.08, -0.45, 2.1, -0.34);
  s.lineTo(2.05, 0.34);

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.05,
    bevelSegments: 5,
    curveSegments: 32,
  });

  // 表面が z = 0 に来るように配置＆UVを0..1に正規化（サンバーストテクスチャ用）
  geom.translate(0, 0, -0.415);
  geom.computeBoundingBox();
  const bb = geom.boundingBox!;
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const sizeX = bb.max.x - bb.min.x;
  const sizeY = bb.max.y - bb.min.y;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x - bb.min.x) / sizeX, (y - bb.min.y) / sizeY);
  }
  uv.needsUpdate = true;
  return geom;
}

/**
 * Jazz Bass らしいピックガード形状
 */
function createPickguardGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(2.05, 0.36);
  s.bezierCurveTo(1.9, 0.52, 1.66, 0.92, 1.48, 1.06);
  s.bezierCurveTo(1.88, 1.24, 2.52, 1.18, 2.95, 0.92);
  s.bezierCurveTo(3.26, 0.72, 3.55, 0.68, 3.68, 0.44);
  s.lineTo(3.68, -0.52);
  s.bezierCurveTo(3.52, -0.78, 3.12, -1.06, 2.66, -1.08);
  s.bezierCurveTo(2.22, -1.1, 1.92, -0.92, 1.98, -0.72);
  s.bezierCurveTo(2.06, -0.52, 2.12, -0.4, 2.1, -0.35);
  s.lineTo(2.05, 0.36);

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 24,
  });
  return geom;
}

/**
 * 象徴的なカーブしたクローム・コントロールプレート
 */
function createControlPlateGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(3.58, -0.56);
  s.bezierCurveTo(4.02, -0.68, 4.58, -0.85, 5.14, -0.92);
  s.bezierCurveTo(5.32, -0.96, 5.32, -1.24, 5.08, -1.32);
  s.bezierCurveTo(4.45, -1.42, 3.85, -1.24, 3.45, -0.95);
  s.bezierCurveTo(3.32, -0.82, 3.4, -0.6, 3.58, -0.56);

  return new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 20,
  });
}

/**
 * Fender スタイルのヘッドストック形状
 */
function createHeadstockGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(NUT_X, 0.2);
  s.bezierCurveTo(NUT_X - 0.16, 0.24, NUT_X - 0.28, 0.5, NUT_X - 0.56, 0.56);
  s.lineTo(NUT_X - 1.58, 0.58);
  // 先端の大きな丸み
  s.bezierCurveTo(NUT_X - 2.12, 0.58, NUT_X - 2.22, -0.18, NUT_X - 1.68, -0.28);
  // 下縁の滑らかなライン
  s.bezierCurveTo(NUT_X - 1.25, -0.35, NUT_X - 0.9, -0.18, NUT_X - 0.45, -0.2);
  s.lineTo(NUT_X, -0.2);
  s.closePath();

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geom.translate(0, 0, -0.16);
  return geom;
}

/**
 * Fender ヴィンテージ・クローバーペグつまみ形状
 */
function createCloverKeyGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.03, -0.1);
  s.bezierCurveTo(-0.08, -0.09, -0.115, -0.03, -0.105, 0.03);
  s.bezierCurveTo(-0.095, 0.08, -0.055, 0.09, -0.04, 0.08);
  s.bezierCurveTo(-0.055, 0.125, -0.025, 0.155, 0, 0.155);
  s.bezierCurveTo(0.025, 0.155, 0.055, 0.125, 0.04, 0.08);
  s.bezierCurveTo(0.055, 0.09, 0.095, 0.08, 0.105, 0.03);
  s.bezierCurveTo(0.115, -0.03, 0.08, -0.09, 0.03, -0.1);
  s.closePath();

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geom.translate(0, 0, -0.016);
  return geom;
}

/**
 * テーパーのついたネック＆指板（カスタム台形板）
 */
function createTaperedBoardGeometry(
  xStart: number,
  xEnd: number,
  halfWStart: number,
  halfWEnd: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(xStart, halfWStart);
  s.lineTo(xEnd, halfWEnd);
  s.lineTo(xEnd, -halfWEnd);
  s.lineTo(xStart, -halfWStart);
  s.closePath();

  return new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
}

interface VibratingStringProps {
  stringNum: BassStringNumber;
  intensity: number;
  isHighlighted: boolean;
}

function BassStringMesh({ stringNum, intensity, isHighlighted }: VibratingStringProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const meta = BASS_STRINGS[stringNum];

  // 弦の始点（ナット）〜終点（ブリッジ）
  const startY = getStringYAtX(stringNum, NUT_X);
  const endY = getStringYAtX(stringNum, BRIDGE_X);
  const dx = BRIDGE_X - NUT_X;
  const dy = endY - startY;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const midX = (NUT_X + BRIDGE_X) / 2;
  const midY = (startY + endY) / 2;

  // ヘッド側の弦（ナット〜ペグ）
  const pegIdx = 4 - stringNum; // 4弦=0(一番左寄り), 1弦=3(右寄り) -> 実際は4弦が一番ナット側
  const pegX = NUT_X - 0.56 - (stringNum === 4 ? 0 : stringNum === 3 ? 0.34 : stringNum === 2 ? 0.68 : 1.02);
  const pegY = 0.36;
  const headDx = pegX - NUT_X;
  const headDy = pegY - startY;
  const headLen = Math.hypot(headDx, headDy);
  const headAngle = Math.atan2(headDy, headDx);
  const radius = (meta.gaugeMm / 1000) * 11.5;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (intensity > 0.01) {
      const freq = 42 + (4 - stringNum) * 14;
      const vib = Math.sin(clock.getElapsedTime() * freq) * 0.022 * intensity;
      meshRef.current.position.y = midY + vib;
      meshRef.current.position.z = 0.168 + Math.abs(vib) * 0.35;
    } else {
      meshRef.current.position.y = midY;
      meshRef.current.position.z = 0.168;
    }
  });

  // 使わない警告回避
  void pegIdx;

  return (
    <group>
      {/* メイン弦（ナット〜ブリッジ） */}
      <mesh
        ref={meshRef}
        position={[midX, midY, 0.168]}
        rotation={[0, 0, angle - Math.PI / 2]}
      >
        <cylinderGeometry args={[radius, radius, length, 10]} />
        <meshStandardMaterial
          color={intensity > 0.08 || isHighlighted ? meta.color : '#D8DEE8'}
          emissive={intensity > 0.08 || isHighlighted ? meta.color : '#000000'}
          emissiveIntensity={intensity > 0.08 ? 1.1 * intensity : isHighlighted ? 0.45 : 0}
          metalness={0.88}
          roughness={0.22}
        />
      </mesh>
      {/* ヘッド部弦（ナット〜ペグ） */}
      <mesh
        position={[(NUT_X + pegX) / 2, (startY + pegY) / 2, 0.125]}
        rotation={[0, 0, headAngle - Math.PI / 2]}
      >
        <cylinderGeometry args={[radius * 0.9, radius * 0.9, headLen, 8]} />
        <meshStandardMaterial color="#C8D0DC" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

function FenderJazzBassModel({
  finish,
  pickguard,
  highlights = [],
  vibratingStrings = {},
  showPartHotspots = false,
  discoveredPartIds = [],
  selectedPartId = null,
  onFretClick,
}: Omit<Bass3DProps, 'cameraPreset' | 'className' | 'onSelectPart'>) {
  const bodyGeom = useMemo(() => createJazzBassBodyGeometry(), []);
  const pickguardGeom = useMemo(() => createPickguardGeometry(), []);
  const controlPlateGeom = useMemo(() => createControlPlateGeometry(), []);
  const headstockGeom = useMemo(() => createHeadstockGeometry(), []);
  const cloverKeyGeom = useMemo(() => createCloverKeyGeometry(), []);

  const fret20X = getFretWireX(TOTAL_FRETS) + 0.14;
  const neckBackGeom = useMemo(
    () => createTaperedBoardGeometry(NUT_X, fret20X, 0.2, 0.32, 0.17),
    [fret20X]
  );
  const fretboardGeom = useMemo(
    () => createTaperedBoardGeometry(NUT_X, fret20X, 0.195, 0.315, 0.042),
    [fret20X]
  );

  const bodyTexture = useMemo(() => getBodyTexture(finish), [finish]);
  const pickguardTexture = useMemo(() => getPickguardTexture(pickguard), [pickguard]);
  const fretboardTexture = useMemo(
    () => getWoodTexture(finish.fretboardWood),
    [finish.fretboardWood]
  );
  const mapleNeckTexture = useMemo(() => getWoodTexture('maple'), []);

  const hardwareColor = finish.hardwareColor === 'gold' ? '#E4BE68' : '#E2E8F0';
  const pickguardBaseColor =
    pickguard === 'matte-black'
      ? '#1B1E26'
      : pickguard === 'mint-green'
        ? '#C5D8CD'
        : '#FFFFFF';

  const highlightedStrings = useMemo(
    () => new Set(highlights.map((h) => h.string)),
    [highlights]
  );

  const frets = useMemo(() => Array.from({ length: TOTAL_FRETS }, (_, i) => i + 1), []);
  const inlayFrets = [3, 5, 7, 9, 12, 15, 17, 19];

  // ペグ位置（4弦が一番ナット寄り → 1弦が一番ヘッド先端寄り）
  const pegXPositions = [NUT_X - 0.56, NUT_X - 0.9, NUT_X - 1.24, NUT_X - 1.58];

  return (
    <group>
      {/* ======== 1. Jazz Bass ボディ ======== */}
      <mesh geometry={bodyGeom} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={bodyTexture ? '#FFFFFF' : finish.primaryColor}
          map={bodyTexture}
          metalness={finish.bodyStyle === 'metallic' ? 0.55 : 0.08}
          roughness={finish.bodyStyle === 'metallic' ? 0.22 : 0.18}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
          reflectivity={0.95}
        />
      </mesh>

      {/* ======== 2. ピックガード ======== */}
      <mesh geometry={pickguardGeom} position={[0, 0, 0.015]} receiveShadow>
        <meshPhysicalMaterial
          color={pickguardTexture ? '#FFFFFF' : pickguardBaseColor}
          map={pickguardTexture}
          roughness={pickguard === 'matte-black' ? 0.65 : 0.22}
          clearcoat={pickguard === 'matte-black' ? 0.1 : 0.75}
        />
      </mesh>

      {/* ======== 3. クローム・コントロールプレート＆3ノブ ======== */}
      <mesh geometry={controlPlateGeom} position={[0, 0, 0.02]}>
        <meshStandardMaterial color={hardwareColor} metalness={0.95} roughness={0.12} />
      </mesh>
      {[
        [3.74, -0.82],
        [4.18, -0.94],
        [4.62, -1.04],
      ].map(([kx, ky], idx) => (
        <group key={idx} position={[kx, ky, 0.11]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.115, 0.16, 20]} />
            <meshStandardMaterial color="#181B22" roughness={0.38} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.012, 16]} />
            <meshStandardMaterial color={hardwareColor} metalness={0.92} roughness={0.18} />
          </mesh>
          {/* 白インジケーター線 */}
          <mesh position={[0, 0.045, 0.092]}>
            <boxGeometry args={[0.014, 0.06, 0.008]} />
            <meshStandardMaterial color="#F8FAFC" />
          </mesh>
        </group>
      ))}
      {/* アウトプットジャック */}
      <mesh position={[5.04, -1.1, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.05, 16]} />
        <meshStandardMaterial color={hardwareColor} metalness={0.95} roughness={0.15} />
      </mesh>

      {/* ======== 4. J-Bass デュアル・シングルコイルピックアップ ======== */}
      {[3.16, 4.18].map((px, idx) => (
        <group key={idx} position={[px, 0, 0.085]}>
          <mesh>
            <boxGeometry args={[0.24, 0.94, 0.12]} />
            <meshStandardMaterial color="#151820" roughness={0.42} metalness={0.15} />
          </mesh>
          {/* 8本の金属ポールピース（各弦2本ずつ） */}
          {LOW_TO_HIGH_STRINGS.map((s) => {
            const sy = getStringYAtX(s, px);
            return (
              <React.Fragment key={s}>
                <mesh position={[0, sy + 0.032, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.02, 12]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.15} />
                </mesh>
                <mesh position={[0, sy - 0.032, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.02, 12]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.15} />
                </mesh>
              </React.Fragment>
            );
          })}
        </group>
      ))}

      {/* ======== 5. ヴィンテージ・クロームブリッジ ======== */}
      <group position={[BRIDGE_X + 0.12, 0, 0.05]}>
        <mesh>
          <boxGeometry args={[0.52, 0.84, 0.055]} />
          <meshStandardMaterial color={hardwareColor} metalness={0.95} roughness={0.14} />
        </mesh>
        {/* 4つのバレルサドル */}
        {LOW_TO_HIGH_STRINGS.map((s) => {
          const sy = getStringYAtX(s, BRIDGE_X);
          return (
            <mesh key={s} position={[-0.1, sy, 0.072]}>
              <cylinderGeometry args={[0.045, 0.045, 0.14, 14]} />
              <meshStandardMaterial color={hardwareColor} metalness={0.92} roughness={0.2} />
            </mesh>
          );
        })}
      </group>

      {/* ======== 6. メイプルネック & 指板 ======== */}
      <mesh geometry={neckBackGeom} position={[0, 0, -0.095]} castShadow>
        <meshStandardMaterial map={mapleNeckTexture} roughness={0.35} metalness={0.05} />
      </mesh>
      <mesh geometry={fretboardGeom} position={[0, 0, 0.075]} receiveShadow>
        <meshStandardMaterial map={fretboardTexture} roughness={0.42} metalness={0.05} />
      </mesh>

      {/* ナット（白/ボーン） */}
      <mesh position={[NUT_X, 0, 0.13]}>
        <boxGeometry args={[0.045, 0.39, 0.045]} />
        <meshStandardMaterial color="#F5F0E1" roughness={0.35} />
      </mesh>

      {/* 20本の金属フレットワイヤー */}
      {frets.map((f) => {
        const fx = getFretWireX(f);
        const t = (fx - NUT_X) / (fret20X - NUT_X);
        const width = (0.195 + (0.315 - 0.195) * t) * 2;
        return (
          <mesh key={f} position={[fx, 0, 0.122]}>
            <cylinderGeometry args={[0.011, 0.011, width, 8]} />
            <meshStandardMaterial color="#DCE4EE" metalness={0.95} roughness={0.18} />
          </mesh>
        );
      })}

      {/* ポジションマーク（インレイ） */}
      {inlayFrets.map((f) => {
        const cx = (getFretWireX(f - 1) + getFretWireX(f)) / 2;
        const dotColor = finish.fretboardWood === 'maple' ? '#1E242E' : '#F3EDE0';
        if (f === 12) {
          return (
            <React.Fragment key={f}>
              <mesh position={[cx, 0.11, 0.121]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
                <meshStandardMaterial color={dotColor} roughness={0.25} />
              </mesh>
              <mesh position={[cx, -0.11, 0.121]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
                <meshStandardMaterial color={dotColor} roughness={0.25} />
              </mesh>
            </React.Fragment>
          );
        }
        return (
          <mesh key={f} position={[cx, 0, 0.121]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.038, 0.008, 16]} />
            <meshStandardMaterial color={dotColor} roughness={0.25} />
          </mesh>
        );
      })}

      {/* ======== 7. Fender スタイル ヘッドストック＆4連ペグ ======== */}
      <mesh geometry={headstockGeom} position={[0, 0, 0.06]} castShadow>
        <meshStandardMaterial map={mapleNeckTexture} roughness={0.3} metalness={0.05} />
      </mesh>
      {/* 4つのヴィンテージ・クローバーペグ */}
      {pegXPositions.map((px, idx) => (
        <group key={idx} position={[px, 0.36, 0.08]}>
          {/* 表面ブッシング（リング） */}
          <mesh position={[0, 0, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.072, 0.078, 0.024, 16]} />
            <meshStandardMaterial color={hardwareColor} metalness={0.78} roughness={0.24} />
          </mesh>
          {/* ポスト（弦を巻く軸） */}
          <mesh position={[0, 0, 0.065]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.046, 0.054, 0.16, 16]} />
            <meshStandardMaterial color={hardwareColor} metalness={0.78} roughness={0.24} />
          </mesh>
          {/* 裏面ペグプレート＆ギアベース */}
          <mesh position={[0, -0.02, -0.21]}>
            <boxGeometry args={[0.2, 0.24, 0.036]} />
            <meshStandardMaterial color={hardwareColor} metalness={0.78} roughness={0.26} />
          </mesh>
          {/* つまみ軸（ヘッド上端からしっかり突き出す） */}
          <mesh position={[0, 0.24, -0.14]}>
            <cylinderGeometry args={[0.028, 0.032, 0.34, 12]} />
            <meshStandardMaterial color={hardwareColor} metalness={0.76} roughness={0.26} />
          </mesh>
          {/* クローバーペグつまみ（上側に出る羽） */}
          <mesh geometry={cloverKeyGeom} position={[0, 0.48, -0.14]}>
            <meshStandardMaterial color={hardwareColor} metalness={0.74} roughness={0.28} />
          </mesh>
        </group>
      ))}
      {/* ストリングリテーナー（丸いクロームパーツ） */}
      <mesh position={[NUT_X - 0.92, -0.02, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.03, 14]} />
        <meshStandardMaterial color={hardwareColor} metalness={0.95} roughness={0.14} />
      </mesh>

      {/* ======== 8. 4本のベース弦（物理振動連動） ======== */}
      {LOW_TO_HIGH_STRINGS.map((s) => (
        <BassStringMesh
          key={s}
          stringNum={s}
          intensity={vibratingStrings[s] ?? 0}
          isHighlighted={highlightedStrings.has(s)}
        />
      ))}

      {/* ======== 9. クリック試奏できる透明ヒットエリア（0〜15フレット） ======== */}
      {onFretClick &&
        LOW_TO_HIGH_STRINGS.map((s) =>
          Array.from({ length: 16 }, (_, f) => {
            const x = getFretCenterX(f);
            const y = getStringYAtX(s, Math.max(NUT_X, x));
            const width =
              f === 0 ? 0.28 : Math.max(0.16, getFretWireX(f) - getFretWireX(f - 1));
            return (
              <mesh
                key={`hit-${s}-${f}`}
                position={[x, y, 0.16]}
                onClick={(e) => {
                  e.stopPropagation();
                  onFretClick(s, f);
                }}
              >
                <planeGeometry args={[width * 0.92, 0.11]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>
            );
          })
        )}

      {/* ======== 10. 押さえるフレットの発光マーカー ======== */}
      {highlights.map((hl, idx) => {
        const cx = getFretCenterX(hl.fret);
        const cy = getStringYAtX(hl.string, Math.max(NUT_X, cx));
        const strMeta = BASS_STRINGS[hl.string];
        const fingerMeta = FINGER_META[hl.finger];
        const color = hl.color ?? (hl.fret === 0 ? strMeta.color : fingerMeta.color);
        const isDenseScale = highlights.length > 6;
        const scale = isDenseScale ? (hl.isCurrent ? 0.95 : 0.72) : hl.isCurrent ? 1.2 : 0.92;

        return (
          <group key={`hl-${hl.string}-${hl.fret}-${idx}`} position={[cx, cy, 0.195]}>
            {/* 発光リング */}
            <mesh scale={[scale, scale, 1]}>
              <ringGeometry args={[0.075, 0.115, 28]} />
              <meshBasicMaterial color={color} transparent opacity={hl.isCurrent ? 0.95 : 0.65} />
            </mesh>
            {/* 発光コアディスク */}
            <mesh scale={[scale, scale, 1]}>
              <circleGeometry args={[0.072, 24]} />
              <meshBasicMaterial color={color} transparent opacity={hl.isCurrent ? 0.88 : 0.45} />
            </mesh>
          </group>
        );
      })}

      {/* ======== 11. World 0-1 用インタラクティブパーツ探索アンカー＆引き出し線 ======== */}
      {showPartHotspots &&
        BASS_PART_HOTSPOTS.map((part) => {
          const isFound = discoveredPartIds.includes(part.id);
          const isSelected = selectedPartId === part.id;
          const pinColor = isSelected ? '#22D3EE' : isFound ? '#34D399' : '#38BDF8';
          const p0 = new THREE.Vector3(...part.position);
          const p1 = new THREE.Vector3(...part.labelPosition);
          const stemVec = p1.clone().sub(p0);
          const stemLen = stemVec.length();
          const stemMid = p0.clone().add(p1).multiplyScalar(0.5);
          const stemQuat = new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            stemLen > 0.001 ? stemVec.clone().normalize() : new THREE.Vector3(0, 1, 0)
          );

          return (
            <group key={part.id}>
              {/* 実際のパーツ位置を示す発光アンカー点 */}
              <mesh position={part.position}>
                <sphereGeometry args={[isSelected ? 0.075 : 0.055, 16, 16]} />
                <meshBasicMaterial color={pinColor} />
              </mesh>
              {/* アンカー点からラベルへ伸びる細い引き出し線 */}
              {stemLen > 0.08 && (
                <mesh position={stemMid} quaternion={stemQuat}>
                  <cylinderGeometry args={[0.012, 0.012, Math.max(0.05, stemLen - 0.12), 8]} />
                  <meshBasicMaterial color={pinColor} transparent opacity={0.7} />
                </mesh>
              )}
            </group>
          );
        })}
    </group>
  );
}

interface ProjectedOverlayItem {
  key: string;
  position: [number, number, number];
  distanceFactor?: number;
  zRange: [number, number];
}

function OverlayProjector({
  items,
  overlayRefs,
}: {
  items: ProjectedOverlayItem[];
  overlayRefs: React.MutableRefObject<Map<string, HTMLDivElement>>;
}) {
  const { camera, size } = useThree();
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpCamPos = useMemo(() => new THREE.Vector3(), []);
  const tmpCamDir = useMemo(() => new THREE.Vector3(), []);
  const tmpDelta = useMemo(() => new THREE.Vector3(), []);

  const projectAll = useCallback(() => {
    camera.updateMatrixWorld();
    camera.getWorldPosition(tmpCamPos);
    camera.getWorldDirection(tmpCamDir);

    for (const item of items) {
      const el = overlayRefs.current.get(item.key);
      if (!el) continue;

      tmpPos.set(item.position[0], item.position[1], item.position[2]);
      const isBehind = tmpDelta.subVectors(tmpPos, tmpCamPos).dot(tmpCamDir) <= 0;
      if (isBehind) {
        el.style.visibility = 'hidden';
        continue;
      }

      const dist = tmpPos.distanceTo(tmpCamPos);
      tmpPos.project(camera);

      const sx = (tmpPos.x * 0.5 + 0.5) * size.width;
      const sy = (-tmpPos.y * 0.5 + 0.5) * size.height;

      let scale = 1;
      if (item.distanceFactor && camera instanceof THREE.PerspectiveCamera) {
        const vFOV = (camera.fov * Math.PI) / 180;
        const rawScale = item.distanceFactor / (2 * Math.tan(vFOV / 2) * Math.max(0.5, dist));
        scale = THREE.MathUtils.clamp(rawScale, 0.65, 1.35);
      }

      const [zMax, zMin] = item.zRange;
      const depthRatio = THREE.MathUtils.clamp(
        (dist - camera.near) / Math.max(0.001, camera.far - camera.near),
        0,
        1
      );
      el.style.zIndex = String(Math.round(zMax + (zMin - zMax) * depthRatio));
      el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${scale})`;
      el.style.visibility = 'visible';
    }
  }, [camera, size, items, overlayRefs, tmpPos, tmpCamPos, tmpCamDir, tmpDelta]);

  useLayoutEffect(() => {
    projectAll();
  }, [projectAll]);

  useFrame(() => {
    projectAll();
  });

  return null;
}

export const Bass3D: React.FC<Bass3DProps> = ({
  finish,
  pickguard,
  cameraPreset,
  cameraResetKey = 0,
  focusPoint = null,
  highlights = [],
  vibratingStrings,
  showPartHotspots = false,
  discoveredPartIds = [],
  selectedPartId = null,
  onSelectPart,
  onFretClick,
  className = '',
}) => {
  const overlayRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const registerOverlay = useCallback((key: string, el: HTMLDivElement | null) => {
    if (el) overlayRefs.current.set(key, el);
    else overlayRefs.current.delete(key);
  }, []);

  const isDenseScale = highlights.length > 6;

  const visibleHighlights = useMemo(
    () =>
      highlights
        .map((hl, idx) => {
          const cx = getFretCenterX(hl.fret);
          const cy = getStringYAtX(hl.string, Math.max(NUT_X, cx));
          return { hl, idx, key: `hl-${hl.string}-${hl.fret}-${idx}`, cx, cy };
        })
        .filter(({ hl }) => !isDenseScale || hl.isCurrent),
    [highlights, isDenseScale]
  );

  const projectedItems = useMemo<ProjectedOverlayItem[]>(() => {
    const list: ProjectedOverlayItem[] = [];
    for (const item of visibleHighlights) {
      list.push({
        key: item.key,
        position: [item.cx, item.cy, 0.195],
        distanceFactor: 6.8,
        zRange: [10, 1],
      });
    }
    if (showPartHotspots) {
      for (const part of BASS_PART_HOTSPOTS) {
        list.push({
          key: `part-${part.id}`,
          position: part.labelPosition,
          zRange: [20, 11],
        });
      }
    }
    return list;
  }, [visibleHighlights, showPartHotspots]);

  return (
    <div className={`relative w-full h-full select-none touch-none ${className}`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA_TARGETS[cameraPreset].pos, fov: 36, near: 0.1, far: 90 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}
      >
        <color attach="background" args={['#090C14']} />
        <fog attach="fog" args={['#090C14', 34, 65]} />

        {/* スタジオ照明 */}
        <ambientLight intensity={0.45} />
        <directionalLight
          position={[4, 7, 8]}
          intensity={1.7}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-6, 3, 5]} intensity={0.95} color="#B8E1FF" />
        <pointLight position={[2, -4, 4]} intensity={0.7} color="#FF9F68" />

        {/* 金属クローム＆グロス塗装を映えさせるスタジオ反射環境 */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.4}
            position={[0, 6, 4]}
            scale={[14, 3, 1]}
            color="#FFFFFF"
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            position={[-6, 2, 5]}
            scale={[5, 8, 1]}
            color="#7DD3FC"
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            position={[7, -2, 4]}
            scale={[6, 6, 1]}
            color="#FDBA74"
          />
        </Environment>

        <FenderJazzBassModel
          finish={finish}
          pickguard={pickguard}
          highlights={highlights}
          vibratingStrings={vibratingStrings}
          showPartHotspots={showPartHotspots}
          discoveredPartIds={discoveredPartIds}
          selectedPartId={selectedPartId}
          onFretClick={onFretClick}
        />

        <CameraRig preset={cameraPreset} resetKey={cameraResetKey} focusPoint={focusPoint} />
        <OverlayProjector items={projectedItems} overlayRefs={overlayRefs} />
      </Canvas>

      {/* 3D座標連動DOMオーバーレイ（React 19ネイティブ描画・drei Htmlのレース条件を回避） */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {visibleHighlights.map(({ hl, key }) => {
          const strMeta = BASS_STRINGS[hl.string];
          const fingerMeta = FINGER_META[hl.finger];
          const color = hl.color ?? (hl.fret === 0 ? strMeta.color : fingerMeta.color);
          const badgeText =
            hl.label ?? (hl.fret === 0 ? '開放(0)' : `F${hl.fret}·指${hl.finger}`);

          return (
            <div
              key={key}
              ref={(el) => registerOverlay(key, el)}
              className="pointer-events-none absolute top-0 left-0 will-change-transform"
              style={{ visibility: 'hidden' }}
            >
              <div
                className="flex items-center justify-center rounded-full font-mono font-bold shadow-lg whitespace-nowrap select-none"
                style={{
                  backgroundColor: hl.isCurrent ? color : 'rgba(15, 23, 42, 0.9)',
                  color: hl.isCurrent ? '#070A10' : color,
                  border: `2px solid ${color}`,
                  padding: isDenseScale ? '1px 5px' : hl.fret === 0 ? '2px 7px' : '2px 6px',
                  fontSize: isDenseScale ? '10px' : hl.isCurrent ? '12px' : '10px',
                  boxShadow: hl.isCurrent ? `0 0 18px ${color}` : 'none',
                  transform: hl.isCurrent ? 'scale(1.12)' : 'scale(0.95)',
                }}
              >
                {badgeText}
              </div>
            </div>
          );
        })}

        {showPartHotspots &&
          BASS_PART_HOTSPOTS.map((part) => {
            const key = `part-${part.id}`;
            const isFound = discoveredPartIds.includes(part.id);
            const isSelected = selectedPartId === part.id;

            return (
              <div
                key={key}
                ref={(el) => registerOverlay(key, el)}
                className="pointer-events-auto absolute top-0 left-0 will-change-transform"
                style={{ visibility: 'hidden' }}
              >
                <button
                  type="button"
                  onClick={() => onSelectPart?.(part)}
                  className={`group flex items-center gap-1 rounded-full px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-xl border touch-none ${
                    isSelected
                      ? 'bg-cyan-400 text-slate-950 border-white scale-110 shadow-cyan-400/50'
                      : isFound
                        ? 'bg-emerald-500/90 text-slate-950 border-emerald-200 hover:scale-105'
                        : 'bg-slate-900/90 text-cyan-300 border-cyan-400/80 hover:bg-cyan-400 hover:text-slate-950 animate-pulse'
                  }`}
                >
                  <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-current" />
                  {isFound ? `✓ ${part.name}` : `? ${part.name}`}
                </button>
              </div>
            );
          })}
      </div>
    </div>
  );
};

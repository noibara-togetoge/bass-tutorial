import * as THREE from 'three';
import type { BassFinish, PickguardStyle } from '../types/bass';

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getBodyTexture(finish: BassFinish): THREE.CanvasTexture | null {
  if (finish.bodyStyle !== 'sunburst') return null;
  const key = `body-${finish.id}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // ベース塗り（濃いエスプレッソブラック）
  ctx.fillStyle = finish.tertiaryColor ?? '#120C0A';
  ctx.fillRect(0, 0, 1024, 1024);

  // 3トーン・サンバーストの楕円グラデーション
  ctx.save();
  ctx.translate(540, 515);
  ctx.scale(1.18, 0.92);
  const grad = ctx.createRadialGradient(0, 0, 55, 0, 0, 415);
  grad.addColorStop(0.0, '#F5C156');
  grad.addColorStop(0.28, finish.primaryColor);
  grad.addColorStop(0.56, finish.secondaryColor ?? '#9E2A1C');
  grad.addColorStop(0.79, '#3A110C');
  grad.addColorStop(0.95, finish.tertiaryColor ?? '#120C0A');
  grad.addColorStop(1.0, '#0B0807');
  ctx.fillStyle = grad;
  ctx.fillRect(-540, -540, 1080, 1080);
  ctx.restore();

  // さりげないアルダー木目
  ctx.globalAlpha = 0.08;
  for (let y = 0; y < 1024; y += 3) {
    const wave = Math.sin(y * 0.03) * 18 + Math.cos(y * 0.011) * 28;
    ctx.strokeStyle = y % 6 === 0 ? '#2A1205' : '#FFE0A3';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + wave, 700, y - wave, 1024, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getPickguardTexture(style: PickguardStyle): THREE.CanvasTexture | null {
  if (style === 'matte-black' || style === 'mint-green') return null;
  const key = `pg-${style}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (style === 'tortoise') {
    ctx.fillStyle = '#380E0A';
    ctx.fillRect(0, 0, 512, 512);

    // 疑似ランダム（毎回同じ美しいべっ甲柄になるように固定シード）
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const colors = ['#7D2315', '#B8451D', '#E28A30', '#230806', '#56150D'];
    for (let i = 0; i < 220; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rx = 10 + rand() * 38;
      const ry = 8 + rand() * 26;
      const rot = rand() * Math.PI;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.globalAlpha = 0.45 + rand() * 0.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else if (style === 'white-pearl') {
    ctx.fillStyle = '#E8E5DC';
    ctx.fillRect(0, 0, 512, 512);
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const colors = ['#FFFFFF', '#D9DCE2', '#EFECE4', '#CBD2DC'];
    for (let i = 0; i < 180; i++) {
      ctx.save();
      ctx.translate(rand() * 512, rand() * 512);
      ctx.rotate(rand() * Math.PI);
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 + rand() * 44, 6 + rand() * 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.32, 0.32);
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export function getWoodTexture(wood: 'rosewood' | 'maple'): THREE.CanvasTexture {
  const key = `wood-${wood}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wood === 'rosewood' ? '#3B231A' : '#E2BE88';
  ctx.fillRect(0, 0, 512, 128);

  for (let y = 0; y < 128; y += 2) {
    ctx.strokeStyle =
      wood === 'rosewood'
        ? y % 4 === 0
          ? 'rgba(24, 10, 6, 0.45)'
          : 'rgba(110, 66, 44, 0.25)'
        : y % 4 === 0
          ? 'rgba(186, 139, 78, 0.32)'
          : 'rgba(255, 236, 200, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      170,
      y + Math.sin(y * 0.2) * 3,
      340,
      y - Math.cos(y * 0.15) * 3,
      512,
      y
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

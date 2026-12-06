import { mulberry32 } from './seed';

export function paintPlaster(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 256;
  canvas.height = 256;
  ctx.fillStyle = '#e6dfd4';
  ctx.fillRect(0, 0, 256, 256);
  const random = mulberry32(41);
  for (let i = 0; i < 1400; i += 1) {
    const shade = 210 + Math.floor(random() * 28);
    ctx.fillStyle = `rgba(${shade}, ${shade - 8}, ${shade - 18}, 0.18)`;
    ctx.fillRect(random() * 256, random() * 256, 1 + random() * 2, 1 + random() * 2);
  }
}

export function paintWood(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 512;
  canvas.height = 512;
  const random = mulberry32(20261206);
  for (let plank = 0; plank < 6; plank += 1) {
    const y = plank * 86;
    const tone = plank % 2 === 0 ? '#c9aa7e' : '#b99568';
    ctx.fillStyle = tone;
    ctx.fillRect(0, y, 512, 85);
    ctx.fillStyle = 'rgba(92, 61, 34, 0.16)';
    ctx.fillRect(0, y + 84, 512, 2);
    for (let grain = 0; grain < 7; grain += 1) {
      ctx.strokeStyle = `rgba(96, 62, 34, ${0.05 + random() * 0.09})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const gy = y + 10 + random() * 62;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(120, gy + (random() - 0.5) * 10, 300, gy + (random() - 0.5) * 10, 512, gy + (random() - 0.5) * 4);
      ctx.stroke();
    }
  }
}

export function paintSky(canvas: HTMLCanvasElement, lighting: 'daylight' | 'night'): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 256;
  canvas.height = 320;
  const gradient = ctx.createLinearGradient(0, 0, 0, 320);
  if (lighting === 'daylight') {
    gradient.addColorStop(0, '#8eb4d4');
    gradient.addColorStop(0.55, '#d5e2ee');
    gradient.addColorStop(1, '#f3ecdf');
  } else {
    gradient.addColorStop(0, '#141822');
    gradient.addColorStop(1, '#232838');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 320);
}

export function paintPortrait(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = 280;
  const height = 460;
  canvas.width = width;
  canvas.height = height;
  ctx.fillStyle = '#171a22';
  ctx.fillRect(0, 0, width, height);
  const shapes: Array<{ x: number; y: number; r: number; color: string }> = [
    { x: 90, y: 120, r: 70, color: 'rgba(102, 227, 255, 0.85)' },
    { x: 180, y: 210, r: 84, color: 'rgba(167, 139, 250, 0.75)' },
    { x: 120, y: 320, r: 64, color: 'rgba(255, 122, 162, 0.8)' },
  ];
  for (const shape of shapes) {
    ctx.fillStyle = shape.color;
    ctx.beginPath();
    ctx.arc(shape.x, shape.y, shape.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(244, 239, 230, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, 80);
  ctx.lineTo(200, 150);
  ctx.lineTo(110, 250);
  ctx.closePath();
  ctx.stroke();
}

export function paintLandscape(canvas: HTMLCanvasElement, phase: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = 640;
  const height = 360;
  canvas.width = width;
  canvas.height = height;
  ctx.fillStyle = '#14161d';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(102, 227, 255, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 4) {
    const u = x / width;
    const chirp = Math.sin((u * u * 90 + phase) * Math.PI * 2);
    const y = height * 0.42 + chirp * (18 + u * 48);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const bars = 18;
  for (let index = 0; index < bars; index += 1) {
    const u = index / (bars - 1);
    const heightRatio = 0.18 + 0.62 * Math.abs(Math.sin(u * 9 + phase * 0.7));
    const barHeight = heightRatio * 120;
    ctx.fillStyle = index % 3 === 0 ? 'rgba(255, 122, 162, 0.85)' : index % 3 === 1 ? 'rgba(167, 139, 250, 0.85)' : 'rgba(102, 227, 255, 0.85)';
    ctx.fillRect(36 + index * 32, height - 48 - barHeight, 16, barHeight);
  }
}

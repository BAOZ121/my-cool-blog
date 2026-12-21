'use strict';

const studioDraw = [];
const ink = {
  rect(ctx, x, y, w, h, fill, stroke, radius = 0) {
    ctx.beginPath();
    if (radius && ctx.roundRect) ctx.roundRect(x, y, w, h, radius);
    else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); }
  },
  path(ctx, points, fill, stroke, width = 2, close = true) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const p of points.slice(1)) ctx.lineTo(...p);
    if (close) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  },
  line(ctx, x1, y1, x2, y2, color, width = 2) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  },
  circle(ctx, x, y, radius, fill, stroke, width = 2) {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, 2 * Math.PI);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  },
  metal(ctx, y, height, light = '#b6cbd5', dark = '#3c5565') {
    const gradient = ctx.createLinearGradient(0, y, 0, y + height);
    gradient.addColorStop(0, light); gradient.addColorStop(.16, light);
    gradient.addColorStop(.53, dark); gradient.addColorStop(1, dark);
    return gradient;
  },
  e(t) {
    const n = Math.min(1, Math.max(0, t));
    return n * n * (3 - 2 * n);
  },
  part(ctx, text, x, y, targetX, targetY) {
    ctx.save();
    const colors = atlasTheme.colors;
    let fontSize = Math.min(32, Math.max(15, 11800 / (ctx.canvas.clientWidth || 900)));
    ctx.font = '600 ' + fontSize + 'px system-ui, sans-serif';
    const measured = ctx.measureText(text).width;
    if (measured > 182) {
      fontSize = Math.max(14, Math.floor(182 * fontSize / measured));
      ctx.font = '600 ' + fontSize + 'px system-ui, sans-serif';
    }
    const w = ctx.measureText(text).width + 18, h = fontSize + 12;
    const left = Math.max(6, Math.min(894 - w, x - w / 2));
    const top = Math.max(5, Math.min(435 - h, y - h / 2));
    const ax = Math.max(left + 2, Math.min(left + w - 2, targetX));
    const ay = targetY > top + h / 2 ? top + h : top;
    ink.line(ctx, ax, ay, targetX, targetY, colors.accent, 1.5);
    ink.circle(ctx, targetX, targetY, 3.5, colors.accent);
    ink.rect(ctx, left, top, w, h, colors.overlay, colors['selected-line'], 3);
    ctx.fillStyle = colors.emphasis; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, left + 9, top + h / 2);
    ctx.restore();
  }
};

function drawStudioBackground(ctx) {
  // Continue the drafting grid into the margins when the canvas changes shape.
  const {a,d,e,f} = ctx.getTransform();
  const left=-e/a, top=-f/d, width=ctx.canvas.width/a, height=ctx.canvas.height/d;
  const colors = atlasTheme.colors;
  const tone = ctx.createLinearGradient(0, top, 0, top+height);
  tone.addColorStop(0, colors['stage-center']); tone.addColorStop(1, colors['stage-edge']);
  ctx.fillStyle = tone; ctx.fillRect(left-1, top-1, width+2, height+2);
  for (let x = Math.floor(left/25)*25; x <= left+width; x += 25) {
    ink.line(ctx, x, top, x, top+height, x % 100 === 0 ? colors['grid-major'] : colors.grid, .8);
  }
  for (let y = Math.floor((top-10)/25)*25+10; y <= top+height; y += 25) {
    ink.line(ctx, left, y, left+width, y, (y-60) % 100 === 0 ? colors['grid-major'] : colors.grid, .8);
  }
  ink.line(ctx, left, 361, left+width, 361, colors.track, 1.5);
}

/**
 * Minimalist High-Clarity 2D Truss Canvas Renderer v4
 * Features:
 * - 4 Material Visuals: steel, ibeam (thick double-flange), cable (sags when slack!), bamboo (slender golden)
 * - Disaster Event VFX Animations: GUST wind streaks, TRUCK_MOVE sliding pulse, OVERLOAD shockwave
 * - Thermal Stress Heat-Map Mode for Collapse Replay timeline
 * - Dynamic loadOverrides rendering + node hit-testing for FBD Practice Mode
 * - Guaranteed in-bounds auto-fit padding & label clamping
 */
window.TrussRenderer = (() => {
  'use strict';

  // Collects load-label boxes while drawLoads runs so member labels can avoid them
  let activeObstacles = null;

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 760;
      this.height = 420;
      this.dpr = 1;

      this.level = null;
      this.removedSet = new Set();
      this.loadOverrides = null;
      this.solveResult = null;
      this.aimedMemberId = null;
      this.hoveredMemberId = null;
      this.selectedNodeId = null;
      this.xray = false;
      this.heatmap = false;
      this.interactive = true;
      this.labelMode = 'smart'; // 'smart' | 'all' | 'none'
      this.highlightIds = new Set();
      this._labelQueue = [];
      this._obstacles = [];

      this.pullEffect = null;
      this.collapseAnim = null;
      this.disasterAnim = null; // { type, startMs, title, fromNodeId, toNodeId, targetNodeId }
      this.particles = [];
      this.rafId = null;
      this.time = 0;

      this.tx = { scale: 45, offsetX: 0, offsetY: 0 };
      this.resize();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width || 720));
      const h = Math.max(240, Math.round(rect.height || 400));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
    }

    setState({ level, removedIds, loadOverrides, solveResult, aimedMemberId, selectedNodeId, xray, heatmap, interactive, labelMode, highlightIds }) {
      this.labelMode = labelMode || 'smart';
      this.highlightIds = new Set(highlightIds || []);
      this.level = level;
      this.removedSet = new Set(removedIds || []);
      this.loadOverrides = loadOverrides || null;
      this.solveResult = solveResult;
      this.aimedMemberId = aimedMemberId || null;
      this.selectedNodeId = selectedNodeId || null;
      this.xray = Boolean(xray);
      this.heatmap = Boolean(heatmap);
      this.interactive = interactive !== false;
      this.computeTransform();
    }

    triggerPullEffect(memberId, category) {
      if (!this.level) return;
      const m = this.level.members.find((x) => x.id === memberId);
      if (!m) return;
      const p1 = this.worldToScreen(this.getNode(m.n1));
      const p2 = this.worldToScreen(this.getNode(m.n2));
      this.pullEffect = { memberId, p1, p2, startMs: performance.now(), category };

      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const color = category === 'ZERO_FORCE' ? '#10b981' : (category === 'HIGH_RISK' ? '#f59e0b' : '#0ea5e9');
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
        const spd = 1.4 + Math.random() * 3.2;
        this.particles.push({
          x: mx + (Math.random() - 0.5) * 24,
          y: my + (Math.random() - 0.5) * 18,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.0,
          life: 1,
          size: 2.5 + Math.random() * 3.5,
          color
        });
      }
    }

    triggerDisaster(disaster) {
      if (!disaster) return;
      this.disasterAnim = {
        ...disaster,
        startMs: performance.now()
      };
      // Add thematic burst particles
      const targetNode = disaster.targetNodeId ? this.getNode(disaster.targetNodeId) : null;
      const p = targetNode ? this.worldToScreen(targetNode) : { x: this.width * 0.5, y: this.height * 0.45 };
      const col = disaster.type === 'GUST' ? '#0ea5e9' : (disaster.type === 'TRUCK_MOVE' ? '#f97316' : '#dc2626');
      for (let i = 0; i < 24; i++) {
        const ang = disaster.type === 'GUST' ? (Math.random() - 0.5) * 0.4 : Math.random() * Math.PI * 2;
        const spd = disaster.type === 'GUST' ? 4 + Math.random() * 6 : 1.5 + Math.random() * 4;
        this.particles.push({
          x: disaster.type === 'GUST' ? Math.random() * 60 : p.x,
          y: disaster.type === 'GUST' ? 40 + Math.random() * (this.height - 80) : p.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1.1,
          size: 3 + Math.random() * 4,
          color: col
        });
      }
    }

    triggerCollapse(evalResult) {
      if (!this.level) return;
      const failedIds = new Set((evalResult.after.failedMembers || []).map((f) => f.id));
      const nodeSeeds = {};
      this.level.nodes.forEach((n, idx) => {
        nodeSeeds[n.id] = {
          vx: (idx % 2 === 0 ? 1 : -1) * (14 + Math.random() * 26),
          delay: Math.random() * 0.1
        };
      });
      this.collapseAnim = {
        startMs: performance.now(),
        failureMode: evalResult.after.failureMode || 'MECHANISM',
        pulledId: evalResult.memberId,
        failedIds,
        nodeSeeds
      };

      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      for (let i = 0; i < 30; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 5;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 70,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2,
          life: 1.15,
          size: 3.5 + Math.random() * 5,
          color: i % 3 === 0 ? '#ef4444' : (i % 3 === 1 ? '#f59e0b' : '#94a3b8')
        });
      }
    }

    clearCollapse() {
      this.collapseAnim = null;
      this.pullEffect = null;
      this.disasterAnim = null;
    }

    start() {
      if (this.rafId) return;
      const loop = (now) => {
        this.time = now * 0.001;
        this.render(now);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    getEffectiveNodes() {
      if (!this.level) return [];
      return window.TrussSolver.getEffectiveNodes(this.level, this.loadOverrides);
    }

    getNode(id) {
      const ov = this.loadOverrides && this.loadOverrides[id];
      const base = this.level.nodes.find((n) => n.id === id);
      if (!base) return null;
      return {
        ...base,
        fx: ov && ov.fx !== undefined ? ov.fx : (base.fx || 0),
        fy: ov && ov.fy !== undefined ? ov.fy : (base.fy || 0)
      };
    }

    computeTransform() {
      if (!this.level || !this.level.nodes.length) return;
      const effNodes = this.getEffectiveNodes();

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      let hasTopLoad = false;
      let hasLeftWind = false;
      let hasBottomFeature = false;

      for (const n of effNodes) {
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
        if (n.fx && n.fx > 0) hasLeftWind = true;
        if (n.fy && n.fy < 0 && n.y > (minY + maxY) * 0.4) hasTopLoad = true;
        if (n.support === 'pin' || n.support === 'roller_x') hasBottomFeature = true;
      }

      const padLeft = hasLeftWind ? 78 : (this.level.theme === 'crane' ? 54 : 46);
      const padRight = 46;
      const padTop = (hasTopLoad || this.level.theme === 'tower') ? 76 : 54;
      const padBottom = this.level.theme === 'crane'
        ? 82
        : (this.level.theme === 'bridge' ? 76 : (hasBottomFeature ? 58 : 46));

      const usableW = Math.max(120, this.width - padLeft - padRight);
      const usableH = Math.max(100, this.height - padTop - padBottom);
      const worldW = Math.max(1, maxX - minX);
      const worldH = Math.max(1, maxY - minY);

      const scale = Math.min(usableW / worldW, usableH / worldH);
      const drawnW = worldW * scale;
      const drawnH = worldH * scale;

      const leftStart = padLeft + (usableW - drawnW) / 2;
      const topStart = padTop + (usableH - drawnH) / 2;

      this.tx = {
        scale,
        offsetX: leftStart - minX * scale,
        offsetY: topStart + drawnH + minY * scale
      };
    }

    worldToScreen(pt) {
      return {
        x: this.tx.offsetX + pt.x * this.tx.scale,
        y: this.tx.offsetY - pt.y * this.tx.scale
      };
    }

    hitTestNode(clientX, clientY, radius = 20) {
      if (!this.level) return null;
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      let bestId = null;
      let bestD = radius;
      for (const n of this.level.nodes) {
        const p = this.worldToScreen(n);
        const d = Math.hypot(px - p.x, py - p.y);
        if (d < bestD) { bestD = d; bestId = n.id; }
      }
      return bestId;
    }

    hitTestMember(clientX, clientY, ignoreInteractive = false) {
      if (!this.level || this.collapseAnim) return null;
      if (!this.interactive && !ignoreInteractive) return null;
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;

      const resMap = (this.solveResult && this.solveResult.memberResults) || {};
      let bestId = null;
      let bestDist = 22;

      for (const m of this.level.members) {
        if (this.removedSet.has(m.id)) continue;
        const a = this.worldToScreen(this.getNode(m.n1));
        const b = this.worldToScreen(this.getNode(m.n2));
        const isSlack = Boolean(resMap[m.id] && resMap[m.id].slack);
        const d = isSlack
          ? pointToQuadBezierDist(px, py, a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2 + 16, b.x, b.y)
          : pointToSegmentDist(px, py, a.x, a.y, b.x, b.y);
        if (d < bestDist) {
          bestDist = d;
          bestId = m.id;
        }
      }
      return bestId;
    }

    render(now) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      let shakeX = 0;
      let shakeY = 0;
      if (this.collapseAnim) {
        const dt = (now - this.collapseAnim.startMs) / 1000;
        if (dt < 0.7) {
          const amp = (1 - dt / 0.7) * 7;
          shakeX = (Math.random() - 0.5) * amp;
          shakeY = (Math.random() - 0.5) * amp;
        }
      } else if (this.disasterAnim) {
        const dt = (now - this.disasterAnim.startMs) / 1000;
        if (dt < 0.55) {
          const amp = (1 - dt / 0.55) * 5;
          shakeX = (Math.random() - 0.5) * amp;
          shakeY = (Math.random() - 0.5) * amp;
        }
      }
      ctx.translate(shakeX, shakeY);

      this.computeTransform();
      this.drawBackground(ctx);
      this._labelQueue = [];
      this._obstacles = [];

      if (this.level) {
        this.drawThemeDecor(ctx);
        this.drawSupports(ctx);
        this.drawTruss(ctx, now);
        this.drawPullEffect(ctx, now);
        activeObstacles = this._obstacles;
        this.drawLoads(ctx, now);
        activeObstacles = null;
        if (this.xray && !this.heatmap) this._obstacles.push({ x: 10, y: 10, w: 210, h: 26 });
        this.drawLabels(ctx);
        this.drawDisasterVFX(ctx, now);
        this.drawParticles(ctx);
        this.drawOverlayHud(ctx, now);
      }

      ctx.restore();
    }

    drawBackground(ctx) {
      const w = this.width;
      const h = this.height;
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#f0f9ff');
      grad.addColorStop(1, '#f8fafc');
      ctx.fillStyle = grad;
      ctx.fillRect(-12, -12, w + 24, h + 24);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
      const step = 28;
      for (let x = step; x < w; x += step) {
        for (let y = step; y < h; y += step) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    }

    drawThemeDecor(ctx) {
      const w = this.width;
      const h = this.height;
      const theme = this.level.theme;

      if (theme === 'bridge') {
        const y0 = this.worldToScreen({ x: 0, y: 0 }).y;
        const xs = this.level.nodes.filter((n) => n.support).map((n) => n.x);
        const minSupX = xs.length ? Math.min(...xs) : 0;
        const maxSupX = xs.length ? Math.max(...xs) : 10;
        const leftX = this.worldToScreen({ x: minSupX, y: 0 }).x + 8;
        const rightX = this.worldToScreen({ x: maxSupX, y: 0 }).x - 8;

        const riverTop = Math.min(h - 24, y0 + 54);
        ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
        ctx.fillRect(0, riverTop, w, h - riverTop + 12);
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, riverTop);
        ctx.lineTo(w, riverTop);
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-4, y0 + 18, leftX + 4, h - y0);
        ctx.strokeRect(-4, y0 + 18, leftX + 4, h - y0);
        ctx.fillRect(rightX, y0 + 18, w - rightX + 4, h - y0);
        ctx.strokeRect(rightX, y0 + 18, w - rightX + 4, h - y0);

        for (const n of this.level.nodes) {
          if (n.support && n.x > minSupX + 0.5 && n.x < maxSupX - 0.5) {
            const px = this.worldToScreen(n).x;
            ctx.fillRect(px - 12, y0 + 21, 24, h - y0);
            ctx.strokeRect(px - 12, y0 + 21, 24, h - y0);
          }
        }
      } else if (theme === 'roof' || theme === 'tower') {
        const y0 = this.worldToScreen({ x: 0, y: 0 }).y + 21;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-12, y0, w + 24, h - y0 + 12);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(w, y0);
        ctx.stroke();
      } else if (theme === 'crane') {
        const wallX = this.worldToScreen({ x: 0, y: 0 }).x - 16;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-12, -12, Math.max(24, wallX + 12), h + 24);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wallX, 0);
        ctx.lineTo(wallX, h);
        ctx.stroke();

        const waterTop = h - 22;
        ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
        ctx.fillRect(wallX, waterTop, w - wallX + 12, 30);
      }
    }

    drawSupports(ctx) {
      for (const n of this.level.nodes) {
        if (!n.support) continue;
        const p = this.worldToScreen(n);
        ctx.save();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;

        if (n.support === 'pin') {
          if (this.level.theme === 'crane') {
            ctx.fillStyle = '#fb923c';
            ctx.beginPath();
            ctx.moveTo(p.x - 4, p.y);
            ctx.lineTo(p.x - 18, p.y - 9);
            ctx.lineTo(p.x - 18, p.y + 9);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = '#fb923c';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + 5);
            ctx.lineTo(p.x - 10, p.y + 20);
            ctx.lineTo(p.x + 10, p.y + 20);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (n.support === 'roller_x') {
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(p.x, p.y + 13, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(p.x - 12, p.y + 21);
          ctx.lineTo(p.x + 12, p.y + 21);
          ctx.stroke();
        } else if (n.support === 'roller_y') {
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(p.x - 11, p.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    getAnimatedNodePos(node, now) {
      const base = this.worldToScreen(node);

      if (!this.collapseAnim && this.solveResult && this.solveResult.displacements && this.solveResult.displacements[node.id]) {
        const d = this.solveResult.displacements[node.id];
        const amp = 140;
        let jx = 0, jy = 0;
        if (this.solveResult.maxRatio >= 0.72 && !node.support) {
          const intensity = Math.min(2.4, (this.solveResult.maxRatio - 0.7) * 7.5);
          jx = Math.sin(this.time * 42 + node.x * 3) * intensity;
          jy = Math.cos(this.time * 38 + node.y * 5) * intensity;
        }
        return {
          x: base.x + Math.max(-9, Math.min(9, d.ux * amp)) + jx,
          y: base.y - Math.max(-9, Math.min(9, d.uy * amp)) + jy
        };
      }

      if (this.collapseAnim) {
        const dt = (now - this.collapseAnim.startMs) / 1000;
        if (node.support) return base;
        const seed = this.collapseAnim.nodeSeeds[node.id] || { vx: 0, delay: 0 };
        if (dt < 0.35) {
          const vib = dt * 16;
          return {
            x: base.x + Math.sin(this.time * 75 + node.x) * vib,
            y: base.y + Math.cos(this.time * 70 + node.y) * vib
          };
        }
        const fallT = Math.max(0, dt - 0.35 - seed.delay);
        const drop = Math.min(this.height + 60, 0.5 * 500 * fallT * fallT);
        const driftX = seed.vx * fallT * (this.collapseAnim.failureMode === 'MECHANISM' ? 2.0 : 0.9);
        return { x: base.x + driftX, y: base.y + drop };
      }

      return base;
    }

    drawTruss(ctx, now) {
      const resMap = (this.solveResult && this.solveResult.memberResults) || {};
      const collapseDt = this.collapseAnim ? (now - this.collapseAnim.startMs) / 1000 : 0;

      // 1. Removed ghost bars
      for (const m of this.level.members) {
        if (!this.removedSet.has(m.id)) continue;
        const a = this.worldToScreen(this.getNode(m.n1));
        const b = this.worldToScreen(this.getNode(m.n2));
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Active bars (with 4 material visuals + heatmap + xray!)
      for (const m of this.level.members) {
        if (this.removedSet.has(m.id)) continue;
        const n1 = this.getNode(m.n1);
        const n2 = this.getNode(m.n2);
        const a = this.getAnimatedNodePos(n1, now);
        const b = this.getAnimatedNodePos(n2, now);
        const info = resMap[m.id];
        const mat = window.TrussSolver.getMaterial(m.material);

        const isAimed = this.aimedMemberId === m.id;
        const isHovered = this.hoveredMemberId === m.id && (this.interactive || this.heatmap) && !this.collapseAnim;
        const isFailedBar = this.collapseAnim && this.collapseAnim.failedIds.has(m.id);
        const isSlackCable = info && info.slack;

        let stroke = mat.color;
        let inner = mat.inner;
        let lineW = mat.width;
        let dashed = mat.id === 'cable';

        if (this.heatmap && info) {
          // Thermal stress heat-map for Collapse Replay!
          if (info.isZeroForce || info.slack) {
            stroke = '#059669'; inner = '#6ee7b7'; dashed = true;
          } else if (info.ratio >= 0.9) {
            stroke = '#dc2626'; inner = '#fca5a5';
          } else if (info.ratio >= 0.7) {
            stroke = '#ea580c'; inner = '#fdba74';
          } else if (info.ratio >= 0.4) {
            stroke = '#d97706'; inner = '#fde047';
          } else {
            stroke = '#0284c7'; inner = '#7dd3fc';
          }
        } else if (this.xray && info) {
          if (info.isZeroForce || info.slack) {
            stroke = '#059669'; inner = '#6ee7b7'; dashed = true;
          } else if (info.type === 'tension') {
            stroke = '#2563eb'; inner = '#93c5fd';
          } else {
            stroke = '#dc2626'; inner = '#fca5a5';
          }
        } else if (info && !this.collapseAnim && !isSlackCable) {
          if (info.ratio >= 0.85) {
            stroke = '#dc2626'; inner = '#fb923c';
          } else if (info.ratio >= 0.72) {
            stroke = '#d97706'; inner = '#fde047';
          }
        }

        if (isFailedBar) { stroke = '#dc2626'; inner = '#fca5a5'; }
        if (isAimed) { lineW = Math.max(lineW + 2.5, 11); stroke = '#ea580c'; inner = '#fde047'; }
        else if (isHovered && !this.heatmap) { lineW = Math.max(lineW + 1.5, 10); stroke = '#0284c7'; inner = '#7dd3fc'; }

        ctx.save();
        ctx.lineCap = 'round';

        if (isFailedBar && collapseDt > 0.35 && this.collapseAnim.failureMode === 'BUCKLING') {
          const bend = Math.min(36, (collapseDt - 0.35) * 90);
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineW;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(mx - (dy / len) * bend, my + (dx / len) * bend, b.x, b.y);
          ctx.stroke();
        } else if (isFailedBar && collapseDt > 0.35 && this.collapseAnim.failureMode === 'RUPTURE') {
          const gap = Math.min(26, (collapseDt - 0.35) * 60);
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineW;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mx - ux * gap, my - uy * gap);
          ctx.moveTo(mx + ux * gap, my + uy * gap);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        } else if (isSlackCable && !this.collapseAnim) {
          // Slack cable visibly sags downward (0 kN!) — now supports full hover & aim highlight!
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 + 16 + Math.sin(this.time * 4) * 2;
          if (isAimed) {
            ctx.strokeStyle = 'rgba(249, 115, 22, 0.38)';
            ctx.lineWidth = 14 + Math.sin(this.time * 9) * 2;
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.quadraticCurveTo(mx, my, b.x, b.y);
            ctx.stroke();
          }
          ctx.strokeStyle = isAimed
            ? '#ea580c'
            : (isHovered ? '#0284c7' : ((this.xray || this.heatmap) ? '#059669' : '#94a3b8'));
          ctx.lineWidth = isAimed ? 6 : (isHovered ? 5.5 : 4);
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(mx, my, b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          if (this.heatmap && (this.highlightIds.has(m.id) || isHovered)) {
            // Violet pulse = force jumped since last step; dark halo = hovered
            ctx.strokeStyle = isHovered ? 'rgba(15, 23, 42, 0.28)' : 'rgba(139, 92, 246, 0.45)';
            ctx.lineWidth = lineW + 12 + (isHovered ? 0 : Math.sin(this.time * 7) * 3);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
          if (isAimed || (this.heatmap && info && info.ratio >= 0.85)) {
            ctx.strokeStyle = isAimed ? 'rgba(249, 115, 22, 0.35)' : 'rgba(220, 38, 38, 0.28)';
            ctx.lineWidth = lineW + 9 + Math.sin(this.time * 9) * 2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }

          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineW;
          if (dashed) ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = inner;
          ctx.lineWidth = Math.max(2, lineW - (mat.id === 'ibeam' ? 5.5 : 4));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Extra subtle bamboo rings
          if (mat.id === 'bamboo' && !this.xray && !this.heatmap) {
            ctx.strokeStyle = '#713f12';
            ctx.lineWidth = 1.6;
            for (const f of [0.33, 0.66]) {
              const rx = a.x + (b.x - a.x) * f;
              const ry = a.y + (b.y - a.y) * f;
              const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
              const nx = -(b.y - a.y) / len * 3.5;
              const ny = (b.x - a.x) / len * 3.5;
              ctx.beginPath();
              ctx.moveTo(rx - nx, ry - ny);
              ctx.lineTo(rx + nx, ry + ny);
              ctx.stroke();
            }
          }
        }

        if ((this.xray && info) || (this.heatmap && info) || isAimed) {
          // Queue the label; drawLabels() places them later without overlap
          const isHi = this.highlightIds.has(m.id);
          const pct = info ? Math.round((info.ratio || 0) * 100) : 0;
          const fAbs = info ? Math.round(Math.abs(info.force)) : 0;
          const sign = info && info.force > 0 ? '+' : (info && info.force < 0 ? '-' : '');
          let label = m.id;
          let bg = '#0f172a';
          let priority = 0;
          let skip = false;
          if (this.heatmap && info) {
            if (isAimed) {
              label = `💥 ${m.id} ${sign}${fAbs}kN`;
              bg = '#b91c1c';
              priority = 1000;
            } else {
              bg = (info.isZeroForce || info.slack) ? '#059669' : ratioColor(info.ratio);
              label = info.slack ? `${m.id} 鬆弛` : (info.isZeroForce ? '0' : `${sign}${fAbs} · ${pct}%`);
              priority = (info.isZeroForce || info.slack) ? 1 : 100 + pct + (isHi ? 300 : 0);
              if (this.labelMode === 'smart' && !isHi && (info.isZeroForce || info.slack || info.ratio < 0.35)) skip = true;
            }
          } else if (this.xray && info) {
            label = info.slack ? '鬆弛 0' : (info.isZeroForce ? '0' : `${sign}${fAbs}`);
            bg = (info.isZeroForce || info.slack) ? '#059669' : (info.type === 'tension' ? '#2563eb' : '#dc2626');
            priority = isAimed ? 1000 : ((info.isZeroForce || info.slack) ? 40 : 100 + pct);
          } else if (isAimed) {
            label = `${m.id}·${mat.short}`;
            bg = '#ea580c';
            priority = 1000;
          }
          if (this.labelMode === 'none' && !isAimed) skip = true;
          if (!skip) {
            this._labelQueue.push({ text: label, bg, ax: a.x, ay: a.y, bx: b.x, by: b.y, priority, forced: isAimed });
          }
        }

        ctx.restore();
      }

      // 3. Rivet Nodes
      for (const n of this.level.nodes) {
        const p = this.getAnimatedNodePos(n, now);
        const isSel = this.selectedNodeId === n.id;
        this._obstacles.push({ x: p.x - 11, y: p.y - 11, w: 22, h: 22 });
        ctx.save();
        if (isSel) {
          ctx.fillStyle = 'rgba(234, 88, 12, 0.25)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = isSel ? '#fed7aa' : (n.support ? '#fef08a' : '#ffffff');
        ctx.strokeStyle = isSel ? '#ea580c' : '#0f172a';
        ctx.lineWidth = isSel ? 3 : 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.id, p.x, p.y + 0.5);
        ctx.restore();
      }
    }

    /**
     * Place queued member labels without overlapping each other, nodes or load labels.
     * Tries the bar midpoint first, then nudges along / perpendicular to the bar and
     * draws a thin leader line back to the bar when a label had to move.
     */
    drawLabels(ctx) {
      if (!this._labelQueue.length) return;
      const queue = this._labelQueue.slice().sort((p, q) => q.priority - p.priority);
      const placed = [];
      const obstacles = this._obstacles;
      const H = 19;
      ctx.save();
      ctx.font = '800 10.5px "Segoe UI", "Noto Sans TC", sans-serif';
      ctx.setLineDash([]);

      for (const L of queue) {
        const tw = Math.ceil(ctx.measureText(L.text).width) + 12;
        const dx = L.bx - L.ax;
        const dy = L.by - L.ay;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        const nx = -uy, ny = ux;
        const mx = (L.ax + L.bx) / 2;
        const my = (L.ay + L.by) / 2;
        const along = Math.min(0.3 * len, 60);
        const tries = [
          [0, 0], [0, 15], [0, -15], [along, 0], [-along, 0],
          [along, 15], [-along, -15], [along, -15], [-along, 15],
          [0, 28], [0, -28], [along * 0.6, 28], [-along * 0.6, -28], [0, 42], [0, -42]
        ];

        let best = null;
        let bestScore = Infinity;
        let bestClear = false;
        for (const [ta, tn] of tries) {
          const cx = mx + ux * ta + nx * tn;
          const cy = my + uy * ta + ny * tn;
          const box = {
            x: clamp(cx - tw / 2, 4, this.width - tw - 4),
            y: clamp(cy - H / 2, 4, this.height - H - 4),
            w: tw,
            h: H
          };
          const hitLabels = overlapArea(box, placed);
          const hitObs = overlapArea(box, obstacles);
          if (hitLabels === 0 && hitObs === 0) {
            best = box;
            bestClear = true;
            break;
          }
          const score = hitLabels * 3 + hitObs + Math.abs(tn) * 2 + Math.abs(ta);
          if (score < bestScore) {
            bestScore = score;
            best = box;
          }
        }

        // In smart mode, drop low-priority labels that can't find free space
        if (!bestClear && this.labelMode === 'smart' && !L.forced) continue;
        placed.push(best);

        const bcx = best.x + best.w / 2;
        const bcy = best.y + best.h / 2;
        if (Math.hypot(bcx - mx, bcy - my) > 9) {
          ctx.globalAlpha = 0.75;
          ctx.strokeStyle = L.bg;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(bcx, bcy);
          ctx.stroke();
          ctx.fillStyle = L.bg;
          ctx.beginPath();
          ctx.arc(mx, my, 2.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = L.bg;
        roundRect(ctx, best.x, best.y, best.w, best.h, H / 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(L.text, bcx, bcy + 0.5);
      }
      ctx.restore();
    }

    drawPullEffect(ctx, now) {
      if (!this.pullEffect) return;
      const dt = (now - this.pullEffect.startMs) / 1000;
      if (dt > 0.5) { this.pullEffect = null; return; }
      const alpha = 1 - dt / 0.5;
      const lift = dt * 34;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = this.pullEffect.category === 'ZERO_FORCE' ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.pullEffect.p1.x, this.pullEffect.p1.y - lift);
      ctx.lineTo(this.pullEffect.p2.x, this.pullEffect.p2.y - lift);
      ctx.stroke();
      ctx.restore();
    }

    drawLoads(ctx, now) {
      const theme = this.level.theme;
      const effNodes = this.getEffectiveNodes();
      let minY = Infinity, maxY = -Infinity;
      for (const nd of effNodes) {
        if (nd.y < minY) minY = nd.y;
        if (nd.y > maxY) maxY = nd.y;
      }
      const midY = (minY + maxY) / 2;

      for (const n of effNodes) {
        const p = this.getAnimatedNodePos(n, now);
        if (n.fy && n.fy < 0) {
          const val = Math.abs(n.fy);
          if (theme === 'crane') {
            ctx.save();
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + 10);
            ctx.lineTo(p.x, p.y + 26);
            ctx.stroke();
            const boxY = Math.min(this.height - 30, p.y + 26);
            ctx.fillStyle = '#ea580c';
            ctx.strokeStyle = '#9a3412';
            ctx.lineWidth = 2;
            roundRect(ctx, p.x - 25, boxY, 50, 24, 6);
            if (activeObstacles) activeObstacles.push({ x: p.x - 25, y: boxY, w: 50, h: 24 });
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 10.5px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${val} kN`, p.x, boxY + 12);
            ctx.restore();
          } else if (n.y <= midY) {
            drawForceArrow(ctx, p.x, p.y + 12, p.x, p.y + 42, `${val} kN`, '#dc2626', 'bottom', this.width, this.height);
          } else {
            drawForceArrow(ctx, p.x, p.y - 44, p.x, p.y - 13, `${val} kN`, '#dc2626', 'top', this.width, this.height);
          }
        }
        if (n.fx && n.fx > 0) {
          drawForceArrow(ctx, p.x - 46, p.y, p.x - 14, p.y, `風 ${n.fx}kN`, '#0284c7', 'left', this.width, this.height);
        }
        if (n.fx && n.fx < 0) {
          drawForceArrow(ctx, p.x + 46, p.y, p.x + 14, p.y, `風 ${Math.abs(n.fx)}kN`, '#0284c7', 'top', this.width, this.height);
        }
      }
    }

    drawDisasterVFX(ctx, now) {
      if (!this.disasterAnim) return;
      const dt = (now - this.disasterAnim.startMs) / 1000;
      if (dt > 2.4) { this.disasterAnim = null; return; }

      const alpha = dt < 1.8 ? 1 : (2.4 - dt) / 0.6;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (this.disasterAnim.type === 'GUST') {
        // Sweeping wind streaks across entire canvas!
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.72)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const prog = ((dt * 1.9 + i * 0.17) % 1.2);
          const x = prog * (this.width + 120) - 80;
          const y = 30 + (i * (this.height - 60)) / 8;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 35, y - 8, x + 70, y);
          ctx.stroke();
        }
      } else if (this.disasterAnim.type === 'TRUCK_MOVE' && this.disasterAnim.fromNodeId && this.disasterAnim.toNodeId) {
        const p1 = this.worldToScreen(this.getNode(this.disasterAnim.fromNodeId));
        const p2 = this.worldToScreen(this.getNode(this.disasterAnim.toNodeId));
        const t = Math.min(1, dt / 0.9);
        const cx = p1.x + (p2.x - p1.x) * t;
        const cy = p1.y + (p2.y - p1.y) * t;
        ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
        ctx.beginPath();
        ctx.arc(cx, cy, 24 + Math.sin(dt * 16) * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🚚', cx, cy - 18);
      } else if (this.disasterAnim.type === 'OVERLOAD' && this.disasterAnim.targetNodeId) {
        const p = this.worldToScreen(this.getNode(this.disasterAnim.targetNodeId));
        const r = 16 + (dt % 0.7) * 70;
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.8)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Dramatic floating event banner at top of canvas!
      const title = this.disasterAnim.banner || '⚠️ 突發災害事件！';
      ctx.font = '900 14px "Segoe UI", "Noto Sans TC", sans-serif';
      const tw = Math.min(this.width - 24, ctx.measureText(title).width + 30);
      const bx = (this.width - tw) / 2;
      const by = 12 + (dt < 0.25 ? (1 - dt / 0.25) * -28 : 0);
      ctx.fillStyle = this.disasterAnim.type === 'GUST' ? '#0284c7' : (this.disasterAnim.type === 'TRUCK_MOVE' ? '#ea580c' : '#dc2626');
      roundRect(ctx, bx, by, tw, 32, 16);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, this.width / 2, by + 16.5);

      ctx.restore();
    }

    drawParticles(ctx) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.14;
        pt.life -= 0.025;
        if (pt.life <= 0) { this.particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawOverlayHud(ctx, now) {
      if (this.xray && !this.heatmap) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        roundRect(ctx, 10, 10, 210, 26, 13);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px "Segoe UI", "Noto Sans TC", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔍 🟢零力(0)  🔵拉(+)  🔴壓(-)', 20, 23);
        ctx.restore();
      }

      if (this.collapseAnim) {
        const dt = (now - this.collapseAnim.startMs) / 1000;
        if (dt > 0.35) {
          ctx.save();
          ctx.fillStyle = 'rgba(220, 38, 38, 0.92)';
          const msg = this.collapseAnim.failureMode === 'BUCKLING'
            ? '💥 受壓桿歐拉挫屈！'
            : (this.collapseAnim.failureMode === 'RUPTURE' ? '💥 拉力超載斷裂！' : '💥 幾何失穩倒塌！');
          ctx.font = '800 16px "Segoe UI", "Noto Sans TC", sans-serif';
          const tw = ctx.measureText(msg).width + 26;
          roundRect(ctx, (this.width - tw) / 2, 14, tw, 34, 17);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(msg, this.width / 2, 31);
          ctx.restore();
        }
      }
    }
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function overlapArea(box, list) {
    let total = 0;
    for (const o of list) {
      const ix = Math.min(box.x + box.w + 2, o.x + o.w) - Math.max(box.x - 2, o.x);
      const iy = Math.min(box.y + box.h + 2, o.y + o.h) - Math.max(box.y - 2, o.y);
      if (ix > 0 && iy > 0) total += ix * iy;
    }
    return total;
  }

  function ratioColor(r) {
    if (r >= 0.9) return '#dc2626';
    if (r >= 0.7) return '#ea580c';
    if (r >= 0.4) return '#d97706';
    return '#0284c7';
  }

  function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (!len2) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function pointToQuadBezierDist(px, py, x0, y0, cx, cy, x1, y1) {
    const steps = 10;
    let minD = Infinity;
    let prevX = x0, prevY = y0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const nx = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const ny = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const d = pointToSegmentDist(px, py, prevX, prevY, nx, ny);
      if (d < minD) minD = d;
      prevX = nx;
      prevY = ny;
    }
    return minD;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawForceArrow(ctx, x1, y1, x2, y2, label, color, labelPos, maxW, maxH) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8.5 * Math.cos(ang - 0.45), y2 - 8.5 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 8.5 * Math.cos(ang + 0.45), y2 - 8.5 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();

    ctx.font = '800 10.5px "Segoe UI", "Noto Sans TC", sans-serif';
    const tw = ctx.measureText(label).width + 10;
    let lx = x1, ly = y1 - 12;
    if (labelPos === 'bottom') { lx = x2; ly = y2 + 12; }
    else if (labelPos === 'left') { lx = x1 - 2; ly = y1 - 13; }
    lx = clamp(lx, tw / 2 + 6, maxW - tw / 2 - 6);
    ly = clamp(ly, 13, maxH - 13);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    roundRect(ctx, lx - tw / 2, ly - 9, tw, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx, ly + 0.5);
    ctx.restore();
    if (activeObstacles) activeObstacles.push({ x: lx - tw / 2, y: ly - 9, w: tw, h: 18 });
  }

  return { Renderer };
})();

// Clear Dark Desktop - Foreground Window Overlay
// Renders snow mantle, frosted glaze, and 3D icicles directly ON TOP of open application windows (Steam, Discord, Task Manager, etc.)

(function () {
  const canvas = document.getElementById('overlayCanvas');
  const ctx = canvas.getContext('2d');

  let width = window.innerWidth;
  let height = window.innerHeight;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const COL_WIDTH = 4;
  let isWinterMode = true;
  let isFpsFree = false;
  let isIciclesEnabled = true;

  // Atmospheric Weather Systems for overlay
  let currentWeatherMode = 'snow';
  const overlayRainDrops = [];
  const windowRainDrips = [];
  const overlayMistWisps = [];
  const overlaySunGlints = [];
  let overlayActiveMeteor = null;
  let lastOverlayMeteorTime = 0;

  function initOverlayWeather() {
    if (overlayRainDrops.length === 0) {
      for (let i = 0; i < 260; i++) {
        overlayRainDrops.push({
          x: Math.random() * (width + 250) - 100,
          y: Math.random() * height,
          len: 16 + Math.random() * 24,
          speed: 22 + Math.random() * 10,
          speedX: 2.8 + Math.random() * 1.5,
          alpha: 0.55 + Math.random() * 0.40,
          thickness: 1.4 + Math.random() * 1.2
        });
      }
    }

    if (overlayMistWisps.length === 0) {
      for (let i = 0; i < 6; i++) {
        overlayMistWisps.push({
          x: Math.random() * width,
          y: 60 + Math.random() * (height - 180),
          rx: 180 + Math.random() * 120,
          ry: 80 + Math.random() * 40,
          speedX: 0.3 + Math.random() * 0.25,
          alpha: 0.04 + Math.random() * 0.04,
          pulse: Math.random() * Math.PI * 2
        });
      }
    }

    if (overlaySunGlints.length === 0) {
      for (let i = 0; i < 35; i++) {
        overlaySunGlints.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
          speedX: (Math.random() - 0.5) * 0.4,
          speedY: -0.3 - Math.random() * 0.5,
          isStar: Math.random() < 0.3
        });
      }
    }
  }

  function renderOverlayRain(ctx) {
    initOverlayWeather();

    // 1. Falling raindrops (will be clipped out of window interiors so rain never covers app content)
    for (let p of overlayRainDrops) {
      p.x += p.speedX;
      p.y += p.speed;

      if (p.y > height) {
        p.y = -25;
        p.x = Math.random() * (width + 250) - 100;
      }
      if (p.x > width + 120) p.x = -50;

      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      const endX = p.x + p.speedX * 1.8;
      const endY = p.y + p.len;
      ctx.lineTo(endX, endY);

      const rGrad = ctx.createLinearGradient(p.x, p.y, endX, endY);
      rGrad.addColorStop(0, `rgba(160, 225, 255, ${(p.alpha * 0.12).toFixed(2)})`);
      rGrad.addColorStop(0.7, `rgba(215, 245, 255, ${(p.alpha * 0.55).toFixed(2)})`);
      rGrad.addColorStop(1, `rgba(255, 255, 255, ${(p.alpha * 0.78).toFixed(2)})`);

      ctx.strokeStyle = rGrad;
      ctx.lineWidth = p.thickness;
      ctx.stroke();
    }

    // 2. Water drips running down outer left/right edges of non-maximized application windows
    if (Math.random() < 0.55 && windowRainDrips.length < 75 && externalWindowLedges.length > 0) {
      const randLedge = externalWindowLedges[Math.floor(Math.random() * externalWindowLedges.length)];
      if (!randLedge.isMax && randLedge.w > 80 && randLedge.h > 80) {
        const isLeft = Math.random() < 0.5;
        windowRainDrips.push({
          x: isLeft ? (randLedge.x - 2) : (randLedge.x + randLedge.w + 2),
          y: randLedge.y + 4,
          vy: 1.4 + Math.random() * 2.2,
          radius: 1.1 + Math.random() * 1.0,
          trailLen: 16 + Math.random() * 24,
          alpha: 0.75 + Math.random() * 0.20,
          bottomY: randLedge.y + randLedge.h - 6
        });
      }
    }

    for (let i = windowRainDrips.length - 1; i >= 0; i--) {
      const d = windowRainDrips[i];
      d.y += d.vy;
      d.vy += 0.025;

      if (d.y >= d.bottomY || d.alpha <= 0) {
        windowRainDrips.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(d.x, Math.max(d.y - d.trailLen, 0));
      ctx.lineTo(d.x, d.y);
      ctx.strokeStyle = `rgba(195, 238, 255, ${(d.alpha * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 252, 255, ${d.alpha.toFixed(2)})`;
      ctx.fill();
    }

    // 3. Punch out all blocking window interiors so rain never falls in front of / over any app window
    for (let j = 0; j < externalWindowLedges.length; j++) {
      const win = externalWindowLedges[j];
      if (!isBlockingWindow(win)) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      if (win.isMax) {
        ctx.rect(0, 0, width, height);
      } else if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(win.x, win.y, win.w, win.h, 10);
      } else {
        ctx.rect(win.x, win.y, win.w, win.h);
      }
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.restore();
    }

    // 4. Wet glossy sheen on top edge of non-maximized application windows
    for (let i = externalWindowLedges.length - 1; i >= 0; i--) {
      const ledge = externalWindowLedges[i];
      if (ledge.isMax) continue;

      const edgeGrad = ctx.createLinearGradient(ledge.x, ledge.y, ledge.x, ledge.y + 6);
      edgeGrad.addColorStop(0, 'rgba(200, 245, 255, 0.70)');
      edgeGrad.addColorStop(0.4, 'rgba(120, 215, 255, 0.30)');
      edgeGrad.addColorStop(1, 'rgba(120, 215, 255, 0)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(ledge.x, ledge.y, ledge.w, 6);

      for (let j = 0; j < i; j++) {
        const front = externalWindowLedges[j];
        if (!isBlockingWindow(front)) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        if (front.isMax) {
          ctx.rect(0, 0, width, height);
        } else if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(front.x, front.y, front.w, front.h, 10);
        } else {
          ctx.rect(front.x, front.y, front.w, front.h);
        }
        ctx.fillStyle = '#000000';
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function punchOutBlockingWindows(ctx) {
    for (let j = 0; j < externalWindowLedges.length; j++) {
      const win = externalWindowLedges[j];
      if (!isBlockingWindow(win)) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      if (win.isMax) {
        ctx.rect(0, 0, width, height);
      } else if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(win.x, win.y, win.w, win.h, 10);
      } else {
        ctx.rect(win.x, win.y, win.w, win.h);
      }
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.restore();
    }
  }

  function renderOverlayOvercast(ctx) {
    initOverlayWeather();
    for (let m of overlayMistWisps) {
      m.x += m.speedX;
      m.pulse += 0.01;
      if (m.x - m.rx > width) m.x = -m.rx;

      const alpha = m.alpha * (0.8 + 0.2 * Math.sin(m.pulse));
      const grad = ctx.createRadialGradient(m.x, m.y, m.rx * 0.15, m.x, m.y, m.rx);
      grad.addColorStop(0, `rgba(190, 215, 238, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(175, 205, 230, ${(alpha * 0.6).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(160, 195, 225, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.rx, 0, Math.PI * 2);
      ctx.fill();
    }
    punchOutBlockingWindows(ctx);
  }

  function renderOverlayPartlyCloudy(ctx) {
    initOverlayWeather();
    const now = performance.now();
    const rayPulse = 0.5 + 0.5 * Math.sin(now * 0.0008);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 3; i++) {
      const angle = 0.6 + i * 0.25;
      const rayLength = height * 0.8;
      const targetX = width * 0.3 + Math.cos(angle) * rayLength;
      const targetY = Math.sin(angle) * rayLength;

      const rayGrad = ctx.createLinearGradient(width * 0.3, 0, targetX, targetY);
      const alpha = (0.035 + 0.025 * rayPulse) * (1 - i * 0.2);
      rayGrad.addColorStop(0, `rgba(255, 245, 215, ${alpha.toFixed(3)})`);
      rayGrad.addColorStop(1, 'rgba(255, 230, 180, 0)');

      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(width * 0.3, 0);
      ctx.lineTo(targetX - 80, targetY);
      ctx.lineTo(targetX + 80, targetY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    punchOutBlockingWindows(ctx);
  }

  function renderOverlayClearDay(ctx) {
    initOverlayWeather();
    for (let g of overlaySunGlints) {
      g.phase += 0.025;
      g.x += g.speedX;
      g.y += g.speedY;
      if (g.y < -10) g.y = height + 10;
      if (g.x < 0) g.x = width;
      if (g.x > width) g.x = 0;

      const alpha = 0.25 + 0.35 * Math.sin(g.phase);
      if (alpha <= 0) continue;

      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 240, 185, ${alpha.toFixed(2)})`;
      ctx.fill();

      if (g.isStar && alpha > 0.38) {
        const len = g.r * 2.5;
        ctx.beginPath();
        ctx.moveTo(g.x - len, g.y);
        ctx.lineTo(g.x + len, g.y);
        ctx.moveTo(g.x, g.y - len);
        ctx.lineTo(g.x, g.y + len);
        ctx.strokeStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
    }
    punchOutBlockingWindows(ctx);
  }

  function renderOverlayClearNight(ctx) {
    const now = performance.now();
    if (!overlayActiveMeteor && now - lastOverlayMeteorTime > 5000 + Math.random() * 5000) {
      lastOverlayMeteorTime = now;
      overlayActiveMeteor = {
        x: Math.random() * (width * 0.65),
        y: 20 + Math.random() * (height * 0.3),
        vx: 14 + Math.random() * 6,
        vy: 6 + Math.random() * 4,
        len: 120 + Math.random() * 60,
        alpha: 1.0,
        decay: 0.02
      };
    }

    if (overlayActiveMeteor) {
      overlayActiveMeteor.x += overlayActiveMeteor.vx;
      overlayActiveMeteor.y += overlayActiveMeteor.vy;
      overlayActiveMeteor.alpha -= overlayActiveMeteor.decay;

      if (overlayActiveMeteor.alpha <= 0 || overlayActiveMeteor.x > width + 100) {
        overlayActiveMeteor = null;
      } else {
        const tailX = overlayActiveMeteor.x - (overlayActiveMeteor.vx / Math.hypot(overlayActiveMeteor.vx, overlayActiveMeteor.vy)) * overlayActiveMeteor.len;
        const tailY = overlayActiveMeteor.y - (overlayActiveMeteor.vy / Math.hypot(overlayActiveMeteor.vx, overlayActiveMeteor.vy)) * overlayActiveMeteor.len;

        const grad = ctx.createLinearGradient(tailX, tailY, overlayActiveMeteor.x, overlayActiveMeteor.y);
        grad.addColorStop(0, 'rgba(160, 220, 255, 0)');
        grad.addColorStop(0.7, `rgba(180, 235, 255, ${(overlayActiveMeteor.alpha * 0.8).toFixed(2)})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${overlayActiveMeteor.alpha.toFixed(2)})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(overlayActiveMeteor.x, overlayActiveMeteor.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(overlayActiveMeteor.x, overlayActiveMeteor.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${overlayActiveMeteor.alpha.toFixed(2)})`;
        ctx.fill();
      }
    }
    punchOutBlockingWindows(ctx);
  }

  function renderOverlayOvercastNight(ctx) {
    initOverlayWeather();
    for (let m of overlayMistWisps) {
      m.x += m.speedX * 0.65;
      m.pulse += 0.008;
      if (m.x - m.rx > width) m.x = -m.rx;

      const alpha = m.alpha * 0.55 * (0.8 + 0.2 * Math.sin(m.pulse));
      const grad = ctx.createRadialGradient(m.x, m.y, m.rx * 0.15, m.x, m.y, m.rx);
      grad.addColorStop(0, `rgba(75, 95, 130, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(60, 80, 115, ${(alpha * 0.55).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(45, 65, 95, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.rx, 0, Math.PI * 2);
      ctx.fill();
    }
    punchOutBlockingWindows(ctx);
  }
  let thermalScore = 50;
  let isHot = false;
  let externalWindowLedges = [];
  const ledgeSnowStore = new Map();
  const ledgeStateTracker = new Map();
  const icicleWaterDrips = [];
  const fallingSnowClusters = [];
  const fallingIcicleShards = [];
  const steamWisps = [];
  const externalWindowSplats = [];
  const overlaySnowParticles = [];
  const windowSnowSplashes = [];
  const OVERLAY_FLAKE_COUNT = 320;

  function initOverlaySnowParticles() {
    overlaySnowParticles.length = 0;
    for (let i = 0; i < OVERLAY_FLAKE_COUNT; i++) {
      const isForeground = Math.random() < 0.28; // 72% land on open application windows, 28% fall in front for depth
      overlaySnowParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isForeground ? (1.5 + Math.random() * 2.7) : (1.1 + Math.random() * 1.9),
        speedY: isForeground ? (1.3 + Math.random() * 2.2) : (1.0 + Math.random() * 1.6),
        speedX: 0.6 + Math.random() * 1.5,
        opacity: isForeground ? (0.78 + Math.random() * 0.22) : (0.55 + Math.random() * 0.35),
        swing: Math.random() * Math.PI * 2,
        swingSpeed: 0.014 + Math.random() * 0.024,
        isForeground: isForeground,
        glow: isForeground && Math.random() < 0.40
      });
    }
  }
  initOverlaySnowParticles();

  function getMaxLedgeSnow(c, cols) {
    const rel = c / Math.max(1, cols - 1);
    const dome = Math.sin(rel * Math.PI);
    const drift1 = Math.sin(rel * Math.PI * 2.1 + 0.4) * 2.4;
    const drift2 = Math.cos(rel * Math.PI * 4.2) * 1.2;
    return Math.max(4.5, 16.0 * dome + drift1 * dome + drift2 * dome + 3.5);
  }

  function updateWindowLedges(ledges) {
    if (!Array.isArray(ledges)) return;
    externalWindowLedges = ledges.map((l, lIdx) => {
      const isMax = !!l.isMax;
      const isFg = !!l.isFg;
      const cols = Math.ceil(l.w / COL_WIDTH);
      const key = l.id || (l.title ? `win_${l.title}` : `win_${lIdx}`);

      let snow = ledgeSnowStore.get(key);
      if (!snow || snow.length !== cols) {
        const oldSnow = snow;
        snow = new Float32Array(cols);
        if (oldSnow) {
          for (let i = 0; i < Math.min(oldSnow.length, cols); i++) {
            snow[i] = oldSnow[i];
          }
        } else {
          // Immediate authentic organic snow mantle for newly opened windows
          for (let i = 0; i < cols; i++) {
            const rel = i / Math.max(1, cols - 1);
            const dome = Math.sin(rel * Math.PI);
            const drift1 = Math.sin(rel * Math.PI * 2.1 + 0.4) * 2.2;
            const drift2 = Math.cos(rel * Math.PI * 4.2) * 1.1;
            snow[i] = Math.max(0.2, (8.5 * dome + drift1 * dome + drift2 * dome + 1.8 * dome));
          }
        }
        ledgeSnowStore.set(key, snow);
      }

      // Check window movement, shake velocity, and shedding physics
      const prev = ledgeStateTracker.get(key);
      let vx = 0;
      let vy = 0;
      const now = performance.now();
      let lastStill = (prev && prev.lastStill) || now;

      if (prev) {
        const dx = l.x - prev.x;
        const dy = l.y - prev.y;
        const dist = Math.hypot(dx, dy);
        vx = dx;
        vy = dy;

        // Detect rapid direction flip (shake gesture!)
        const isDirectionFlip = (prev.vx && (dx * prev.vx < -10)) || (prev.vy && (dy * prev.vy < -10));
        const isFastDrag = dist > 18;

        if (isFastDrag || isDirectionFlip) {
          lastStill = now;
          const shakeFactor = Math.min(1.0, (dist / 32) * 0.38 + (isDirectionFlip ? 0.38 : 0));
          const shakeLoss = Math.min(0.68, shakeFactor * 0.58);

          for (let c = 0; c < cols; c++) {
            if (snow[c] > 0.8) {
              const loss = snow[c] * shakeLoss;
              snow[c] = Math.max(0.4, snow[c] - loss);

              if (fallingSnowClusters.length < 180 && Math.random() < 0.45) {
                fallingSnowClusters.push({
                  x: prev.x + c * COL_WIDTH + (Math.random() - 0.5) * COL_WIDTH * 2,
                  y: prev.y + Math.random() * 8,
                  vx: -dx * 0.16 + (Math.random() - 0.5) * 4.2,
                  vy: Math.random() * 2.8 + 1.4,
                  rotation: Math.random() * Math.PI * 2,
                  vRot: (Math.random() - 0.5) * 0.20,
                  mass: loss,
                  radius: Math.min(6.5, 2.0 + Math.sqrt(loss) * 2.0),
                  opacity: 0.95
                });
              }
            }
          }

          // Shaken off icicle shards when shaken vigorously!
          if (shakeLoss > 0.22 && isIciclesEnabled && fallingIcicleShards.length < 30) {
            const shardCount = Math.min(4, Math.floor(shakeLoss * 6) + (isDirectionFlip ? 2 : 1));
            for (let s = 0; s < shardCount; s++) {
              const sc = Math.floor(Math.random() * cols);
              fallingIcicleShards.push({
                x: prev.x + sc * COL_WIDTH,
                y: prev.y + 10 + Math.random() * 8,
                vx: -dx * 0.14 + (Math.random() - 0.5) * 3.8,
                vy: Math.random() * 2.6 + 2.2,
                rotation: (Math.random() - 0.5) * 0.6,
                vRot: (Math.random() - 0.5) * 0.22,
                len: 10 + Math.random() * 16,
                width: 3.2 + Math.random() * 2.4,
                opacity: 0.95
              });
            }
          }
        } else if (dist < 3) {
          // Window is stationary - smooth natural regrowth after 1.2s still
          if (now - lastStill > 1200) {
            for (let c = 0; c < cols; c++) {
              const maxS = getMaxLedgeSnow(c, cols);
              if (snow[c] < maxS) {
                snow[c] = Math.min(maxS, snow[c] + 0.045);
              }
            }
          }
        } else {
          lastStill = now;
        }
      }

      ledgeStateTracker.set(key, { x: l.x, y: l.y, w: l.w, h: l.h, cols, vx, vy, lastStill });

      return {
        x: l.x,
        y: l.y,
        w: l.w,
        h: l.h,
        isMax,
        isFg,
        title: l.title,
        cols,
        snow,
        vx,
        vy
      };
    });
    window.externalWindowLedges = externalWindowLedges;
  }
  window.updateWindowLedges = updateWindowLedges;

  // Draw natural 3D snow and hanging icicles directly on the window frame
  function drawSmoothWindowLedge(ctx, ledge, ledgeIndex = 0) {
    const snow = ledge.snow;
    const cols = ledge.cols;
    const startX = ledge.x;
    const basePathY = ledge.y;
    const width = ledge.w;
    if (!snow || cols < 2) return;

    let maxH = 0;
    for (let c = 0; c < cols; c++) {
      if (snow[c] > maxH) maxH = snow[c];
    }
    if (maxH < 0.4) return;

    const STEP = 2;
    const marginPx = Math.min(18, Math.max(8, width * 0.06));
    const cornerRadiusPx = 12; // Windows 11 rounded window frame

    const topYArr = new Float32Array(cols);
    const droopYArr = new Float32Array(cols);

    for (let c = 0; c < cols; c++) {
      const px = c * COL_WIDTH;

      // Smoothstep edge feathering envelope (Cubic Hermite: 3u^2 - 2u^3)
      const uLeft = Math.min(1.0, Math.max(0.0, px / marginPx));
      const taperLeft = uLeft * uLeft * (3 - 2 * uLeft);

      const uRight = Math.min(1.0, Math.max(0.0, (width - px) / marginPx));
      const taperRight = uRight * uRight * (3 - 2 * uRight);

      const taper = taperLeft * taperRight;

      // Soft corner curvature conformity (gentle rounded corner of window frame)
      let cornerCurve = 0;
      if (px < cornerRadiusPx) {
        const dX = (cornerRadiusPx - px) / cornerRadiusPx;
        cornerCurve = (dX * dX) * 3.5;
      } else if (px > width - cornerRadiusPx) {
        const dX = (px - (width - cornerRadiusPx)) / cornerRadiusPx;
        cornerCurve = (dX * dX) * 3.5;
      }

      const s = snow[c] * taper;

      // Organic gentle pillowy sag on underside
      const sagWave = (Math.sin(px * 0.016 + startX * 0.05) * 1.5 + Math.cos(px * 0.034) * 0.8) * taper;
      const sag = Math.max(0.0, (1.6 + Math.min(3.2, s * 0.25) + sagWave) * taper);

      topYArr[c] = basePathY + cornerCurve - s;
      droopYArr[c] = basePathY + cornerCurve + sag;
    }

    ctx.save();

    const x0 = startX;
    const y0 = topYArr[0]; // Exactly equal to droopYArr[0] at c = 0 (taper = 0)
    const lastX = startX + (cols - 1) * COL_WIDTH;
    const lastY = topYArr[cols - 1]; // Exactly equal to droopYArr[cols - 1] at c = cols - 1

    // 1. Frosted Glaze Bleed into Window Titlebar Surface (feathering 10-18px down, tapered at corners)
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let c = 0; c < cols - 1; c += STEP) {
      const nextC = Math.min(cols - 1, c + STEP);
      const x1 = startX + c * COL_WIDTH;
      const y1 = droopYArr[c];
      const x2 = startX + nextC * COL_WIDTH;
      const y2 = droopYArr[nextC];
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
    }
    ctx.lineTo(lastX, lastY);

    for (let c = cols - 1; c > 0; c -= STEP) {
      const prevC = Math.max(0, c - STEP);
      const px = c * COL_WIDTH;
      const uL = Math.min(1.0, px / marginPx);
      const uR = Math.min(1.0, (width - px) / marginPx);
      const frostTaper = uL * uR;
      const frostSag = (5.0 + Math.min(10.0, snow[c] * 0.45) + Math.sin(px * 0.04) * 1.8) * frostTaper;

      const x1 = startX + c * COL_WIDTH;
      const y1 = droopYArr[c] + frostSag;
      const x2 = startX + prevC * COL_WIDTH;
      const prevPx = prevC * COL_WIDTH;
      const prevFrostTaper = Math.min(1.0, prevPx / marginPx) * Math.min(1.0, (width - prevPx) / marginPx);
      const prevFrostSag = (5.0 + Math.min(10.0, snow[prevC] * 0.45) + Math.sin(prevPx * 0.04) * 1.8) * prevFrostTaper;
      const y2 = droopYArr[prevC] + prevFrostSag;
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
    }
    ctx.closePath();

    const frostGrad = ctx.createLinearGradient(0, basePathY, 0, basePathY + 22);
    frostGrad.addColorStop(0, 'rgba(230, 246, 255, 0.40)');
    frostGrad.addColorStop(0.35, 'rgba(195, 235, 255, 0.20)');
    frostGrad.addColorStop(0.70, 'rgba(160, 225, 255, 0.06)');
    frostGrad.addColorStop(1.0, 'rgba(130, 210, 255, 0.0)');
    ctx.fillStyle = frostGrad;
    ctx.fill();

    // Subtle frosted condensation dots on titlebar below snow
    if (!isFpsFree) {
      ctx.fillStyle = 'rgba(220, 245, 255, 0.38)';
      for (let c = 5; c < cols - 5; c += 7) {
        if (snow[c] > 2.5) {
          const dotX = startX + c * COL_WIDTH + Math.sin(c * 1.3) * 3;
          const dotY = droopYArr[c] + 3.0 + Math.abs(Math.sin(c * 2.1)) * 7;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 0.7 + Math.abs(Math.sin(c * 0.9)) * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 2. Main Snow Mound Solid Body (Smooth Tapered Envelope - zero flat edges!)
    ctx.beginPath();
    ctx.moveTo(x0, y0);

    // Forward path: Top snow crest
    for (let c = 0; c < cols - 1; c += STEP) {
      const nextC = Math.min(cols - 1, c + STEP);
      const x1 = startX + c * COL_WIDTH;
      const y1 = topYArr[c];
      const x2 = startX + nextC * COL_WIDTH;
      const y2 = topYArr[nextC];
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
    }
    ctx.lineTo(lastX, lastY);

    // Backward path: Organic drooping underside
    for (let c = cols - 1; c > 0; c -= STEP) {
      const prevC = Math.max(0, c - STEP);
      const x1 = startX + c * COL_WIDTH;
      const y1 = droopYArr[c];
      const x2 = startX + prevC * COL_WIDTH;
      const y2 = droopYArr[prevC];
      ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
    }
    ctx.closePath();

    const snowGrad = ctx.createLinearGradient(0, basePathY - maxH, 0, basePathY + 14);
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(0.25, 'rgba(248, 253, 255, 0.98)');
    snowGrad.addColorStop(0.65, 'rgba(218, 242, 255, 0.95)');
    snowGrad.addColorStop(0.88, 'rgba(182, 226, 250, 0.88)');
    snowGrad.addColorStop(1.0, 'rgba(150, 210, 245, 0.72)');

    ctx.fillStyle = snowGrad;
    if (!isFpsFree) {
      ctx.shadowColor = 'rgba(135, 220, 255, 0.65)';
      ctx.shadowBlur = 6;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.fill();

    // 3. Bright Top Powder Crest Line
    ctx.beginPath();
    let inStroke = false;
    for (let c = 0; c < cols - 1; c += STEP) {
      if (snow[c] > 0.6) {
        const nextC = Math.min(cols - 1, c + STEP);
        const x1 = startX + c * COL_WIDTH;
        const y1 = topYArr[c];
        const x2 = startX + nextC * COL_WIDTH;
        const y2 = topYArr[nextC];
        if (!inStroke) {
          ctx.moveTo(x1, y1);
          inStroke = true;
        }
        ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
      } else {
        inStroke = false;
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.6;
    if (!isFpsFree) {
      ctx.shadowColor = 'rgba(215, 250, 255, 0.95)';
      ctx.shadowBlur = 4;
    }
    ctx.stroke();

    // 4. Delicate Sparkles
    ctx.fillStyle = '#ffffff';
    if (!isFpsFree) {
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 6;
    }
    const sparkleStep = isFpsFree ? 12 : 6;
    for (let c = 4; c < cols - 4; c += sparkleStep) {
      if (snow[c] > 3.0) {
        const sx = startX + c * COL_WIDTH;
        const sy = topYArr[c] + 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. GORGEOUS 3D CRYSTALLINE ICICLES HANGING DOWN OVER APPLICATION TITLEBAR
    if (!isIciclesEnabled) {
      ctx.restore();
      return;
    }
    const clusterInterval = 56;
    const clusterCount = Math.max(2, Math.floor((width - 36) / clusterInterval));

    for (let k = 0; k < clusterCount; k++) {
      const clusterFrac = (k + 0.5 + Math.sin(startX * 1.8 + k * 4.2) * 0.22) / clusterCount;
      const clusterX = startX + Math.round(18 + clusterFrac * (width - 36));

      // Avoid window control buttons on top-right (close, maximize, minimize) and thin edges
      const minIcicleX = startX + Math.max(34, marginPx * 0.85);
      const maxIcicleX = startX + width - Math.max(120, marginPx * 0.85);
      if (clusterX < minIcicleX || clusterX > maxIcicleX) continue;

      // Skip icicles that are underneath any window in front of this window
      let isClusterCovered = false;
      for (let j = 0; j < ledgeIndex; j++) {
        const front = externalWindowLedges[j];
        if (front.isMax ||
           (clusterX >= front.x && clusterX <= front.x + front.w &&
            basePathY >= front.y && basePathY <= front.y + front.h)) {
          isClusterCovered = true;
          break;
        }
      }
      if (isClusterCovered) continue;

      const colP = Math.floor((clusterX - startX) / COL_WIDTH);
      const localSnowP = (colP >= 0 && colP < cols) ? snow[colP] : 0;
      if (localSnowP < 0.7) continue;

      const hasCompanion = Math.sin(startX * 2.3 + k * 7.1) > -0.25;
      const companionSide = Math.sin(startX * 3.7 + k * 1.9) > 0 ? 1 : -1;

      const icicles = [{ x: clusterX, isPrimary: true, snowAmt: localSnowP }];
      if (hasCompanion) {
        const compX = clusterX + companionSide * (5 + Math.abs(Math.sin(k * 3.3)) * 2);
        const colC = Math.floor((compX - startX) / COL_WIDTH);
        const localSnowC = (colC >= 0 && colC < cols) ? snow[colC] : 0;
        if (localSnowC >= 0.6 && compX > minIcicleX && compX < maxIcicleX) {
          icicles.push({ x: compX, isPrimary: false, snowAmt: localSnowC });
        }
      }

      for (let ic of icicles) {
        const ix = ic.x;
        const col = Math.floor((ix - startX) / COL_WIDTH);
        const topY = droopYArr[col] - 0.5;

        let targetLen;
        let baseW;
        if (ic.isPrimary) {
          const lengthSeed = Math.abs(Math.sin(startX * 1.3 + k * 5.7));
          // Reach 18-28px down into the application window titlebar
          targetLen = Math.min(26, 8.0 + ic.snowAmt * 1.35 + lengthSeed * 8.5);
          baseW = Math.max(3.2, Math.min(7.0, 2.8 + ic.snowAmt * 0.35));
        } else {
          targetLen = Math.min(12.0, 4.0 + ic.snowAmt * 0.65 + Math.abs(Math.sin(k * 9.1)) * 3.5);
          baseW = Math.max(2.2, Math.min(4.6, 2.0 + ic.snowAmt * 0.25));
        }

        const tilt = Math.sin(startX * 0.7 + k * 2.1) * 0.9;
        const tipX = ix + tilt;
        const tipY = topY + targetLen;

        // Draw conical icicle body with organic taper directly in front of window
        ctx.beginPath();
        ctx.moveTo(ix - baseW * 0.5, topY);
        ctx.quadraticCurveTo(ix - baseW * 0.22, topY + targetLen * 0.55, tipX, tipY);
        ctx.quadraticCurveTo(ix + baseW * 0.22, topY + targetLen * 0.55, ix + baseW * 0.5, topY);
        ctx.closePath();

        // Translucent crystalline 3D gradient
        const iceGrad = ctx.createLinearGradient(ix, topY, tipX, tipY);
        iceGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        iceGrad.addColorStop(0.22, 'rgba(235, 250, 255, 0.92)');
        iceGrad.addColorStop(0.62, 'rgba(185, 238, 255, 0.75)');
        iceGrad.addColorStop(0.88, 'rgba(145, 222, 255, 0.52)');
        iceGrad.addColorStop(1.0, 'rgba(120, 212, 255, 0.30)');

        ctx.fillStyle = iceGrad;
        if (!isFpsFree) {
          ctx.shadowColor = 'rgba(110, 225, 255, 0.55)';
          ctx.shadowBlur = 4;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();

        // Specular highlight line along light-facing side
        ctx.beginPath();
        ctx.moveTo(ix - baseW * 0.25, topY + 0.8);
        ctx.quadraticCurveTo(ix - baseW * 0.1, topY + targetLen * 0.5, tipX - 0.3, tipY - 1.2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 0.9;
        ctx.shadowBlur = 0;
        ctx.stroke();

        // Droplet bead at tip & thermal dripping
        if (targetLen > 5.5) {
          ctx.beginPath();
          ctx.arc(tipX, tipY + 0.5, 1.15, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(242, 252, 255, 0.98)';
          ctx.fill();

          // Thermal melting drip rate calculation (accelerates with hardware heat)
          let dripChance = 0.010;
          if (thermalScore > 55) dripChance = 0.035;
          if (thermalScore >= 65) dripChance = 0.080;
          if (thermalScore >= 72) dripChance = 0.140;

          const maxDrips = thermalScore >= 65 ? 85 : 35;
          if (Math.random() < dripChance && icicleWaterDrips.length < maxDrips) {
            icicleWaterDrips.push({
              x: tipX,
              y: tipY + 1.2,
              vy: 1.4 + Math.random() * 0.8,
              radius: 0.9 + Math.random() * 0.6,
              opacity: 0.88,
              isWarm: thermalScore >= 65
            });
          }
        }
      }
    }

    // Rising steam wisps from warm window ledge when PC hardware runs hot
    if (thermalScore >= 65 && Math.random() < 0.08 && steamWisps.length < 40) {
      steamWisps.push({
        x: startX + 15 + Math.random() * (width - 30),
        y: basePathY - Math.random() * 6,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.6 - Math.random() * 0.8,
        radius: 3.0 + Math.random() * 4.0,
        opacity: 0.28,
        life: 1.0,
        decay: 0.012
      });
    }

    ctx.restore();
  }

  // Draw organic snow splats directly on the external application window glass
  function drawExternalWindowSplats(ctx, ledge) {
    const now = performance.now();
    for (let sIdx = externalWindowSplats.length - 1; sIdx >= 0; sIdx--) {
      const splat = externalWindowSplats[sIdx];
      const matches = (!splat.winTitle || splat.winTitle === ledge.title);
      if (!matches) continue;

      const elapsed = now - splat.birthTime;
      if (elapsed >= splat.duration) {
        externalWindowSplats.splice(sIdx, 1);
        continue;
      }

      const progress = elapsed / splat.duration;
      const alpha = Math.max(0, 1.0 - Math.pow(progress, 1.8));
      const cx = ledge.x + splat.relX;
      const cy = ledge.y + splat.relY;

      // Keep within window bounds
      if (cx < ledge.x || cx > ledge.x + ledge.w || cy < ledge.y || cy > ledge.y + ledge.h) continue;

      ctx.save();
      // 1. Drips running down the window glass
      for (let drip of splat.drips) {
        if (drip.curLen < drip.maxLen) drip.curLen += drip.speed;
        const dx = cx + drip.xOff;
        const dy1 = cy + drip.yStart;
        const dy2 = dy1 + drip.curLen;

        ctx.beginPath();
        ctx.moveTo(dx - drip.width * 0.5, dy1);
        ctx.lineTo(dx + drip.width * 0.5, dy1);
        ctx.lineTo(dx + drip.width * 0.25, dy2);
        ctx.arc(dx, dy2, drip.width * 0.5, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = `rgba(235, 248, 255, ${(alpha * 0.75).toFixed(2)})`;
        ctx.fill();
      }

      // 2. Main deformed snow impact blob
      ctx.beginPath();
      const pts = splat.contour;
      for (let i = 0; i < pts.length; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const x1 = cx + p1.cos * p1.r;
        const y1 = cy + p1.sin * p1.r;
        const x2 = cx + p2.cos * p2.r;
        const y2 = cy + p2.sin * p2.r;
        if (i === 0) ctx.moveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5);
        else ctx.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
      }
      ctx.closePath();

      const splatGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, splat.radius);
      splatGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(2)})`);
      splatGrad.addColorStop(0.55, `rgba(240, 250, 255, ${(alpha * 0.88).toFixed(2)})`);
      splatGrad.addColorStop(0.85, `rgba(205, 238, 255, ${(alpha * 0.65).toFixed(2)})`);
      splatGrad.addColorStop(1.0, `rgba(170, 220, 250, 0.0)`);

      ctx.fillStyle = splatGrad;
      if (!isFpsFree) {
        ctx.shadowColor = 'rgba(160, 235, 255, 0.6)';
        ctx.shadowBlur = 6;
      }
      ctx.fill();
      ctx.restore();
    }
  }

  function addWindowSplat(data) {
    if (!data) return;
    const vertexCount = 18;
    const contour = [];
    const radius = Math.max(16, Math.min(60, data.radius || 25));
    for (let i = 0; i < vertexCount; i++) {
      const angle = (i / vertexCount) * Math.PI * 2;
      const noise = Math.sin(angle * 3) * 0.16 + Math.cos(angle * 5) * 0.10 + (Math.random() - 0.5) * 0.16;
      const r = radius * (0.85 + noise);
      contour.push({ cos: Math.cos(angle), sin: Math.sin(angle), r });
    }

    const drips = [];
    const dripCount = 3 + Math.floor(Math.random() * 3);
    for (let d = 0; d < dripCount; d++) {
      drips.push({
        xOff: (Math.random() - 0.5) * radius * 0.9,
        yStart: radius * (0.4 + Math.random() * 0.3),
        maxLen: 12 + Math.random() * 24,
        curLen: 0,
        width: 1.5 + Math.random() * 1.5,
        speed: 0.15 + Math.random() * 0.25
      });
    }

    externalWindowSplats.push({
      winKey: data.winKey,
      winTitle: data.winTitle,
      relX: data.relX,
      relY: data.relY,
      radius: radius,
      contour: contour,
      drips: drips,
      birthTime: performance.now(),
      duration: 12000
    });
  }
  window.addWindowSplat = addWindowSplat;

  function isBlockingWindow(front) {
    if (!front) return false;
    const t = (front.title || '').toLowerCase();
    if (t.includes('overlay')) return false;
    return true;
  }

  function simulateOverlaySnowPhysics() {
    for (let wIdx = 0; wIdx < externalWindowLedges.length; wIdx++) {
      const ledge = externalWindowLedges[wIdx];
      if (ledge.isMax || !ledge.snow || ledge.cols < 2) continue;
      const snow = ledge.snow;
      const cols = ledge.cols;
      const MAX_SLOPE = 1.35;
      const SLIDE_RATE = 0.28;

      // Angle of repose relaxation across window top edge
      for (let c = 0; c < cols - 1; c++) {
        const diff = snow[c] - snow[c + 1];
        if (diff > MAX_SLOPE) {
          const excess = (diff - MAX_SLOPE) * SLIDE_RATE;
          snow[c] -= excess;
          snow[c + 1] += excess;
        } else if (-diff > MAX_SLOPE) {
          const excess = (-diff - MAX_SLOPE) * SLIDE_RATE;
          snow[c] += excess;
          snow[c + 1] -= excess;
        }
      }
      for (let c = cols - 1; c > 0; c--) {
        const diff = snow[c] - snow[c - 1];
        if (diff > MAX_SLOPE) {
          const excess = (diff - MAX_SLOPE) * SLIDE_RATE;
          snow[c] -= excess;
          snow[c - 1] += excess;
        } else if (-diff > MAX_SLOPE) {
          const excess = (-diff - MAX_SLOPE) * SLIDE_RATE;
          snow[c] += excess;
          snow[c - 1] -= excess;
        }
      }

      // Gentle smoothing pass
      for (let c = 1; c < cols - 1; c++) {
        const avg = (snow[c - 1] + snow[c + 1]) * 0.5;
        snow[c] += (avg - snow[c]) * 0.10;
      }

      // Push excess snow above geometric profile capacity toward nearest outer edge
      for (let c = 1; c < cols - 1; c++) {
        const maxS = getMaxLedgeSnow(c, cols);
        if (snow[c] > maxS) {
          const excess = snow[c] - maxS;
          snow[c] = maxS;
          const edgeIdx = (c < cols * 0.5) ? 0 : (cols - 1);
          snow[edgeIdx] += excess * 0.85;
        }
      }

      // Spill over outer edges ONLY when snow exceeds full geometric edge capacity
      const leftEdgeCap = getMaxLedgeSnow(0, cols);
      if (snow[0] > leftEdgeCap) {
        const spill = Math.min(2.2, snow[0] - leftEdgeCap);
        snow[0] = leftEdgeCap + (snow[0] - leftEdgeCap - spill) * 0.3;
        if (fallingSnowClusters.length < 180) {
          fallingSnowClusters.push({
            x: ledge.x - 4,
            y: ledge.y + 2,
            vx: -0.7 - Math.random() * 1.2,
            vy: 0.6 + Math.random() * 1.2,
            mass: spill,
            radius: Math.min(3.8, 1.5 + Math.sqrt(spill) * 1.2),
            opacity: 0.95
          });
        }
      }

      const rightEdgeCap = getMaxLedgeSnow(cols - 1, cols);
      if (snow[cols - 1] > rightEdgeCap) {
        const spill = Math.min(2.2, snow[cols - 1] - rightEdgeCap);
        snow[cols - 1] = rightEdgeCap + (snow[cols - 1] - rightEdgeCap - spill) * 0.3;
        if (fallingSnowClusters.length < 180) {
          fallingSnowClusters.push({
            x: ledge.x + ledge.w + 4,
            y: ledge.y + 2,
            vx: 0.7 + Math.random() * 1.2,
            vy: 0.6 + Math.random() * 1.2,
            mass: spill,
            radius: Math.min(3.8, 1.5 + Math.sqrt(spill) * 1.2),
            opacity: 0.95
          });
        }
      }
    }
  }

  // Shovel snow off open application window top edges when cursor sweeps across them
  let prevCursorX = -9999;
  function shovelOverlayWindowSnow(mx, my) {
    if (!isWinterMode && currentWeatherMode !== 'snow') return;
    const shovelRadius = 54;
    const dx = prevCursorX === -9999 ? 0 : (mx - prevCursorX);
    prevCursorX = mx;

    for (let wIdx = 0; wIdx < externalWindowLedges.length; wIdx++) {
      const ledge = externalWindowLedges[wIdx];
      if (ledge.isMax || !ledge.snow) continue;
      if (my < ledge.y - 36 || my > ledge.y + 24 || mx < ledge.x - 18 || mx > ledge.x + ledge.w + 18) continue;

      // Skip if covered by a window in front
      let isCovered = false;
      for (let j = 0; j < wIdx; j++) {
        const front = externalWindowLedges[j];
        if (!isBlockingWindow(front)) continue;
        if (mx >= front.x && mx <= front.x + front.w && my >= front.y && my <= front.y + front.h) {
          isCovered = true;
          break;
        }
      }
      if (isCovered) continue;

      const centerCol = Math.floor((mx - ledge.x) / COL_WIDTH);
      const colRange = Math.ceil(shovelRadius / COL_WIDTH);
      const startCol = Math.max(0, centerCol - colRange);
      const endCol = Math.min(ledge.cols - 1, centerCol + colRange);

      let shoveled = false;
      for (let c = startCol; c <= endCol; c++) {
        const dist = Math.abs((ledge.x + c * COL_WIDTH) - mx);
        if (dist <= shovelRadius && ledge.snow[c] > 0) {
          const power = (1 - dist / shovelRadius) * 7.5;
          ledge.snow[c] = Math.max(0, ledge.snow[c] - power);
          shoveled = true;
        }
      }

      if (shoveled && windowSnowSplashes.length < 70) {
        for (let k = 0; k < 2; k++) {
          windowSnowSplashes.push({
            x: mx + (Math.random() - 0.5) * 26 + dx * 0.2,
            y: ledge.y - 4 + (Math.random() - 0.5) * 10,
            r: 1.5,
            maxR: 4.5 + Math.random() * 2.5,
            alpha: 0.9,
            decay: 0.06
          });
        }
      }
    }
  }
  window.shovelOverlayWindowSnow = shovelOverlayWindowSnow;

  // Animation Loop
  function render() {
    try {
      ctx.clearRect(0, 0, width, height);

      const isAnyWeatherActive = (currentWeatherMode && currentWeatherMode !== 'none');
      if (isWinterMode || isAnyWeatherActive) {
        if (currentWeatherMode === 'rain') {
          renderOverlayRain(ctx);
          return;
        } else if (currentWeatherMode === 'overcast') {
          renderOverlayOvercast(ctx);
          return;
        } else if (currentWeatherMode === 'partlyCloudy') {
          renderOverlayPartlyCloudy(ctx);
          return;
        } else if (currentWeatherMode === 'clearDay') {
          renderOverlayClearDay(ctx);
          return;
        } else if (currentWeatherMode === 'clearNight') {
          renderOverlayClearNight(ctx);
          return;
        } else if (currentWeatherMode === 'overcastNight') {
          renderOverlayOvercastNight(ctx);
          return;
        }

      // Default 'snow' mode follows below:
      simulateOverlaySnowPhysics();

      // 1. Simulate & draw falling snow flurries (will be clipped out of window interiors so snow never covers app content)
      for (let i = 0; i < overlaySnowParticles.length; i++) {
        const p = overlaySnowParticles[i];
        p.y += p.speedY;
        p.swing += p.swingSpeed;
        p.x += Math.sin(p.swing) * p.speedX;

        let landed = false;
        if (!p.isForeground) {
          for (let wIdx = 0; wIdx < externalWindowLedges.length; wIdx++) {
            const ledge = externalWindowLedges[wIdx];
            if (ledge.isMax || !ledge.snow) continue;

            if (p.x >= ledge.x && p.x <= ledge.x + ledge.w) {
              let isCovered = false;
              for (let j = 0; j < wIdx; j++) {
                const front = externalWindowLedges[j];
                if (!isBlockingWindow(front)) continue;
                if (p.x >= front.x && p.x <= front.x + front.w &&
                    p.y >= front.y && p.y <= front.y + front.h) {
                  isCovered = true;
                  break;
                }
              }
              if (isCovered) continue;

              const col = Math.floor((p.x - ledge.x) / COL_WIDTH);
              if (col >= 0 && col < ledge.cols) {
                const surfaceY = ledge.y - (ledge.snow[col] || 0);
                if (p.y >= surfaceY - 3 && p.y <= ledge.y + 14) {
                  const maxS = getMaxLedgeSnow(col, ledge.cols);
                  const nextVal = ledge.snow[col] + 0.85;
                  if (nextVal > maxS) {
                    ledge.snow[col] = maxS;
                    const edgeIdx = (col < ledge.cols * 0.5) ? 0 : (ledge.cols - 1);
                    ledge.snow[edgeIdx] += (nextVal - maxS);
                  } else {
                    ledge.snow[col] = nextVal;
                  }
                  if (col > 0) ledge.snow[col - 1] = Math.min(getMaxLedgeSnow(col - 1, ledge.cols), ledge.snow[col - 1] + 0.35);
                  if (col < ledge.cols - 1) ledge.snow[col + 1] = Math.min(getMaxLedgeSnow(col + 1, ledge.cols), ledge.snow[col + 1] + 0.35);

                  if (windowSnowSplashes.length < 60) {
                    windowSnowSplashes.push({
                      x: p.x,
                      y: surfaceY,
                      r: 1.0,
                      maxR: 3.0 + p.radius * 1.2,
                      alpha: 0.95,
                      decay: 0.065
                    });
                  }

                  p.y = -10 - Math.random() * 25;
                  p.x = Math.random() * width;
                  p.isForeground = Math.random() < 0.28;
                  landed = true;
                  break;
                }
              }
            }
          }
        }

        if (!landed) {
          if (p.y > height + 10) {
            p.y = -10 - Math.random() * 25;
            p.x = Math.random() * width;
            p.isForeground = Math.random() < 0.28;
          }
          if (p.x < -20) p.x = width + 10;
          if (p.x > width + 20) p.x = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity.toFixed(2)})`;
        if (!isFpsFree && p.glow) {
          ctx.shadowColor = 'rgba(180, 235, 255, 0.85)';
          ctx.shadowBlur = p.radius > 2.0 ? 6 : 3;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 2. Update and draw falling icicle water drips & edge-spill snow clusters
      for (let i = icicleWaterDrips.length - 1; i >= 0; i--) {
        const drip = icicleWaterDrips[i];
        drip.y += drip.vy;
        drip.vy += 0.08;
        drip.opacity -= 0.007;

        if (drip.y > height || drip.opacity <= 0) {
          icicleWaterDrips.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(drip.x, drip.y, drip.radius, 0, Math.PI * 2);
        ctx.fillStyle = drip.isWarm ? `rgba(225, 248, 255, ${Math.max(0, drip.opacity).toFixed(2)})` : `rgba(215, 245, 255, ${Math.max(0, drip.opacity).toFixed(2)})`;
        ctx.fill();
      }

      for (let i = fallingSnowClusters.length - 1; i >= 0; i--) {
        const cl = fallingSnowClusters[i];
        cl.x += cl.vx;
        cl.y += cl.vy;
        cl.vy += 0.12;
        if (cl.rotation !== undefined) cl.rotation += cl.vRot || 0.05;
        cl.opacity -= 0.012;

        if (cl.y > height || cl.opacity <= 0) {
          fallingSnowClusters.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(cl.x, cl.y);
        if (cl.rotation) ctx.rotate(cl.rotation);
        ctx.beginPath();
        ctx.arc(0, 0, cl.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 252, 255, ${Math.max(0, cl.opacity).toFixed(2)})`;
        ctx.fill();
        ctx.restore();
      }

      for (let i = fallingIcicleShards.length - 1; i >= 0; i--) {
        const sh = fallingIcicleShards[i];
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.vy += 0.18;
        sh.rotation += sh.vRot;
        sh.opacity -= 0.012;

        if (sh.y > height || sh.opacity <= 0) {
          fallingIcicleShards.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rotation);
        ctx.beginPath();
        ctx.moveTo(0, -sh.len * 0.5);
        ctx.lineTo(sh.width * 0.5, sh.len * 0.5);
        ctx.lineTo(-sh.width * 0.5, sh.len * 0.5);
        ctx.closePath();

        const shardGrad = ctx.createLinearGradient(0, -sh.len * 0.5, 0, sh.len * 0.5);
        shardGrad.addColorStop(0, `rgba(255, 255, 255, ${sh.opacity.toFixed(2)})`);
        shardGrad.addColorStop(0.5, `rgba(210, 242, 255, ${(sh.opacity * 0.88).toFixed(2)})`);
        shardGrad.addColorStop(1, `rgba(160, 220, 250, ${(sh.opacity * 0.65).toFixed(2)})`);

        ctx.fillStyle = shardGrad;
        ctx.fill();
        ctx.restore();
      }

      // 3. PUNCH OUT ALL BLOCKING WINDOW INTERIORS so falling snow never draws on top of / in front of any app window
      for (let j = 0; j < externalWindowLedges.length; j++) {
        const win = externalWindowLedges[j];
        if (!isBlockingWindow(win)) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        if (win.isMax) {
          ctx.rect(0, 0, width, height);
        } else if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(win.x, win.y, win.w, win.h, 10);
        } else {
          ctx.rect(win.x, win.y, win.w, win.h);
        }
        ctx.fillStyle = '#000000';
        ctx.fill();
        ctx.restore();
      }

      // 4. Draw each external window top-ledge snow mantle from bottom to top of Z-order (after punching out interiors)
      for (let i = externalWindowLedges.length - 1; i >= 0; i--) {
        const ledge = externalWindowLedges[i];
        if (!ledge.isMax && ledge.snow) {
          drawSmoothWindowLedge(ctx, ledge, i);
          drawExternalWindowSplats(ctx, ledge);
        }

        // Punch out behind any window in front of this ledge (j < i)
        for (let j = 0; j < i; j++) {
          const front = externalWindowLedges[j];
          if (!isBlockingWindow(front)) continue;
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          if (front.isMax) {
            ctx.rect(0, 0, width, height);
          } else if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(front.x, front.y, front.w, front.h, 10);
          } else {
            ctx.rect(front.x, front.y, front.w, front.h);
          }
          ctx.fillStyle = '#000000';
          ctx.fill();
          ctx.restore();
        }
      }

      // 5. Draw landing & shoveling snow splashes on window titlebars
      for (let i = windowSnowSplashes.length - 1; i >= 0; i--) {
        const sp = windowSnowSplashes[i];
        sp.r += (sp.maxR - sp.r) * 0.35;
        sp.alpha -= sp.decay;
        if (sp.alpha <= 0) {
          windowSnowSplashes.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 252, 255, ${sp.alpha.toFixed(2)})`;
        ctx.fill();
      }

      // 5c. Rising steam wisps from warm window ledges when PC runs hot
      for (let i = steamWisps.length - 1; i >= 0; i--) {
        const st = steamWisps[i];
        st.x += st.vx + Math.sin(st.y * 0.05) * 0.35;
        st.y += st.vy;
        st.radius += 0.08;
        st.opacity -= st.decay;

        if (st.opacity <= 0 || st.y < -50) {
          steamWisps.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(st.x, st.y, st.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 248, 255, ${Math.max(0, st.opacity).toFixed(3)})`;
        ctx.fill();
      }
    }
  } catch (err) {
    console.error('[Overlay Render Error]', err);
  } finally {
    requestAnimationFrame(render);
  }
}

  requestAnimationFrame(render);

  // IPC Event Listeners
  if (window.api) {
    if (window.api.onWindowLedgesUpdate) {
      window.api.onWindowLedgesUpdate((ledges) => {
        updateWindowLedges(ledges);
      });
    }
    if (window.api.onOverlayCursorPos) {
      window.api.onOverlayCursorPos((pos) => {
        if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
          shovelOverlayWindowSnow(pos.x, pos.y);
        }
      });
    }
    if (window.api.getWindowLedges) {
      window.api.getWindowLedges().then((ledges) => {
        if (Array.isArray(ledges)) updateWindowLedges(ledges);
      });
    }
    if (window.api.onWinterMode) {
      window.api.onWinterMode((active) => {
        isWinterMode = !!active;
      });
    }
    if (window.api.onWeatherMode) {
      window.api.onWeatherMode((mode) => {
        currentWeatherMode = mode || 'snow';
        window.currentWeatherMode = currentWeatherMode;
      });
    }
    if (window.api.getWeatherMode) {
      window.api.getWeatherMode().then((mode) => {
        if (mode) {
          currentWeatherMode = mode;
          window.currentWeatherMode = currentWeatherMode;
        }
      });
    }
    if (window.api.onIciclesState) {
      window.api.onIciclesState((active) => {
        isIciclesEnabled = !!active;
      });
    }
    if (window.api.getIciclesEnabled) {
      window.api.getIciclesEnabled().then((active) => {
        if (active !== undefined) isIciclesEnabled = !!active;
      });
    }
    if (window.api.onThermalState) {
      window.api.onThermalState((state) => {
        if (state) {
          thermalScore = state.tempScore || 50;
          isHot = !!state.isHot;
        }
      });
    }
    if (window.api.onSnowSplat) {
      window.api.onSnowSplat((splat) => {
        addWindowSplat(splat);
      });
    }
  }

  // Periodic poll to ensure immediate alignment when windows open
  setInterval(async () => {
    if (window.api && window.api.getWindowLedges) {
      try {
        const ledges = await window.api.getWindowLedges();
        if (Array.isArray(ledges)) {
          updateWindowLedges(ledges);
        }
      } catch {}
    }
  }, 150);

  window.isIciclesEnabled = isIciclesEnabled;
  window.isWinterMode = isWinterMode;
  window.currentWeatherMode = currentWeatherMode;
  window.externalWindowLedges = externalWindowLedges;
  window.overlaySnowParticles = overlaySnowParticles;
  window.externalWindowSplats = externalWindowSplats;
  window.overlayRainDrops = overlayRainDrops;
  window.windowRainDrips = windowRainDrips;
  Object.defineProperty(window, 'currentWeatherMode', { get: () => currentWeatherMode, set: v => currentWeatherMode = v });
  Object.defineProperty(window, 'overlayRainDrops', { get: () => overlayRainDrops });
  Object.defineProperty(window, 'windowRainDrips', { get: () => windowRainDrips });
  Object.defineProperty(window, 'externalWindowSplats', { get: () => externalWindowSplats });
  Object.defineProperty(window, 'fallingSnowClusters', { get: () => fallingSnowClusters });
  Object.defineProperty(window, 'fallingIcicleShards', { get: () => fallingIcicleShards });
  Object.defineProperty(window, 'steamWisps', { get: () => steamWisps });
  Object.defineProperty(window, 'windowSnowSplashes', { get: () => windowSnowSplashes });
  Object.defineProperty(window, 'isIciclesEnabled', { get: () => isIciclesEnabled, set: v => isIciclesEnabled = v });
  Object.defineProperty(window, 'isWinterMode', { get: () => isWinterMode, set: v => isWinterMode = v });
  Object.defineProperty(window, 'thermalScore', { get: () => thermalScore, set: v => thermalScore = v });
  Object.defineProperty(window, 'isHot', { get: () => isHot, set: v => isHot = v });

})();

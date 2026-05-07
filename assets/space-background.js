(() => {
  const { useEffect, useRef } = React;
  function SpaceBackground({ density = 0.72, showShips = true }) {
    const canvasRef = useRef(null);
    const stateRef = useRef({ stars: [], comets: [], ships: [], nebulas: [], t0: performance.now() });
    const spinBoostRef = useRef({ active: false, boost: 0 });
    useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      let raf;
      let lastFrame = 0;
      const isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      let dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.25 : 1.6);
      const resize = () => {
        const w = window.innerWidth, h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        seed(w, h);
      };
      const rand = (a, b) => a + Math.random() * (b - a);
      const seed = (w, h) => {
        const area = w * h;
        const starCount = Math.floor(area / 7e3 * density);
        stateRef.current.stars = Array.from({ length: starCount }, () => {
          const isColored = Math.random() < 0.28;
          const baseHues = [195, 210, 230, 260, 280, 320];
          return {
            x: Math.random() * w,
            y: Math.random() * h,
            r: rand(0.22, 1.15),
            baseA: rand(0.3, 0.62),
            twPhase: Math.random() * Math.PI * 2,
            twSpeed: rand(0.55, 1.6),
            hue: isColored ? baseHues[Math.floor(Math.random() * baseHues.length)] + rand(-12, 12) : null,
            // slow chromatic drift for colored stars → "перелив"
            hueVel: isColored ? rand(-0.12, 0.12) : 0,
            // secondary hue oscillation amplitude for shimmering colour shift
            hueAmp: isColored ? rand(8, 22) : 0,
            // persistent soft glow for ~22% of stars
            glow: Math.random() < 0.22 ? rand(0.18, 0.46) : 0,
            nextFlare: performance.now() + rand(5e3, 16e3),
            flaring: 0,
            flareSize: 0
          };
        });
        stateRef.current.nebulas = [
          { x: w * 0.18, y: h * 0.25, r: Math.max(w, h) * 0.45, hue: 220, drift: 0 },
          { x: w * 0.82, y: h * 0.78, r: Math.max(w, h) * 0.4, hue: 285, drift: 1 },
          { x: w * 0.55, y: h * 0.1, r: Math.max(w, h) * 0.3, hue: 200, drift: 2 }
        ];
      };
      const spawnComet = (w, h) => {
        const fromLeft = Math.random() < 0.5;
        const y = Math.random() * h * 0.7;
        const speed = rand(0.18, 0.4);
        const ang = (fromLeft ? rand(8, 22) : rand(158, 172)) * Math.PI / 180;
        stateRef.current.comets.push({
          x: fromLeft ? -40 : w + 40,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          len: rand(60, 160),
          born: performance.now(),
          life: rand(2200, 4e3)
        });
      };
      const spawnShip = (w, h) => {
        const kind = Math.floor(Math.random() * 4);
        const entry = Math.floor(Math.random() * 5);
        let x, y, vx, vy;
        const speed = rand(0.025, 0.06);
        if (entry === 0) {
          x = -240;
          y = rand(0, h);
          vx = speed;
          vy = rand(-0.03, 0.03);
        } else if (entry === 1) {
          x = w + 240;
          y = rand(0, h);
          vx = -speed;
          vy = rand(-0.03, 0.03);
        } else if (entry === 2) {
          x = rand(0, w);
          y = -240;
          vx = rand(-0.04, 0.04);
          vy = speed;
        } else if (entry === 3) {
          x = rand(0, w);
          y = h + 240;
          vx = rand(-0.04, 0.04);
          vy = -speed;
        } else {
          x = rand(w * 0.15, w * 0.85);
          y = rand(h * 0.15, h * 0.85);
          const a = Math.random() * Math.PI * 2;
          vx = Math.cos(a) * speed;
          vy = Math.sin(a) * speed;
        }
        const tints = [
          { hue: 200 },
          { hue: 280 },
          { hue: 130 },
          { hue: 30 },
          { hue: 350 },
          { hue: 50 }
        ];
        const tint = tints[Math.floor(Math.random() * tints.length)];
        stateRef.current.ships.push({
          id: Math.random().toString(36).slice(2),
          kind,
          x,
          y,
          vx,
          vy,
          scale: rand(7.5, 11.5),
          born: performance.now(),
          wob: Math.random() * Math.PI * 2,
          hue: tint.hue,
          team: Math.random() < 0.5 ? "A" : "B",
          nextShot: performance.now() + rand(800, 2500),
          hp: 3,
          nextTurn: performance.now() + rand(500, 1800),
          targetVx: vx,
          targetVy: vy,
          sway: rand(0.4, 1.4),
          swayPhase: Math.random() * Math.PI * 2
        });
      };
      const spawnPlasma = (from, to, now) => {
        const dx = to.x - from.x, dy = to.y - from.y;
        const d = Math.hypot(dx, dy) || 1;
        const speed = 0.55;
        const spread = 0.06;
        const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * spread;
        stateRef.current.plasma = stateRef.current.plasma || [];
        stateRef.current.plasma.push({
          x: from.x,
          y: from.y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          born: now,
          life: 1800,
          hue: from.hue,
          targetId: to.id,
          trail: []
        });
        stateRef.current.flashes = stateRef.current.flashes || [];
        stateRef.current.flashes.push({ x: from.x, y: from.y, hue: from.hue, born: now, life: 220 });
      };
      const spawnExplosion = (x, y, hue, now, big = false) => {
        stateRef.current.explosions = stateRef.current.explosions || [];
        stateRef.current.explosions.push({
          x,
          y,
          hue,
          born: now,
          life: big ? 1400 : 700,
          big
        });
        stateRef.current.debris = stateRef.current.debris || [];
        const count = big ? 28 : 10;
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const v = rand(0.08, big ? 0.4 : 0.22);
          stateRef.current.debris.push({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            hue,
            born: now,
            life: rand(600, big ? 1600 : 900),
            size: rand(1.2, big ? 3 : 2),
            spin: rand(-0.02, 0.02),
            rot: Math.random() * Math.PI * 2
          });
        }
      };
      const drawStar = (s, t, dt) => {
        const boost = spinBoostRef.current.boost;
        if (s.hueVel !== 0 && s.hue !== null) {
          s.hue = (s.hue + s.hueVel * dt * 0.04 + 360) % 360;
        }
        const speedMult = 1 + boost * 2.8;
        const tw = (Math.sin(t * 1e-3 * s.twSpeed * speedMult + s.twPhase) + 1) / 2;
        const twC = (Math.sin(t * 7e-4 * s.twSpeed * speedMult + s.twPhase + 1.1) + 1) / 2;
        let a = Math.min(1, s.baseA * (0.42 + tw * 0.58) * (1 + boost * 0.75));
        if (s.flaring > 0) {
          a = Math.min(1, a + s.flaring * 0.32);
          s.flaring -= 4e-3 * (dt / 16);
        }
        if (t > s.nextFlare) {
          s.flaring = 0.28 + Math.random() * 0.28;
          s.flareSize = 1.2 + Math.random() * 0.9;
          s.nextFlare = t + rand(5e3, 16e3);
        }
        const flareT = Math.max(0, s.flaring);
        const sizeMult = flareT > 0 ? 1 + flareT * (s.flareSize || 2) : 1;
        if (s.glow > 0) {
          const glowPulse = s.glow * (0.55 + tw * 0.45) * (1 + boost * 0.5);
          const haloR = s.r * 4.8 * (1 + tw * 0.35);
          const hue = s.hue != null ? s.hue : 215;
          const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, haloR);
          grd.addColorStop(0, `hsla(${hue}, 100%, 92%, ${Math.min(0.6, glowPulse * 0.9)})`);
          grd.addColorStop(0.5, `hsla(${hue}, 90%, 72%, ${Math.min(0.28, glowPulse * 0.35)})`);
          grd.addColorStop(1, `hsla(${hue}, 80%, 60%, 0)`);
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(s.x, s.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        if (flareT > 0.18) {
          const haloR = s.r * sizeMult * 5.5;
          const hue = s.hue != null ? s.hue : 210;
          const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, haloR);
          grd.addColorStop(0, `hsla(${hue}, 100%, 90%, ${flareT * 0.32})`);
          grd.addColorStop(0.35, `hsla(${hue}, 100%, 70%, ${flareT * 0.16})`);
          grd.addColorStop(1, `hsla(${hue}, 100%, 60%, 0)`);
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(s.x, s.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        if (s.hue != null) {
          const shimHue = s.hue + s.hueAmp * (twC - 0.5);
          ctx.fillStyle = `hsla(${shimHue}, 98%, ${74 + tw * 12 + flareT * 12}%, ${Math.min(1, a)})`;
        } else {
          ctx.fillStyle = `rgba(255,255,255,${Math.min(1, a)})`;
        }
        ctx.arc(s.x, s.y, s.r * sizeMult, 0, Math.PI * 2);
        ctx.fill();
        const glintThreshold = boost > 0.2 ? 0.62 : 0.78;
        if (tw > glintThreshold && s.r > 0.55 || flareT > 0.22) {
          const intensity = flareT > 0.22 ? flareT : (tw - glintThreshold) / (1 - glintThreshold);
          const arm = s.r * (2.5 + intensity * (flareT > 0.22 ? 8 : 4)) * (1 + boost * 0.6);
          ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.44, intensity * 0.38 + boost * 0.12)})`;
          ctx.lineWidth = 0.5 + intensity * 0.4;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
          if (flareT > 0.65) {
            const darm = arm * 0.65;
            ctx.strokeStyle = `rgba(255,255,255,${(flareT - 0.5) * 0.26})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(s.x - darm, s.y - darm);
            ctx.lineTo(s.x + darm, s.y + darm);
            ctx.moveTo(s.x - darm, s.y + darm);
            ctx.lineTo(s.x + darm, s.y - darm);
            ctx.stroke();
          }
        }
      };
      const drawNebula = (n, t) => {
        const drift = Math.sin(t * 1e-4 + n.drift) * 30;
        const grd = ctx.createRadialGradient(n.x + drift, n.y, 0, n.x + drift, n.y, n.r);
        grd.addColorStop(0, `hsla(${n.hue}, 80%, 55%, 0.18)`);
        grd.addColorStop(0.4, `hsla(${n.hue}, 80%, 50%, 0.08)`);
        grd.addColorStop(1, `hsla(${n.hue}, 80%, 40%, 0)`);
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      };
      const drawComet = (c, now) => {
        const age = now - c.born;
        const fade = age < 400 ? age / 400 : age > c.life - 600 ? (c.life - age) / 600 : 1;
        const a = Math.max(0, Math.min(1, fade));
        const tx = c.x - c.vx * c.len, ty = c.y - c.vy * c.len;
        const grd = ctx.createLinearGradient(c.x, c.y, tx, ty);
        grd.addColorStop(0, `rgba(255,255,255,${0.95 * a})`);
        grd.addColorStop(0.3, `rgba(150,210,255,${0.55 * a})`);
        grd.addColorStop(1, `rgba(80,120,255,0)`);
        ctx.strokeStyle = grd;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      };
      const drawShip = (s, now) => {
        const wob = Math.sin((now - s.born) * 2e-3 + s.wob) * 4;
        ctx.save();
        ctx.translate(s.x, s.y + wob);
        const auraPulse = 0.6 + Math.sin(now * 3e-3 + s.wob) * 0.25;
        const auraR = 28 * s.scale;
        const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, auraR);
        aura.addColorStop(0, `hsla(${s.hue}, 95%, 60%, ${0.35 * auraPulse})`);
        aura.addColorStop(0.5, `hsla(${s.hue}, 95%, 50%, ${0.12 * auraPulse})`);
        aura.addColorStop(1, `hsla(${s.hue}, 95%, 50%, 0)`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();
        ctx.scale(s.scale, s.scale);
        const facing = s.vx > 0 ? 1 : -1;
        ctx.scale(facing, 1);
        const hullLight = `hsl(${s.hue}, 80%, 75%)`;
        const hullMid = `hsl(${s.hue}, 70%, 55%)`;
        const hullDark = `hsl(${s.hue}, 70%, 30%)`;
        const accentLight = `hsl(${(s.hue + 40) % 360}, 95%, 70%)`;
        if (s.kind === 0) {
          ctx.fillStyle = hullLight;
          ctx.strokeStyle = hullDark;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(14, 0);
          ctx.lineTo(-6, -5);
          ctx.lineTo(-10, 0);
          ctx.lineTo(-6, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = hullMid;
          ctx.beginPath();
          ctx.moveTo(-2, -4);
          ctx.lineTo(6, -2);
          ctx.lineTo(-2, -1);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-2, 4);
          ctx.lineTo(6, 2);
          ctx.lineTo(-2, 1);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = accentLight;
          ctx.beginPath();
          ctx.arc(2, 0, 2, 0, Math.PI * 2);
          ctx.fill();
          const flick = Math.sin(now * 0.04) * 0.3 + 0.7;
          ctx.fillStyle = `hsla(${s.hue}, 95%, 70%, ${flick})`;
          ctx.beginPath();
          ctx.moveTo(-10, -2);
          ctx.lineTo(-18 - flick * 4, 0);
          ctx.lineTo(-10, 2);
          ctx.closePath();
          ctx.fill();
        } else if (s.kind === 1) {
          ctx.fillStyle = hullDark;
          ctx.beginPath();
          ctx.ellipse(0, 2, 16, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = hullLight;
          ctx.beginPath();
          ctx.ellipse(0, -1, 8, 6, 0, Math.PI, 0);
          ctx.fill();
          for (let i = -2; i <= 2; i++) {
            const lit = (Math.floor(now / 200) + i) % 3 === 0;
            ctx.fillStyle = lit ? accentLight : hullDark;
            ctx.beginPath();
            ctx.arc(i * 5, 4, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = `hsla(${s.hue}, 95%, 65%, 0.10)`;
          ctx.beginPath();
          ctx.moveTo(-8, 5);
          ctx.lineTo(-14, 22);
          ctx.lineTo(14, 22);
          ctx.lineTo(8, 5);
          ctx.closePath();
          ctx.fill();
        } else if (s.kind === 2) {
          ctx.fillStyle = "#cccccc";
          ctx.fillRect(-3, -2, 6, 4);
          ctx.fillStyle = hullMid;
          ctx.fillRect(-12, -3, 7, 6);
          ctx.fillRect(5, -3, 7, 6);
          ctx.strokeStyle = hullLight;
          ctx.strokeRect(-12, -3, 7, 6);
          ctx.strokeRect(5, -3, 7, 6);
          ctx.fillStyle = accentLight;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = hullLight;
          ctx.beginPath();
          ctx.moveTo(14, 0);
          ctx.lineTo(-8, -4);
          ctx.lineTo(-8, 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = hullDark;
          ctx.fillRect(-8, -4, 4, 8);
          ctx.fillStyle = accentLight;
          ctx.beginPath();
          ctx.arc(4, 0, 1.6, 0, Math.PI * 2);
          ctx.fill();
          const flick = Math.sin(now * 0.05) * 0.3 + 0.7;
          ctx.fillStyle = `hsla(${s.hue}, 95%, 70%, ${flick})`;
          ctx.beginPath();
          ctx.moveTo(-8, -3);
          ctx.lineTo(-16 - flick * 5, 0);
          ctx.lineTo(-8, 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      };
      const drawPlasma = (p, now) => {
        const age = now - p.born;
        const fade = age < 200 ? age / 200 : age > p.life - 300 ? (p.life - age) / 300 : 1;
        const a = Math.max(0, Math.min(1, fade));
        p.trail = p.trail || [];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 12) p.trail.shift();
        for (let i = 0; i < p.trail.length - 1; i++) {
          const t1 = p.trail[i], t2 = p.trail[i + 1];
          const ta = i / p.trail.length * a;
          ctx.strokeStyle = `hsla(${p.hue}, 100%, 70%, ${ta})`;
          ctx.lineWidth = 3 + i / p.trail.length * 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(t1.x, t1.y);
          ctx.lineTo(t2.x, t2.y);
          ctx.stroke();
        }
        ctx.shadowBlur = 22;
        ctx.shadowColor = `hsl(${p.hue}, 100%, 65%)`;
        ctx.fillStyle = `hsla(${p.hue}, 100%, 95%, ${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${a * 0.8})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (Math.random() < 0.3) {
          ctx.fillStyle = `hsla(${p.hue}, 100%, 80%, ${a * 0.7})`;
          const sx = p.x + (Math.random() - 0.5) * 8;
          const sy = p.y + (Math.random() - 0.5) * 8;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      const drawFlash = (f, now) => {
        const age = now - f.born;
        const t = age / f.life;
        if (t > 1) return;
        const r = 20 * (1 - t);
        const a = (1 - t) * 0.9;
        const grd = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        grd.addColorStop(0, `hsla(50, 100%, 95%, ${a})`);
        grd.addColorStop(0.4, `hsla(${f.hue}, 100%, 70%, ${a * 0.7})`);
        grd.addColorStop(1, `hsla(${f.hue}, 100%, 60%, 0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
      };
      const drawDebris = (d, now) => {
        const age = now - d.born;
        const t = age / d.life;
        if (t > 1) return;
        const a = 1 - t;
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.fillStyle = `hsla(${d.hue}, 90%, 65%, ${a})`;
        ctx.shadowBlur = 6;
        ctx.shadowColor = `hsl(${d.hue}, 100%, 60%)`;
        ctx.fillRect(-d.size, -d.size * 0.4, d.size * 2, d.size * 0.8);
        ctx.shadowBlur = 0;
        ctx.restore();
      };
      const drawExplosion = (e, now) => {
        const age = now - e.born;
        const t = age / e.life;
        if (t > 1) return;
        const maxR = e.big ? 140 : 60;
        const r = 8 + t * maxR;
        const a = (1 - t) * 0.9;
        const grd = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
        grd.addColorStop(0, `hsla(50, 100%, 95%, ${a})`);
        grd.addColorStop(0.2, `hsla(40, 100%, 75%, ${a * 0.9})`);
        grd.addColorStop(0.5, `hsla(${e.hue}, 100%, 60%, ${a * 0.6})`);
        grd.addColorStop(1, `hsla(${e.hue}, 100%, 40%, 0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
        ctx.fill();
        const rings = e.big ? 3 : 1;
        for (let i = 0; i < rings; i++) {
          const rt = Math.max(0, t - i * 0.15);
          if (rt > 1) continue;
          const rr = (8 + rt * maxR) * 0.9;
          ctx.strokeStyle = `hsla(${e.hue}, 100%, 80%, ${(1 - rt) * 0.6})`;
          ctx.lineWidth = 2 - i * 0.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (e.big && t < 0.4) {
          const fa = (0.4 - t) / 0.4;
          ctx.strokeStyle = `hsla(50, 100%, 95%, ${fa})`;
          ctx.lineWidth = 3;
          ctx.shadowBlur = 16;
          ctx.shadowColor = `hsl(${e.hue}, 100%, 70%)`;
          ctx.beginPath();
          ctx.moveTo(e.x - maxR, e.y);
          ctx.lineTo(e.x + maxR, e.y);
          ctx.moveTo(e.x, e.y - maxR);
          ctx.lineTo(e.x, e.y + maxR);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      };
      const onSpinStart = () => {
        spinBoostRef.current.active = true;
        spinBoostRef.current.boost = 1;
      };
      const onSpinStop = () => {
        spinBoostRef.current.active = false;
      };
      window.addEventListener("wheel:spin-start", onSpinStart);
      window.addEventListener("wheel:spin-stop", onSpinStop);
      let nextComet = performance.now() + 2e3;
      let nextShip = performance.now() + 3e3;
      let last = performance.now();
      const tick = (now) => {
        if (now - lastFrame < (isTouch ? 42 : 28)) {
          raf = requestAnimationFrame(tick);
          return;
        }
        lastFrame = now;
        const dt = now - last;
        last = now;
        const sb = spinBoostRef.current;
        if (!sb.active && sb.boost > 0) {
          sb.boost = Math.max(0, sb.boost - dt * 55e-5);
        }
        const w = canvas.width / dpr, h = canvas.height / dpr;
        ctx.fillStyle = "#02040d";
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "screen";
        stateRef.current.nebulas.forEach((n) => drawNebula(n, now));
        ctx.globalCompositeOperation = "source-over";
        stateRef.current.stars.forEach((s) => drawStar(s, now, dt));
        if (now > nextComet) {
          spawnComet(w, h);
          nextComet = now + rand(2500, 7e3);
        }
        stateRef.current.comets = stateRef.current.comets.filter((c) => {
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          const age = now - c.born;
          drawComet(c, now);
          return age < c.life && c.x > -100 && c.x < w + 100;
        });
        if (showShips) {
          if (now > nextShip) {
            spawnShip(w, h);
            nextShip = now + rand(2500, 5500);
          }
          const ships = stateRef.current.ships;
          ships.forEach((s) => {
            if (now > s.nextTurn) {
              const a = Math.random() * Math.PI * 2;
              const sp = rand(0.025, 0.07);
              s.targetVx = Math.cos(a) * sp;
              s.targetVy = Math.sin(a) * sp;
              s.nextTurn = now + rand(500, 1800);
            }
            s.vx += (s.targetVx - s.vx) * 0.02;
            s.vy += (s.targetVy - s.vy) * 0.02;
            s.vy += Math.sin((now - s.born) * 1e-3 * s.sway + s.swayPhase) * 15e-4;
            if (now > s.nextShot) {
              const enemies = ships.filter((o) => o !== s && o.team !== s.team && o.hp > 0);
              if (enemies.length) {
                const target = enemies[Math.floor(Math.random() * enemies.length)];
                const dist = Math.hypot(target.x - s.x, target.y - s.y);
                if (dist < Math.min(w, h) * 0.8) {
                  spawnPlasma(s, target, now);
                  if (Math.random() < 0.4) {
                    setTimeout(() => spawnPlasma(s, target, performance.now()), 120);
                  }
                }
              }
              s.nextShot = now + rand(700, 2200);
            }
          });
          stateRef.current.ships = ships.filter((s) => {
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            if (s.x < 60 && s.targetVx < 0) s.targetVx = Math.abs(s.targetVx);
            if (s.x > w - 60 && s.targetVx > 0) s.targetVx = -Math.abs(s.targetVx);
            if (s.y < 60 && s.targetVy < 0) s.targetVy = Math.abs(s.targetVy);
            if (s.y > h - 60 && s.targetVy > 0) s.targetVy = -Math.abs(s.targetVy);
            drawShip(s, now);
            return s.hp > 0 && s.x > -400 && s.x < w + 400 && s.y > -400 && s.y < h + 400;
          });
        }
        stateRef.current.flashes = (stateRef.current.flashes || []).filter((f) => {
          drawFlash(f, now);
          return now - f.born < f.life;
        });
        stateRef.current.plasma = (stateRef.current.plasma || []).filter((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const age = now - p.born;
          const hitTarget = stateRef.current.ships.find((s) => s.id === p.targetId);
          if (hitTarget && Math.hypot(p.x - hitTarget.x, p.y - hitTarget.y) < 22 * hitTarget.scale * 0.4) {
            spawnExplosion(p.x, p.y, p.hue, now, false);
            hitTarget.hp -= 1;
            if (hitTarget.hp <= 0) {
              spawnExplosion(hitTarget.x, hitTarget.y, hitTarget.hue, now, true);
              for (let k = 0; k < 4; k++) {
                setTimeout(() => {
                  spawnExplosion(
                    hitTarget.x + (Math.random() - 0.5) * 50,
                    hitTarget.y + (Math.random() - 0.5) * 50,
                    hitTarget.hue,
                    performance.now(),
                    false
                  );
                }, 80 + k * 100);
              }
            }
            return false;
          }
          drawPlasma(p, now);
          return age < p.life && p.x > -50 && p.x < w + 50 && p.y > -50 && p.y < h + 50;
        });
        stateRef.current.debris = (stateRef.current.debris || []).filter((d) => {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vx *= 0.992;
          d.vy *= 0.992;
          d.rot += d.spin * dt;
          drawDebris(d, now);
          return now - d.born < d.life;
        });
        stateRef.current.explosions = (stateRef.current.explosions || []).filter((e) => {
          drawExplosion(e, now);
          return now - e.born < e.life;
        });
        raf = requestAnimationFrame(tick);
      };
      resize();
      window.addEventListener("resize", resize);
      raf = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("wheel:spin-start", onSpinStart);
        window.removeEventListener("wheel:spin-stop", onSpinStop);
      };
    }, [density, showShips]);
    return /* @__PURE__ */ React.createElement(
      "canvas",
      {
        ref: canvasRef,
        style: {
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 0,
          pointerEvents: "none"
        }
      }
    );
  }
  window.SpaceBackground = SpaceBackground;
})();

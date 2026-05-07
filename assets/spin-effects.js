(() => {
  const { useEffect, useState, useRef } = React;
  function isTouchDevice() {
    return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }
  function CoinShower({ trigger }) {
    const [coins, setCoins] = useState([]);
    useEffect(() => {
      if (!trigger) return;
      const w = window.innerWidth, h = window.innerHeight;
      const lite = isTouchDevice();
      const next = Array.from({ length: lite ? 34 : 70 }, (_, i) => ({
        id: trigger + ":" + i,
        x: Math.random() * w,
        delay: Math.random() * 1200,
        dur: lite ? 1900 + Math.random() * 1200 : 2200 + Math.random() * 1800,
        size: lite ? 14 + Math.random() * 14 : 18 + Math.random() * 22,
        drift: (Math.random() - 0.5) * (lite ? 150 : 240),
        rot: Math.random() * 720 - 360,
        hueShift: (Math.random() - 0.5) * 30
      }));
      setCoins(next);
      const t = setTimeout(() => setCoins([]), lite ? 3400 : 4500);
      return () => clearTimeout(t);
    }, [trigger]);
    return /* @__PURE__ */ React.createElement("div", { style: {
      position: "fixed",
      inset: 0,
      pointerEvents: "none",
      zIndex: 50,
      overflow: "hidden"
    } }, /* @__PURE__ */ React.createElement("style", null, `
        @keyframes coin-fall {
          0%   { transform: translate(0, -25vh) rotate(0deg); opacity: 1; }
          100% { transform: translate(var(--cx), 115vh) rotate(var(--cr)); opacity: 1; }
        }
        @keyframes coin-spin {
          0%   { transform: rotateY(0deg); }
          100% { transform: rotateY(360deg); }
        }
      `), coins.map((c) => /* @__PURE__ */ React.createElement("div", { key: c.id, style: {
      position: "absolute",
      left: c.x,
      top: 0,
      width: c.size,
      height: c.size,
      animation: `coin-fall ${c.dur}ms ${c.delay}ms cubic-bezier(.4,.05,.6,1) both`,
      ["--cx"]: `${c.drift}px`,
      ["--cr"]: `${c.rot}deg`
    } }, /* @__PURE__ */ React.createElement("div", { style: {
      width: "100%",
      height: "100%",
      borderRadius: "50%",
      background: `radial-gradient(circle at 35% 30%,
              hsl(${48 + c.hueShift}, 95%, 75%),
              hsl(${42 + c.hueShift}, 95%, 55%) 55%,
              hsl(${36 + c.hueShift}, 90%, 38%))`,
      boxShadow: `0 0 8px hsl(${42 + c.hueShift}, 95%, 60%), inset 0 -3px 6px #00000055, inset 0 2px 4px #ffffff77`,
      border: `2px solid hsl(${36 + c.hueShift}, 90%, 32%)`,
      animation: `coin-spin ${600 + Math.random() * 600}ms linear infinite`,
      display: "grid",
      placeItems: "center",
      color: "hsl(36, 80%, 25%)",
      fontWeight: 900,
      fontSize: c.size * 0.55,
      fontFamily: "serif"
    } }, "$"))));
  }
  function genLightPath(x1, y1, x2, y2, roughness, depth) {
    if (depth === 0) return [[x1, y1], [x2, y2]];
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * roughness;
    const my = (y1 + y2) / 2 + (Math.random() - 0.5) * roughness * 0.4;
    const left = genLightPath(x1, y1, mx, my, roughness * 0.58, depth - 1);
    const right = genLightPath(mx, my, x2, y2, roughness * 0.58, depth - 1);
    return [...left.slice(0, -1), ...right];
  }
  function ptsToD(pts) {
    return "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L");
  }
  function LightningStrokes({ trigger, count = 3 }) {
    const [bolts, setBolts] = useState([]);
    useEffect(() => {
      if (!trigger) return;
      const lite = isTouchDevice();
      const depth = lite ? 4 : 6;
      const make = () => {
        const w = window.innerWidth, h = window.innerHeight;
        const sx = w * 0.1 + Math.random() * w * 0.8;
        const sy = -10;
        const ex = sx + (Math.random() - 0.5) * w * 0.55;
        const ey = h * (0.38 + Math.random() * 0.48);
        const roughness = w * 0.18;
        const pts = genLightPath(sx, sy, ex, ey, roughness, depth);
        const splitTop = Math.floor(pts.length * 0.4);
        const topPts = pts.slice(0, splitTop + 1);
        const splitTip = Math.floor(pts.length * 0.15);
        const tipPts = pts.slice(0, splitTip + 1);
        const branchCount = lite ? Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);
        const branches = Array.from({ length: branchCount }, () => {
          const forkIdx = Math.floor(pts.length * (0.35 + Math.random() * 0.35));
          const [fx, fy] = pts[forkIdx];
          const bex = fx + (Math.random() - 0.5) * w * 0.35;
          const bey = fy + h * (0.12 + Math.random() * 0.22);
          const bpts = genLightPath(fx, fy, bex, bey, roughness * 0.45, depth - 1);
          return { d: ptsToD(bpts) };
        });
        const scale = lite ? Math.max(1.5, Math.min(2.6, 560 / w)) : 1;
        return {
          id: trigger + ":" + Math.random(),
          mainD: ptsToD(pts),
          topD: ptsToD(topPts),
          tipD: ptsToD(tipPts),
          branches,
          ex,
          ey,
          delay: Math.random() * 260,
          lite,
          scale
        };
      };
      const next = Array.from({ length: lite ? Math.min(2, count) : count }, make);
      setBolts(next);
      const t = setTimeout(() => setBolts([]), lite ? 1900 : 2400);
      return () => clearTimeout(t);
    }, [trigger, count]);
    return /* @__PURE__ */ React.createElement("svg", { style: {
      position: "fixed",
      inset: 0,
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: 30
    } }, /* @__PURE__ */ React.createElement("style", null, `
        @keyframes bolt-flash {
          0%    { opacity: 0; }
          6%    { opacity: 1; }
          14%   { opacity: 0.08; }
          22%   { opacity: 1; }
          31%   { opacity: 0.12; }
          42%   { opacity: 0.95; }
          52%   { opacity: 0.06; }
          63%   { opacity: 1; }
          74%   { opacity: 0.15; }
          84%   { opacity: 0.85; }
          100%  { opacity: 0; }
        }
        @keyframes bolt-sky {
          0%,100% { opacity: 0; }
          15% { opacity: 0.45; }
          50% { opacity: 0.15; }
          75% { opacity: 0.35; }
        }
        @keyframes bolt-impact {
          0%   { opacity: 0; transform: scale(0); }
          12%  { opacity: 1;  transform: scale(1); }
          55%  { opacity: 0.6; transform: scale(1.6); }
          100% { opacity: 0;  transform: scale(2.2); }
        }
      `), /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("filter", { id: "bolt-glow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "5" }), /* @__PURE__ */ React.createElement("feMerge", null, /* @__PURE__ */ React.createElement("feMergeNode", null), /* @__PURE__ */ React.createElement("feMergeNode", { in: "SourceGraphic" }))), /* @__PURE__ */ React.createElement("filter", { id: "bolt-glow-far", x: "-50%", y: "-50%", width: "200%", height: "200%" }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "14" })), /* @__PURE__ */ React.createElement("filter", { id: "bolt-glow-branch", x: "-50%", y: "-50%", width: "200%", height: "200%" }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "4" }), /* @__PURE__ */ React.createElement("feMerge", null, /* @__PURE__ */ React.createElement("feMergeNode", null), /* @__PURE__ */ React.createElement("feMergeNode", { in: "SourceGraphic" }))), /* @__PURE__ */ React.createElement("filter", { id: "bolt-impact-blur", x: "-80%", y: "-80%", width: "260%", height: "260%" }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "8" }))), bolts[0] && /* @__PURE__ */ React.createElement(
      "rect",
      {
        x: "0",
        y: "0",
        width: "100%",
        height: "100%",
        fill: "rgba(160,210,255,0.20)",
        style: { animation: "bolt-sky 800ms ease-out forwards", opacity: 0 }
      }
    ), bolts.map((b) => /* @__PURE__ */ React.createElement("g", { key: b.id, style: {
      animation: `bolt-flash 1600ms ${b.delay}ms ease-out forwards`,
      opacity: 0
    } }, /* @__PURE__ */ React.createElement(
      "path",
      {
        d: b.mainD,
        stroke: "#1a4dcc",
        strokeWidth: b.lite ? 12 * b.scale : 18,
        fill: "none",
        opacity: "0.4",
        filter: "url(#bolt-glow-far)"
      }
    ), /* @__PURE__ */ React.createElement(
      "path",
      {
        d: b.mainD,
        stroke: "#55c8ff",
        strokeWidth: 7 * b.scale,
        fill: "none",
        opacity: "0.75",
        filter: "url(#bolt-glow)"
      }
    ), /* @__PURE__ */ React.createElement(
      "path",
      {
        d: b.mainD,
        stroke: "#c0e8ff",
        strokeWidth: 2.2 * b.scale,
        fill: "none",
        filter: "url(#bolt-glow)"
      }
    ), /* @__PURE__ */ React.createElement(
      "path",
      {
        d: b.mainD,
        stroke: "#ffffff",
        strokeWidth: 0.9 * b.scale,
        fill: "none"
      }
    ), b.branches.map((br, i) => /* @__PURE__ */ React.createElement("g", { key: i }, /* @__PURE__ */ React.createElement(
      "path",
      {
        d: br.d,
        stroke: "#88aaff",
        strokeWidth: 7 * b.scale,
        fill: "none",
        opacity: "0.55",
        filter: "url(#bolt-glow-branch)"
      }
    ), /* @__PURE__ */ React.createElement(
      "path",
      {
        d: br.d,
        stroke: "#ddeeff",
        strokeWidth: 1.8 * b.scale,
        fill: "none",
        opacity: "0.9"
      }
    ))), /* @__PURE__ */ React.createElement(
      "path",
      {
        d: b.topD,
        stroke: "#b090ff",
        strokeWidth: 8 * b.scale,
        fill: "none",
        opacity: "0.6",
        filter: "url(#bolt-glow)"
      }
    ), /* @__PURE__ */ React.createElement(
      "path",
      {
        d: b.tipD,
        stroke: "#ffffff",
        strokeWidth: 2.5 * b.scale,
        fill: "none",
        opacity: "0.95",
        filter: "url(#bolt-glow)"
      }
    ), /* @__PURE__ */ React.createElement(
      "circle",
      {
        cx: b.ex,
        cy: b.ey,
        r: "28",
        fill: "rgba(120,200,255,0.35)",
        filter: "url(#bolt-impact-blur)",
        style: {
          animation: `bolt-impact 700ms ${b.delay}ms ease-out forwards`,
          opacity: 0,
          transformOrigin: `${b.ex}px ${b.ey}px`
        }
      }
    ), /* @__PURE__ */ React.createElement(
      "circle",
      {
        cx: b.ex,
        cy: b.ey,
        r: "10",
        fill: "rgba(255,255,255,0.9)",
        filter: "url(#bolt-glow)",
        style: {
          animation: `bolt-impact 500ms ${b.delay}ms ease-out forwards`,
          opacity: 0,
          transformOrigin: `${b.ex}px ${b.ey}px`
        }
      }
    ))));
  }
  function SoundPulseRings({ trigger, color = "#5ec8ff", center }) {
    const [rings, setRings] = useState([]);
    useEffect(() => {
      if (!trigger) return;
      const lite = isTouchDevice();
      setRings(Array.from({ length: lite ? 1 : 3 }, (_, i) => ({ id: trigger + ":" + i, delay: i * 220 })));
      const t = setTimeout(() => setRings([]), lite ? 1500 : 2200);
      return () => clearTimeout(t);
    }, [trigger]);
    const cx = center && center.x;
    const cy = center && center.y;
    return /* @__PURE__ */ React.createElement("div", { style: {
      position: "fixed",
      inset: 0,
      pointerEvents: "none",
      zIndex: 25
    } }, /* @__PURE__ */ React.createElement("style", null, `
        @keyframes pulse-ring {
          0%   { transform: translate(-50%, -50%) scale(.2); opacity: .9; }
          100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
        }
      `), rings.map((r) => /* @__PURE__ */ React.createElement("div", { key: r.id, style: {
      position: "absolute",
      left: cx != null ? cx : "50%",
      top: cy != null ? cy : "50%",
      width: isTouchDevice() ? 280 : 400,
      height: isTouchDevice() ? 280 : 400,
      border: `3px solid ${color}`,
      borderRadius: "50%",
      boxShadow: `0 0 24px ${color}77, inset 0 0 24px ${color}33`,
      animation: `pulse-ring 1500ms ${r.delay}ms ease-out forwards`,
      opacity: 0
    } })));
  }
  function SpinEffects({ shakeRef, accent = "#5ec8ff" }) {
    const [glow, setGlow] = useState(0);
    const [boltKey, setBoltKey] = useState(null);
    const [pulseKey, setPulseKey] = useState(null);
    const [coinKey, setCoinKey] = useState(null);
    const [pulseCenter, setPulseCenter] = useState(null);
    const boltIvRef = useRef(null);
    useEffect(() => {
      const onStart = (e) => {
        const lite = isTouchDevice();
        setGlow((g) => g + 1);
        setBoltKey(Date.now());
        setPulseKey(Date.now());
        if (e && e.detail && e.detail.center) setPulseCenter(e.detail.center);
        if (shakeRef && shakeRef.current) {
          const el = shakeRef.current;
          el.style.animation = "none";
          void el.offsetWidth;
          el.style.animation = lite ? "screen-shake-lite 580ms cubic-bezier(.36,.07,.19,.97)" : "screen-shake 900ms cubic-bezier(.36,.07,.19,.97)";
        }
        if (boltIvRef.current) {
          clearInterval(boltIvRef.current);
          boltIvRef.current = null;
        }
        let i = 0;
        boltIvRef.current = setInterval(() => {
          setBoltKey(Date.now() + Math.random());
          i++;
          if (i > (lite ? 4 : 14)) {
            clearInterval(boltIvRef.current);
            boltIvRef.current = null;
          }
        }, lite ? 860 : 480);
      };
      const onStop = (e) => {
        const lite = isTouchDevice();
        setCoinKey(Date.now());
        setPulseKey(Date.now() + 1);
        if (e && e.detail && e.detail.center) setPulseCenter(e.detail.center);
        if (shakeRef && shakeRef.current) {
          const el = shakeRef.current;
          el.style.animation = "none";
          void el.offsetWidth;
          el.style.animation = lite ? "screen-shake-lite 480ms cubic-bezier(.36,.07,.19,.97)" : "screen-shake 700ms cubic-bezier(.36,.07,.19,.97)";
        }
      };
      window.addEventListener("wheel:spin-start", onStart);
      window.addEventListener("wheel:spin-stop", onStop);
      return () => {
        window.removeEventListener("wheel:spin-start", onStart);
        window.removeEventListener("wheel:spin-stop", onStop);
        if (boltIvRef.current) {
          clearInterval(boltIvRef.current);
          boltIvRef.current = null;
        }
      };
    }, [shakeRef]);
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("style", null, `
        @keyframes screen-shake {
          0%,100% { transform: translate(0,0); }
          5%  { transform: translate(-9px, 5px); }
          15% { transform: translate(11px, -7px); }
          25% { transform: translate(-13px, 8px); }
          35% { transform: translate(10px, -5px); }
          45% { transform: translate(-7px, 7px); }
          55% { transform: translate(11px, -9px); }
          65% { transform: translate(-9px, 5px); }
          75% { transform: translate(7px, -7px); }
          85% { transform: translate(-5px, 3px); }
          95% { transform: translate(3px, -2px); }
        }
        @keyframes screen-shake-lite {
          0%,100% { transform: translate(0,0); }
          20% { transform: translate(-3px, 2px); }
          45% { transform: translate(4px, -2px); }
          70% { transform: translate(-2px, 1px); }
        }
        @keyframes glow-flash {
          0%   { opacity: 0; }
          15%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `), glow > 0 && /* @__PURE__ */ React.createElement("div", { key: glow, style: {
      position: "fixed",
      inset: 0,
      background: `radial-gradient(ellipse at center, ${accent}55 0%, ${accent}22 35%, transparent 70%)`,
      mixBlendMode: "screen",
      pointerEvents: "none",
      zIndex: 20,
      animation: "glow-flash 900ms ease-out forwards"
    } }), /* @__PURE__ */ React.createElement(LightningStrokes, { trigger: boltKey, count: 6 }), /* @__PURE__ */ React.createElement(SoundPulseRings, { trigger: pulseKey, color: accent, center: pulseCenter }), /* @__PURE__ */ React.createElement(CoinShower, { trigger: coinKey }));
  }
  window.SpinEffects = SpinEffects;
})();

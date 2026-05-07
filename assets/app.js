(() => {
  const { useState, useMemo, useEffect, useRef } = React;
  const SEGMENTS = [
    { label: "2,000", sub: "\u20AC", icon: "\u{1F381}" },
    { label: "500", sub: "\u20AC", icon: "\u26BD" },
    { label: "1,500", sub: "\u20AC", icon: "\u{1F3C6}" },
    { label: "170", sub: "\u20AC", icon: "\u{1F3B2}" },
    { label: "850", sub: "\u20AC", icon: "1\xD7" },
    { label: "1,350", sub: "\u20AC", icon: "\u{1F48E}" }
  ];
  const PAL = { a: "#1f4dd9", b: "#0a2570", accent: "#5ec8ff", pointer: "#ffd866" };
  const CLICK_URL = "";
  function adClick(url) {
    url = url || CLICK_URL;
    if (!url) return;
    try {
      if (typeof mraid !== "undefined" && mraid.open) {
        mraid.open(url);
        return;
      }
    } catch (_) {
    }
    try {
      if (typeof window.clickTag === "string" && window.clickTag) {
        window.open(window.clickTag, "_blank");
        return;
      }
    } catch (_) {
    }
    window.open(url, "_blank");
  }
  function PopupLightning({ accent }) {
    const [bolts, setBolts] = useState([]);
    useEffect(() => {
      let alive = true;
      const tick = () => {
        if (!alive) return;
        const n = 1 + Math.floor(Math.random() * 2);
        const w = window.innerWidth, h = window.innerHeight;
        const newBolts = Array.from({ length: n }, () => {
          const startX = Math.random() * w;
          const endX = startX + (Math.random() - 0.5) * w * 0.5;
          const endY = h * (0.3 + Math.random() * 0.6);
          const steps = 10;
          const pts = [];
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = startX + (endX - startX) * t + (Math.random() - 0.5) * 50;
            const y = -20 + (endY + 20) * t + (Math.random() - 0.5) * 25;
            pts.push([x, y]);
          }
          return { id: Math.random(), d: "M" + pts.map((p) => p.join(",")).join(" L") };
        });
        setBolts(newBolts);
        setTimeout(() => alive && setBolts([]), 500);
        setTimeout(tick, 2400 + Math.random() * 3500);
      };
      setTimeout(tick, 800);
      return () => {
        alive = false;
      };
    }, []);
    return /* @__PURE__ */ React.createElement("svg", { style: {
      position: "fixed",
      inset: 0,
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: 999
    } }, /* @__PURE__ */ React.createElement("style", null, `
        @keyframes pup-bolt-flash {
          0%,100% { opacity: 0; }
          15% { opacity: 0.9; }
          30% { opacity: 0.3; }
          45% { opacity: 0.7; }
          60% { opacity: 0; }
        }
      `), /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("filter", { id: "pup-bolt-glow" }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "2.5" }), /* @__PURE__ */ React.createElement("feMerge", null, /* @__PURE__ */ React.createElement("feMergeNode", null), /* @__PURE__ */ React.createElement("feMergeNode", { in: "SourceGraphic" })))), bolts.map((b) => /* @__PURE__ */ React.createElement("g", { key: b.id, style: {
      animation: `pup-bolt-flash 500ms ease-out forwards`,
      opacity: 0
    } }, /* @__PURE__ */ React.createElement("path", { d: b.d, stroke: accent, strokeWidth: "5", fill: "none", opacity: "0.5", filter: "url(#pup-bolt-glow)" }), /* @__PURE__ */ React.createElement("path", { d: b.d, stroke: "#ffffff", strokeWidth: "1.5", fill: "none", filter: "url(#pup-bolt-glow)" }))));
  }
  function WinnerPopup({ open, onClaim, onClose, accent }) {
    if (!open) return null;
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(PopupLightning, { accent }), /* @__PURE__ */ React.createElement("div", { style: {
      position: "fixed",
      inset: 0,
      background: "radial-gradient(ellipse at center, rgba(8,16,46,.7), rgba(2,4,13,.92))",
      display: "grid",
      placeItems: "center",
      zIndex: 1e3,
      animation: "wp-fade 280ms ease-out",
      backdropFilter: "blur(2px)"
    } }, /* @__PURE__ */ React.createElement("style", null, `
        @keyframes wp-fade { from{opacity:0} to{opacity:1} }
        @keyframes wp-pop {
          0%   { transform: scale(.4) translateY(40px); opacity: 0; }
          55%  { transform: scale(1.08) translateY(-6px); opacity: 1; }
          78%  { transform: scale(.97) translateY(2px); }
          100% { transform: scale(1) translateY(0); }
        }
        @keyframes wp-shine { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes wp-headline-glow {
          0%,100% { text-shadow: 0 0 24px ${accent}, 0 0 48px ${accent}88, 0 4px 0 #00000088; }
          50%     { text-shadow: 0 0 36px ${accent}, 0 0 72px ${accent}, 0 4px 0 #00000088; }
        }
        @keyframes wp-rays { 0%{transform:translate(-50%,-50%) rotate(0)} 100%{transform:translate(-50%,-50%) rotate(360deg)} }
        @keyframes wp-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes wp-confetti-fall {
          0%   { transform: translate(0, 0) rotate(0); opacity: 1; }
          100% { transform: translate(var(--cx), 130vh) rotate(720deg); opacity: 1; }
        }
        @keyframes wp-btn-pulse {
          0%,100% { box-shadow: 0 0 30px ${accent}aa, 0 8px 24px #00000066, inset 0 -4px 12px #00000055, inset 0 2px 8px #ffffff66; }
          50%     { box-shadow: 0 0 60px ${accent}, 0 0 100px ${accent}66, 0 8px 24px #00000066, inset 0 -4px 12px #00000055, inset 0 2px 8px #ffffff88; }
        }
        .wp-claim-btn {
          position: relative;
          padding: 16px 48px;
          border: 3px solid ${accent};
          border-radius: 999px;
          background: linear-gradient(180deg, #ffd866 0%, #f5a623 50%, #c47a0a 100%);
          color: #2a1500;
          font-weight: 900;
          font-size: 20px;
          letter-spacing: 3px;
          text-transform: uppercase;
          font-family: Inter, system-ui, sans-serif;
          cursor: pointer;
          overflow: hidden;
          animation: wp-btn-pulse 2s ease-in-out infinite;
          transform: translateY(0) scale(1);
          transition: transform 180ms cubic-bezier(.2,.9,.3,1.4);
          text-shadow: 0 1px 0 #ffe9a8, 0 -1px 0 #6b3c00;
        }
        .wp-claim-btn::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,.6) 50%, transparent 70%);
          background-size: 200% 100%;
          animation: wp-shine 2.4s linear infinite;
          pointer-events: none;
        }
        .wp-claim-btn:hover { transform: translateY(-3px) scale(1.05); filter: brightness(1.1) saturate(1.1); }
        .wp-claim-btn:active { transform: translateY(2px) scale(0.97); filter: brightness(0.95); }
        .wp-close-x {
          position: absolute; top: 12px; right: 14px;
          width: 32px; height: 32px;
          border-radius: 50%;
          border: 1px solid ${accent}66;
          background: rgba(0,0,0,.4);
          color: #cfe6ff;
          font-size: 18px; line-height: 1;
          cursor: pointer;
          display: grid; place-items: center;
          transition: all 200ms;
          z-index: 2;
        }
        .wp-close-x:hover { background: ${accent}33; border-color: ${accent}; color: #fff; }
      `), /* @__PURE__ */ React.createElement("div", { style: {
      position: "absolute",
      left: "50%",
      top: "50%",
      width: "200%",
      height: "200%",
      background: `conic-gradient(from 0deg,
          transparent 0deg, ${accent}22 8deg, transparent 16deg,
          transparent 30deg, ${accent}22 38deg, transparent 46deg,
          transparent 60deg, ${accent}33 68deg, transparent 76deg,
          transparent 90deg, ${accent}22 98deg, transparent 106deg,
          transparent 120deg, ${accent}22 128deg, transparent 136deg,
          transparent 150deg, ${accent}33 158deg, transparent 166deg,
          transparent 180deg, ${accent}22 188deg, transparent 196deg,
          transparent 210deg, ${accent}22 218deg, transparent 226deg,
          transparent 240deg, ${accent}33 248deg, transparent 256deg,
          transparent 270deg, ${accent}22 278deg, transparent 286deg,
          transparent 300deg, ${accent}22 308deg, transparent 316deg,
          transparent 330deg, ${accent}33 338deg, transparent 346deg)`,
      animation: "wp-rays 28s linear infinite",
      opacity: 0.7,
      pointerEvents: "none"
    } }), /* @__PURE__ */ React.createElement("div", { style: {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      overflow: "hidden"
    } }, Array.from({ length: 50 }).map((_, i) => {
      const colors = [accent, "#ffd866", "#ff7ad9", "#5fe8a8", "#ffffff"];
      return /* @__PURE__ */ React.createElement("span", { key: i, style: {
        position: "absolute",
        left: `${Math.random() * 100}%`,
        top: "-20vh",
        width: 8 + Math.random() * 6,
        height: 14 + Math.random() * 8,
        background: colors[i % colors.length],
        boxShadow: `0 0 8px ${colors[i % colors.length]}`,
        ["--cx"]: `${(Math.random() - 0.5) * 300}px`,
        animation: `wp-confetti-fall ${2400 + Math.random() * 2200}ms ${Math.random() * 1500}ms linear infinite`
      } });
    })), /* @__PURE__ */ React.createElement("div", { style: {
      position: "relative",
      background: "linear-gradient(180deg, rgba(12,35,99,.95), rgba(5,10,31,.98))",
      border: `3px solid ${accent}`,
      borderRadius: 22,
      padding: "clamp(28px, 6vmin, 56px) clamp(32px, 7vmin, 64px) clamp(28px, 5vmin, 48px)",
      textAlign: "center",
      boxShadow: `0 0 80px ${accent}88, inset 0 0 40px ${accent}22, 0 30px 80px rgba(0,0,0,.6)`,
      animation: "wp-pop 720ms cubic-bezier(.2,.9,.3,1.2)",
      maxWidth: "min(540px, 88%)",
      maxHeight: "88%",
      overflow: "auto"
    } }, /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: "clamp(48px, 9vmin, 72px)",
      lineHeight: 1,
      marginBottom: 4,
      animation: "wp-bob 2s ease-in-out infinite",
      filter: `drop-shadow(0 0 20px ${accent})`
    } }, "\u{1F3C6}"), /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: "clamp(12px, 2.2vmin, 18px)",
      letterSpacing: 6,
      color: "#a8d8ff",
      textTransform: "uppercase",
      fontWeight: 700,
      marginBottom: 4
    } }, "Congratulations"), /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: "clamp(40px, 9vmin, 80px)",
      fontWeight: 900,
      color: "#fff",
      letterSpacing: 2,
      lineHeight: 1,
      margin: "6px 0 14px",
      animation: "wp-headline-glow 1.6s ease-in-out infinite",
      fontFamily: "Inter, system-ui, sans-serif"
    } }, "YOU WON!"), /* @__PURE__ */ React.createElement("div", { style: {
      background: `linear-gradient(180deg, ${accent}33, transparent)`,
      border: `1px solid ${accent}66`,
      borderRadius: 14,
      padding: "clamp(14px, 2.5vmin, 20px) clamp(18px, 3vmin, 24px)",
      margin: "0 auto 22px",
      display: "inline-block",
      minWidth: "min(280px, 80%)"
    } }, /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: "clamp(32px, 6vmin, 56px)",
      fontWeight: 900,
      color: "#ffd866",
      letterSpacing: 1,
      lineHeight: 1.1,
      textShadow: `0 0 20px #ffd86688, 0 2px 0 #00000066`
    } }, "\u20AC1,500"), /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: 14,
      fontWeight: 700,
      color: accent,
      letterSpacing: 4,
      marginTop: 4
    } }, "+"), /* @__PURE__ */ React.createElement("div", { style: {
      fontSize: "clamp(20px, 3.4vmin, 30px)",
      fontWeight: 900,
      color: "#fff",
      letterSpacing: 1.5,
      marginTop: 4,
      textShadow: `0 0 16px ${accent}`
    } }, "150 FREE SPINS")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "wp-claim-btn", onClick: onClaim }, "Claim Bonus")))));
  }
  function App() {
    const [showWinner, setShowWinner] = useState(false);
    const [viewport, setViewport] = useState(() => ({
      w: window.innerWidth || 390,
      h: window.innerHeight || 844
    }));
    const shakeRef = useRef(null);
    useEffect(() => {
      const onResize = () => setViewport({
        w: window.innerWidth || 390,
        h: window.innerHeight || 844
      });
      window.addEventListener("resize", onResize);
      window.addEventListener("orientationchange", onResize);
      return () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("orientationchange", onResize);
      };
    }, []);
    const isLandscape = viewport.w > viewport.h;
    const compact = isLandscape || viewport.h < 620 || viewport.w < 360;
    const frameAspect = 900 / 675;
    const ctaOffset = Math.round(Math.max(compact ? 12 : 18, Math.min(54, viewport.h * (isLandscape ? 0.035 : 0.04))));
    const ctaReserve = compact ? 110 : 132;
    const hPad = viewport.w <= 360 ? 10 : Math.min(16, Math.max(8, viewport.w * 0.03));
    const frameWidth = Math.round(Math.min(
      760,
      isLandscape ? viewport.w * 0.92 : viewport.w - hPad * 2,
      Math.max(220, (viewport.h - ctaReserve) * frameAspect)
    ));
    const frameHeight = Math.round(frameWidth / frameAspect);
    const wheelSize = Math.round(frameWidth * 0.5);
    const holeX = 50;
    const holeY = 48.6;
    const handleResult = () => {
      setTimeout(() => setShowWinner(true), 900);
    };
    const handleClaim = () => {
      adClick();
    };
    return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("style", null, `
      @keyframes heroEnergyGlow {
        0%, 100% {
          opacity: 0.76;
        }
        50% {
          opacity: 0.98;
        }
      }
    `), /* @__PURE__ */ React.createElement(SpaceBackground, { density: 0.72, showShips: false }), /* @__PURE__ */ React.createElement(SpinEffects, { shakeRef, accent: PAL.accent }), /* @__PURE__ */ React.createElement("div", { className: "ad-stage" }, /* @__PURE__ */ React.createElement("div", { ref: shakeRef, style: { position: "relative", zIndex: 2, width: "100%", maxWidth: 760 } }, /* @__PURE__ */ React.createElement("div", { style: {
      position: "relative",
      left: "50%",
      width: frameWidth,
      height: frameHeight,
      transform: "translateX(-50%)"
    } }, /* @__PURE__ */ React.createElement(
      "img",
      {
        src: "assets/hero-frame.webp",
        alt: "",
        style: {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          pointerEvents: "none",
          zIndex: 1,
          filter: `drop-shadow(0 0 42px ${PAL.accent}aa) drop-shadow(0 0 82px ${PAL.accent}44)`,
          animation: "heroEnergyGlow 2.4s ease-in-out infinite",
          willChange: "opacity, transform"
        }
      }
    ), /* @__PURE__ */ React.createElement("div", { style: {
      position: "absolute",
      left: `${holeX}%`,
      top: `${holeY}%`,
      width: wheelSize,
      height: wheelSize,
      transform: "translate(-50%, -50%)",
      zIndex: 2
    } }, /* @__PURE__ */ React.createElement(
      PrizeWheel,
      {
        segments: SEGMENTS,
        palette: [PAL.a, PAL.b],
        accent: PAL.accent,
        pointer: PAL.pointer,
        centerLabel: "SPIN",
        size: wheelSize,
        showLights: false,
        spinDuration: 5200,
        forcedIndex: 2,
        onResult: handleResult
      }
    )), /* @__PURE__ */ React.createElement(
      "img",
      {
        src: "assets/hero-frame.webp",
        alt: "",
        style: {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          pointerEvents: "none",
          zIndex: 3
        }
      }
    )), /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => adClick(),
        style: {
          margin: `${ctaOffset}px auto 0`,
          maxWidth: compact ? 430 : 500,
          padding: compact ? "10px 16px" : "14px 22px",
          textAlign: "center",
          background: "linear-gradient(180deg, rgba(12,35,99,.6), rgba(5,10,31,.6))",
          border: `2px solid ${PAL.accent}`,
          borderRadius: 16,
          boxShadow: `0 0 30px ${PAL.accent}55`,
          cursor: "pointer"
        }
      },
      /* @__PURE__ */ React.createElement("div", { style: {
        fontSize: compact ? 14 : 18,
        fontWeight: 700,
        color: PAL.accent,
        letterSpacing: 2,
        textShadow: `0 0 12px ${PAL.accent}`
      } }, "SPIN THE WHEEL"),
      /* @__PURE__ */ React.createElement("div", { style: {
        fontSize: compact ? 24 : 30,
        fontWeight: 900,
        color: "#fff",
        letterSpacing: 1.5,
        marginTop: 4,
        textShadow: `0 0 16px ${PAL.accent}`
      } }, "GET BONUSES!")
    ), /* @__PURE__ */ React.createElement(
      WinnerPopup,
      {
        open: showWinner,
        accent: PAL.accent,
        onClaim: handleClaim,
        onClose: () => setShowWinner(false)
      }
    ))));
  }
  ReactDOM.createRoot(document.getElementById("app")).render(/* @__PURE__ */ React.createElement(App, null));
})();

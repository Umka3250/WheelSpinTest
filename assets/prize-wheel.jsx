/* PrizeWheel — flexible spin-to-win component
 *
 * Props:
 *   segments:    [{ label, sub?, icon? }]      — 4..12 entries
 *   palette:     [colorA, colorB]              — alternating slice fills
 *   accent:      string                         — rim/glow color
 *   pointer:     string                         — pointer color
 *   centerLabel: string                         — text on hub button
 *   onResult:    (segment, index) => void
 *   size:        number (px)                   — wheel diameter
 *   bulbs:       number                         — count of rim lights
 *   showLights:  boolean
 *
 * Public-ish: exposes window.__spinWheel(targetIndex?) for demo controls.
 */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ---------- helpers ---------- */
function polar(cx, cy, r, angDeg) {
  const a = (angDeg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arcPath(cx, cy, r, startAng, endAng) {
  const [x1, y1] = polar(cx, cy, r, startAng);
  const [x2, y2] = polar(cx, cy, r, endAng);
  const large = endAng - startAng > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}
function mix(a, b, t) {
  // simple hex mix
  const pa = a.replace('#','').match(/.{2}/g).map(h=>parseInt(h,16));
  const pb = b.replace('#','').match(/.{2}/g).map(h=>parseInt(h,16));
  const m = pa.map((v,i)=>Math.round(v + (pb[i]-v)*t));
  return '#' + m.map(v=>v.toString(16).padStart(2,'0')).join('');
}

/* ---------- bursting particles on win ---------- */
function ParticleBurst({ trigger, color }) {
  const [parts, setParts] = useState([]);
  useEffect(() => {
    if (trigger == null) return;
    const next = Array.from({ length: 28 }, (_, i) => ({
      id: trigger + ':' + i,
      ang: (i / 28) * Math.PI * 2 + Math.random() * 0.4,
      dist: 120 + Math.random() * 180,
      delay: Math.random() * 80,
      size: 4 + Math.random() * 6,
    }));
    setParts(next);
    const t = setTimeout(() => setParts([]), 1400);
    return () => clearTimeout(t);
  }, [trigger]);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {parts.map(p => (
        <span key={p.id} style={{
          position: 'absolute',
          left: '50%', top: '50%',
          width: p.size, height: p.size,
          borderRadius: '50%',
          background: color,
          boxShadow: `0 0 12px ${color}, 0 0 24px ${color}`,
          transform: 'translate(-50%, -50%)',
          animation: `pw-burst 1100ms ${p.delay}ms cubic-bezier(.2,.7,.2,1) forwards`,
          ['--bx']: `${Math.cos(p.ang) * p.dist}px`,
          ['--by']: `${Math.sin(p.ang) * p.dist}px`,
        }} />
      ))}
    </div>
  );
}

/* ---------- the wheel ---------- */
function PrizeWheel({
  segments,
  palette = ['#1f4dd9', '#0a2570'],
  accent = '#5ec8ff',
  pointer = '#ffd866',
  centerLabel = 'SPIN',
  onResult,
  size = 560,
  bulbs = 24,
  showLights = true,
  spinDuration = 5200,
  forcedIndex = null,
}) {
  const N = segments.length;
  const slice = 360 / N;
  const cx = 250, cy = 250, r = 240;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [burstKey, setBurstKey] = useState(null);
  const [tick, setTick] = useState(0);  // for bulb shimmer animation
  const rotRef = useRef(0);
  const wheelWrapRef = useRef(null);

  // bulb shimmer
  useEffect(() => {
    if (!showLights) {
      return;
    }

    let raf;
    let last = performance.now();
    const loop = (t) => {
      if (t - last > 140) { setTick(x => x + 1); last = t; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [showLights]);

  const spin = useCallback((targetIndex) => {
    if (spinning) return;
    setResult(null);
    setSpinning(true);
    // global event so background/effects can react without coupling
    let center = null;
    if (wheelWrapRef.current) {
      const r = wheelWrapRef.current.getBoundingClientRect();
      center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    window.dispatchEvent(new CustomEvent('wheel:spin-start', { detail: { center } }));

    const idx = (targetIndex != null)
      ? ((targetIndex % N) + N) % N
      : (forcedIndex != null)
        ? ((forcedIndex % N) + N) % N
        : Math.floor(Math.random() * N);

    // pointer is at top (0deg). Segment i center is at i*slice + slice/2.
    // We want the wheel rotation R such that (i*slice + slice/2 + R) % 360 == 0.
    const segCenter = idx * slice + slice / 2;
    const jitter = (Math.random() - 0.5) * (slice * 0.6);
    const baseTurns = 6 + Math.floor(Math.random() * 3); // 6..8 full turns
    const target = rotRef.current + baseTurns * 360
      + ((360 - segCenter - jitter - (rotRef.current % 360)) % 360);

    rotRef.current = target;
    setRotation(target);

    setTimeout(() => {
      setSpinning(false);
      setResult(idx);
      setBurstKey(Date.now());
      let stopCenter = null;
      if (wheelWrapRef.current) {
        const r = wheelWrapRef.current.getBoundingClientRect();
        stopCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
      window.dispatchEvent(new CustomEvent('wheel:spin-stop', { detail: { segment: segments[idx], index: idx, center: stopCenter } }));
      onResult && onResult(segments[idx], idx);
    }, spinDuration + 60);
  }, [N, slice, spinning, segments, onResult, spinDuration]);

  // expose for tweaks panel
  useEffect(() => {
    window.__spinWheel = spin;
    return () => { if (window.__spinWheel === spin) delete window.__spinWheel; };
  }, [spin]);

  const accentSoft = useMemo(()=>mix(accent, '#ffffff', .35), [accent]);
  const accentDeep = useMemo(()=>mix(accent, '#000000', .55), [accent]);

  return (
    <div ref={wheelWrapRef} style={{
      position: 'relative',
      width: size, height: size,
      margin: '0 auto',
    }}>
      <style>{`
        @keyframes pw-burst {
          0%   { transform: translate(-50%,-50%) scale(.4); opacity: 0; }
          15%  { opacity: 1; }
          100% { transform: translate(calc(-50% + var(--bx)), calc(-50% + var(--by))) scale(.2); opacity: 0; }
        }
        @keyframes pw-pulse {
          0%,100% { transform: translate(-50%,-50%) scale(1); opacity: .95; }
          50%     { transform: translate(-50%,-50%) scale(1.05); opacity: 1; }
        }
        @keyframes pw-rim-glow {
          0%,100% { opacity: .42; transform: scale(0.99); filter: blur(8px) brightness(0.95); }
          45%     { opacity: .78; transform: scale(1.055); filter: blur(13px) brightness(1.18); }
        }
        @keyframes pw-rim-glow-2 {
          0%,100% { opacity: .24; transform: scale(1.015); }
          50%     { opacity: .52; transform: scale(1.09); }
        }
        @keyframes pw-pointer-bob {
          0%,100% { transform: translate(-50%, 0) rotate(180deg); }
          50%     { transform: translate(-50%, -3px) rotate(180deg); }
        }
      `}</style>

      {/* outer halo (dynamic pulse) */}
      {false && <div style={{
        position: 'absolute', inset: -size*0.08,
        borderRadius: '50%',
        background: `radial-gradient(circle, transparent 0 51%, ${accent}44 58%, ${accent}22 68%, transparent 78%)`,
        filter: 'blur(10px)',
        animation: 'pw-rim-glow 2.6s ease-in-out infinite',
        transformOrigin: 'center',
        mixBlendMode: 'screen',
      }} />}
      {/* second halo layer — offset rhythm for richer pulse */}
      {false && <div style={{
        position: 'absolute', inset: -size*0.14,
        borderRadius: '50%',
        background: `radial-gradient(circle, transparent 0 50%, ${accent}2f 61%, ${accent}14 73%, transparent 84%)`,
        filter: 'blur(18px)',
        animation: 'pw-rim-glow-2 3.4s ease-in-out infinite',
        transformOrigin: 'center',
        mixBlendMode: 'screen',
      }} />}

      {/* rim with bulbs */}
      <div style={{
        position: 'absolute', inset: 0,
        borderRadius: '50%',
        background: 'transparent',
        boxShadow: 'none',
        padding: 0,
      }}>
        <div style={{
          width: '100%', height: '100%',
          borderRadius: '50%',
          background: 'transparent',
          position: 'relative',
          padding: 0,
          boxSizing: 'border-box',
        }}>
          {/* bulbs */}
          {showLights && Array.from({ length: bulbs }).map((_, i) => {
            const ang = (i / bulbs) * 360;
            const lit = (i + tick) % 2 === 0;
            const [bx, by] = polar(0, 0, size * 0.485, ang);
            return (
              <span key={i} style={{
                position: 'absolute',
                left: `calc(50% + ${bx}px)`,
                top: `calc(50% + ${by}px)`,
                width: size * 0.022, height: size * 0.022,
                marginLeft: -(size * 0.011), marginTop: -(size * 0.011),
                borderRadius: '50%',
                background: lit ? '#fff' : accentSoft,
                boxShadow: lit
                  ? `0 0 10px #fff, 0 0 18px ${accent}`
                  : `0 0 6px ${accent}88`,
                transition: 'background 120ms, box-shadow 120ms',
              }} />
            );
          })}

          {/* the spinning disc */}
          <div style={{
            width: '100%', height: '100%',
            borderRadius: '50%',
            transform: `rotate(${rotation}deg)`,
            willChange: spinning ? 'transform' : 'auto',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transition: spinning
              ? `transform ${spinDuration}ms cubic-bezier(.13,.78,.23,1)`
              : 'none',
            WebkitTransition: spinning
              ? `transform ${spinDuration}ms cubic-bezier(.13,.78,.23,1)`
              : 'none',
            position: 'relative',
            isolation: 'isolate',
          }}>
            <svg viewBox="0 0 500 500" width="100%" height="100%" style={{ display:'block' }}>
              <defs>
                <radialGradient id="pw-slice-a" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor={mix(palette[0], '#ffffff', .15)} />
                  <stop offset="100%" stopColor={palette[0]} />
                </radialGradient>
                <radialGradient id="pw-slice-b" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor={mix(palette[1], '#ffffff', .10)} />
                  <stop offset="100%" stopColor={palette[1]} />
                </radialGradient>
                <filter id="pw-text-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="1.4" result="b" />
                  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              {segments.map((seg, i) => {
                const start = i * slice;
                const end = (i + 1) * slice;
                const fill = i % 2 === 0 ? 'url(#pw-slice-a)' : 'url(#pw-slice-b)';
                const mid = start + slice / 2;
                const isWin = result === i;

                // text along radius
                const [tx, ty] = polar(cx, cy, r * 0.56, mid);
                const [ix, iy] = polar(cx, cy, r * 0.36, mid);

                return (
                  <g key={i}>
                    <path
                      d={arcPath(cx, cy, r, start, end)}
                      fill={fill}
                      stroke={accent}
                      strokeWidth="1.5"
                      style={{
                        filter: isWin ? `drop-shadow(0 0 18px ${accent})` : 'none',
                        transition: 'filter 220ms',
                      }}
                    />
                    {/* highlight band */}
                    <path
                      d={arcPath(cx, cy, r * 0.98, start + 0.4, end - 0.4)}
                      fill="none"
                      stroke={`${accent}33`}
                      strokeWidth="2"
                    />

                    {/* label — single row, "2,000 €" */}
                    <g transform={`translate(${tx} ${ty}) rotate(${mid})`} filter={spinning ? undefined : "url(#pw-text-glow)"}>
                      <text
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontFamily="Inter, system-ui, sans-serif"
                        fontWeight="900"
                        fontSize={N > 8 ? 30 : 38}
                        fill="#ffffff"
                        style={{ letterSpacing: '0.5px' }}
                      >
                        {seg.label}{seg.sub ? ' ' + seg.sub : ''}
                      </text>
                    </g>

                    {/* icon */}
                    {seg.icon && (
                      <g transform={`translate(${ix} ${iy}) rotate(${mid})`}>
                        <text
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={N > 8 ? 44 : 56}
                          fill="#eaf8ff"
                          stroke="rgba(4, 10, 31, 0.55)"
                          strokeWidth="2"
                          paintOrder="stroke fill"
                          style={spinning ? undefined : { filter: `drop-shadow(0 0 8px ${accent})` }}
                          opacity="1"
                        >{seg.icon}</text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* divider rays */}
              {segments.map((_, i) => {
                const ang = i * slice;
                const [x, y] = polar(cx, cy, r, ang);
                return (
                  <line key={i} x1={cx} y1={cy} x2={x} y2={y}
                    stroke={`${accent}aa`} strokeWidth="1.5" />
                );
              })}

              {/* inner ring */}
              <circle cx={cx} cy={cy} r={r * 0.32}
                fill="none" stroke={accent} strokeWidth="2" opacity="0.5" />
            </svg>
          </div>

          {/* center hub / spin button */}
          <button
            onClick={() => spin()}
            disabled={spinning}
            style={{
              position: 'absolute',
              left: '50%', top: '50%',
              transform: 'translate(-50%,-50%)',
              width: size * 0.24, height: size * 0.24,
              borderRadius: '50%',
              border: `3px solid ${accent}`,
              background: `radial-gradient(circle at 35% 30%, ${accentSoft}, ${palette[0]} 55%, ${accentDeep})`,
              color: '#fff',
              fontWeight: 900,
              fontSize: size * 0.06,
              letterSpacing: '2px',
              cursor: spinning ? 'default' : 'pointer',
              boxShadow: `0 0 30px ${accent}, inset 0 4px 16px ${accentSoft}66, inset 0 -8px 16px #00000088`,
              animation: spinning ? 'none' : 'pw-pulse 1.8s ease-in-out infinite',
              fontFamily: 'Inter, system-ui, sans-serif',
              textShadow: `0 0 12px ${accent}, 0 2px 0 #00000044`,
              userSelect: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
              lineHeight: 1,
            }}
          >
            {centerLabel}
          </button>

          {/* particles burst on win */}
          <ParticleBurst trigger={burstKey} color={accent} />
        </div>
      </div>

      {/* pointer at top */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: -size * 0.02,
        width: 0, height: 0,
        transform: 'translate(-50%, 0) rotate(180deg)',
        animation: 'pw-pointer-bob 1.6s ease-in-out infinite',
        filter: `drop-shadow(0 0 12px ${pointer})`,
        zIndex: 5,
      }}>
        <svg width={size * 0.13} height={size * 0.13} viewBox="0 0 60 60"
          style={{ transform: 'translate(-50%, 0)', position:'absolute', left: '50%' }}>
          <defs>
            <linearGradient id="pw-pointer-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={mix(pointer,'#ffffff',.4)} />
              <stop offset="100%" stopColor={pointer} />
            </linearGradient>
          </defs>
          <path d="M30 4 L54 50 L30 40 L6 50 Z"
            fill="url(#pw-pointer-grad)"
            stroke="#fff" strokeWidth="2"
            strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

window.PrizeWheel = PrizeWheel;

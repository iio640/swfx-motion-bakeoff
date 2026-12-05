import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, delayRender, continueRender} from 'remotion';


const Fonts: React.FC = () => {
  const [handle] = React.useState(() => delayRender('cinzel'));
  React.useEffect(() => {
    const face = new FontFace('Cinzel', `url(${staticFile('fonts/Cinzel-VariableFont_wght.ttf')})`, {weight: '400 900'});
    face.load().then((loaded) => { document.fonts.add(loaded); continueRender(handle); })
      .catch((err) => { console.error(err); continueRender(handle); });
  }, [handle]);
  return null;
};

// House style
const BONE = '#E8DFCC';
const CRIMSON = '#9B1C1C';
const INK = '#0B0A09';
const TEAL = '#5E8C8A';
const W = 1920, H = 1080;

// Route in map pixel space (refs/commons/map_brighton_1831.jpg, 3302x1830)
const P: [number, number][] = [
  [1583,1143],[1530,1125],[1515,1000],[1518,860],[1522,775],[1440,735],[1380,640],
  [1344,592],[1203,510],[1100,430],[992,358],[793,264],[641,205],[600,160],
];
// Catmull-Rom to smooth cubic path
const pathD = (() => {
  let d = `M ${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, P.length - 1)];
    const t = 0.18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
})();
// approximate polyline length for dash and head position
const segs = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1]));
const TOTAL = segs.reduce((a, b) => a + b, 0);
const pointAt = (u: number): [number, number] => {
  let dist = u * TOTAL;
  for (let i = 0; i < segs.length; i++) {
    if (dist <= segs[i]) { const k = dist / segs[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; }
    dist -= segs[i];
  }
  return P[P.length - 1];
};
const arcAt = (idx: number) => segs.slice(0, idx).reduce((a, b) => a + b, 0) / TOTAL;

const LABELS = [
  {text: 'DONKEY ROW', at: [1583, 1143], u: 0.0, dx: 26, dy: 34, crimson: true},
  {text: 'MARGARET STREET', at: [1737, 1346], u: 0.0, dx: 26, dy: 10, crimson: false},
  {text: 'THE LEVEL', at: [1478, 640], u: arcAt(6), dx: 40, dy: -10, crimson: false},
  {text: 'HARE AND HOUNDS', at: [1203, 510], u: arcAt(8), dx: 28, dy: -26, crimson: true},
  {text: 'LONDON ROAD', at: [900, 312], u: arcAt(10) + 0.04, dx: 20, dy: 46, crimson: false},
  {text: 'TO PRESTON AND LOVER\u2019S WALK', at: [600, 160], u: 0.97, dx: 30, dy: 70, crimson: true},
];

const ease = Easing.bezier(0.25, 0.1, 0.62, 0.88); // camera never comes to rest inside the shot

export const NightWalk: React.FC<{chapter?: string}> = ({chapter}) => {
  const f = useCurrentFrame();
  const {durationInFrames: D} = useVideoConfig();
  // continuous float camera (no rounding anywhere)
  const k = interpolate(f, [0, D - 1], [0, 1], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = 1.02 + (0.665 - 1.02) * k;
  const cx = 1560 + (1462 - 1560) * k;
  const cy = 1080 + (840 - 1080) * k;
  const tx = W / 2 - cx * s, ty = H / 2 - cy * s;
  const toScreen = (x: number, y: number) => [tx + x * s, ty + y * s];

  const draw = interpolate(f, [Math.round(D * 0.06), Math.round(D * 0.88)], [0, 1], {easing: Easing.bezier(0.35, 0, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const head = pointAt(draw);
  const [hx, hy] = toScreen(head[0], head[1]);

  const cardIn = interpolate(f, [8, 38], [0, 1], {easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const mistX = interpolate(f, [0, D - 1], [-120, 140]);

  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
      <Fonts />
      {/* moving layer: map + ink */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 3302, height: 1830, transformOrigin: '0 0',
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${s})`, willChange: 'transform'}}>
        <Img src={staticFile('map_brighton_1831.jpg')} style={{width: 3302, height: 1830, display: 'block',
          filter: 'sepia(0.55) saturate(0.9) contrast(1.08) brightness(0.86)'}} />
        <svg width={3302} height={1830} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <filter id="bleed" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d" />
              <feGaussianBlur in="d" stdDeviation="2.2" />
            </filter>
          </defs>
          {/* bleed halo under the stroke */}
          <path d={pathD} fill="none" stroke="#5a0d0d" strokeOpacity={0.55} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} filter="url(#bleed)" />
          <path d={pathD} fill="none" stroke={CRIMSON} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
          {/* origin + destination marks */}
          <circle cx={1583} cy={1143} r={13} fill="none" stroke={CRIMSON} strokeWidth={5} />
          <circle cx={1737} cy={1346} r={9} fill="none" stroke="#3b2a20" strokeWidth={4} opacity={0.8} />
          <circle cx={1203} cy={510} r={11} fill="none" stroke={CRIMSON} strokeWidth={4.5}
            opacity={interpolate(draw, [arcAt(8) - 0.02, arcAt(8) + 0.02], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </svg>
      </div>

      {/* ink head glow, screen space float position */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 46, height: 46, borderRadius: 23,
        transform: `translate3d(${hx - 23}px, ${hy - 23}px, 0)`,
        background: 'radial-gradient(circle, rgba(155,28,28,0.95) 0%, rgba(155,28,28,0.35) 40%, rgba(155,28,28,0) 70%)',
        opacity: draw > 0.001 && draw < 0.999 ? 1 : 0}} />


      {/* R04 engraving porthole at the Hare and Hounds */}
      {(() => {
        const a = arcAt(8);
        const o = interpolate(draw, [a - 0.01, a + 0.05, a + 0.2, a + 0.27], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const [ax, ay] = toScreen(1203, 510);
        const z = interpolate(o, [0, 1], [0.94, 1]);
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 330, height: 330, borderRadius: 165, overflow: 'hidden',
            transform: `translate3d(${ax - 420}px, ${ay + 50}px, 0) scale(${z})`, transformOrigin: '0 0', opacity: o,
            boxShadow: '0 0 0 3px #9B1C1C, 0 0 40px rgba(0,0,0,0.8)'}}>
            <Img src={staticFile('r04.png')} style={{position: 'absolute', width: 1024 * 0.62, left: -150, top: -40,
              filter: 'sepia(0.5) contrast(1.15) brightness(1.05)'}} />
          </div>
        );
      })()}

      {/* map labels: screen space, constant size, follow the map smoothly */}
      {LABELS.map((L) => {
        const [lx, ly] = toScreen(L.at[0], L.at[1]);
        const o = interpolate(draw, [L.u - 0.015, L.u + 0.04], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const o2 = L.u === 0 ? interpolate(f, [30, 54], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : o;
        return (
          <div key={L.text} style={{position: 'absolute', left: 0, top: 0, transform: `translate3d(${lx + L.dx}px, ${ly + L.dy}px, 0)`,
            opacity: o2, fontFamily: 'Cinzel', fontWeight: 700, fontSize: 25, letterSpacing: 3.5, whiteSpace: 'nowrap',
            color: L.crimson ? '#7d1414' : '#2b2018', textShadow: '0 0 6px rgba(232,223,204,0.9), 0 0 14px rgba(232,223,204,0.6)'}}>
            {L.text}
          </div>
        );
      })}

      {/* teal mist + vignette (screen fixed) */}
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.32,
        background: `radial-gradient(ellipse 900px 420px at ${380 + mistX}px 880px, ${TEAL} 0%, rgba(94,140,138,0) 70%), radial-gradient(ellipse 800px 380px at ${1560 - mistX * 0.7}px 160px, ${TEAL} 0%, rgba(94,140,138,0) 70%)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(11,10,9,0) 45%, rgba(11,10,9,0.78) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(11,10,9,0.85) 0%, rgba(11,10,9,0) 32%)'}} />

      {/* fixed dateline card */}
      <div style={{position: 'absolute', left: 110, bottom: 92, opacity: cardIn}}>
        {chapter ? <div style={{fontFamily: 'Cinzel', fontWeight: 600, fontSize: 26, letterSpacing: 10, color: '#C23A30', marginBottom: 12}}>{chapter}</div> : null}
        <div style={{width: interpolate(cardIn, [0, 1], [0, 120]), height: 3, background: CRIMSON, marginBottom: 18}} />
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 60, letterSpacing: 6, color: BONE}}>THE NIGHT WALK</div>
        <div style={{fontFamily: 'Cinzel', fontWeight: 400, fontSize: 24, letterSpacing: 5, color: BONE, opacity: 0.82, marginTop: 8}}>
          BRIGHTON, JULY 1831
        </div>
        <div style={{fontFamily: 'Cinzel', fontSize: 20, letterSpacing: 3, color: '#9CC2BF', marginTop: 14}}>
          PLAN OF BRIGHTON, BRUCE, 1831
        </div>
      </div>
    </AbsoluteFill>
  );
};

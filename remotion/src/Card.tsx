import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
const BONE = '#E8DFCC', CRIMSON = '#9B1C1C', LTEAL = '#9CC2BF', INK = '#0B0A09';
export type CardProps = {variant: 'dateline' | 'name' | 'source' | 'quote' | 'end' | 'frame0'; title: string; sub?: string; src?: string};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const Card: React.FC<CardProps> = ({variant, title, sub, src}) => {
  const f = useCurrentFrame();
  const {durationInFrames: D} = useVideoConfig();
  const inA = interpolate(f, [0, 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const outA = interpolate(f, [D - 15, D - 1], [1, 0], clamp);
  const a = variant === 'frame0' ? outA : Math.min(inA, outA);
  const rule = interpolate(f, [0, 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const blur = interpolate(f, [0, 20], [6, 0], clamp);
  const shade = (pos: string, w: string, h: string) => (
    <AbsoluteFill style={{opacity: a, background: `radial-gradient(ellipse ${w} ${h} at ${pos}, rgba(11,10,9,0.78) 0%, rgba(11,10,9,0) 100%)`}} />);
  if (variant === 'dateline' || variant === 'name') {
    return (<AbsoluteFill>
      {shade('0% 100%', '60%', '48%')}
      <div style={{position: 'absolute', left: 110, bottom: 96, opacity: a}}>
        <div style={{width: 120 * rule, height: 3, background: CRIMSON, marginBottom: 18}} />
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: variant === 'name' ? 54 : 58, letterSpacing: 6, color: BONE, filter: `blur(${blur}px)`}}>{title}</div>
        {sub ? <div style={{fontFamily: 'Cinzel', fontWeight: 500, fontSize: 30, letterSpacing: 5, color: variant === 'dateline' ? LTEAL : BONE, opacity: 0.9, marginTop: 8}}>{sub}</div> : null}
        {src ? <div style={{fontFamily: 'Cinzel', fontWeight: 500, fontSize: 20, letterSpacing: 3, color: LTEAL, marginTop: 14}}>{src}</div> : null}
      </div></AbsoluteFill>);
  }
  if (variant === 'source') {
    return (<AbsoluteFill>
      {shade('100% 100%', '58%', '46%')}
      <div style={{position: 'absolute', right: 110, bottom: 96, opacity: a, textAlign: 'right'}}>
        <div style={{width: 140 * rule, height: 3, background: CRIMSON, marginBottom: 18, marginLeft: 'auto'}} />
        <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 54, letterSpacing: 6, color: BONE, filter: `blur(${blur}px)`}}>{title}</div>
        {sub ? <div style={{fontFamily: 'Cinzel', fontWeight: 500, fontSize: 30, letterSpacing: 5, color: BONE, opacity: 0.85, marginTop: 8}}>{sub}</div> : null}
        {src ? <div style={{fontFamily: 'Cinzel', fontWeight: 500, fontSize: 22, letterSpacing: 3, color: LTEAL, marginTop: 16}}>SOURCE&nbsp;&nbsp;&nbsp;{src}</div> : null}
      </div></AbsoluteFill>);
  }
  if (variant === 'quote') {
    return (<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <AbsoluteFill style={{opacity: a * 0.7, background: 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(11,10,9,0.85) 0%, rgba(11,10,9,0) 100%)'}} />
      <div style={{opacity: a, textAlign: 'center', maxWidth: 1400}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 600, fontSize: 56, letterSpacing: 3, lineHeight: 1.35, color: BONE, whiteSpace: 'pre-line', filter: `blur(${blur}px)`}}>{title}</div>
        <div style={{width: 140 * rule, height: 3, background: CRIMSON, margin: '30px auto 18px'}} />
        {src ? <div style={{fontFamily: 'Cinzel', fontWeight: 500, fontSize: 26, letterSpacing: 5, color: LTEAL}}>{src}</div> : null}
      </div></AbsoluteFill>);
  }
  if (variant === 'frame0') {
    // thumbnail title layout, fixed; matches thumb/TC1_final.jpg
    return (<AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to left, rgba(11,10,9,0.92) 0%, rgba(11,10,9,0.55) 38%, rgba(11,10,9,0) 60%)', opacity: a}} />
      <div style={{position: 'absolute', right: 96, top: 300, width: 760, textAlign: 'right', opacity: a}}>
        <div style={{fontFamily: 'Cinzel', fontWeight: 800, fontSize: 132, lineHeight: 1.0, letterSpacing: 4, color: BONE, textShadow: '0 4px 30px rgba(0,0,0,0.9)'}}>HIS OTHER</div>
        <div style={{fontFamily: 'Cinzel', fontWeight: 800, fontSize: 168, lineHeight: 1.05, letterSpacing: 6, color: '#C8231F', textShadow: '0 4px 30px rgba(0,0,0,0.9)'}}>WIFE</div>
      </div></AbsoluteFill>);
  }
  // end card
  const b = interpolate(f, [0, 20], [0, 1], clamp);
  return (<AbsoluteFill style={{backgroundColor: `rgba(11,10,9,${b})`, justifyContent: 'center', alignItems: 'center'}}>
    <div style={{opacity: interpolate(f, [10, 34], [0, 1], clamp), textAlign: 'center'}}>
      <div style={{fontFamily: 'Cinzel', fontWeight: 600, fontSize: 30, letterSpacing: 14, color: '#C23A30'}}>{sub}</div>
      <div style={{width: 160, height: 3, background: CRIMSON, margin: '22px auto'}} />
      <div style={{fontFamily: 'Cinzel', fontWeight: 700, fontSize: 96, letterSpacing: 12, color: BONE}}>{title}</div>
    </div></AbsoluteFill>);
};

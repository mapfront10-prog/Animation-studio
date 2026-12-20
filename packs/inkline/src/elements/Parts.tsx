import React from 'react';
import {Easing, interpolate} from 'remotion';
import {circle, clamp, InkPath, paperShadow, prog, roundedRect} from '../ink';
import type {BarsEl, CheckGridEl, Film, NoteEl, PropEl, StampEl, TallyEl} from '../types';

type P<T> = {el: T; f: number; pal: Film['palette']};
const CARD = '#FBF8F1';
const sideColor = (pal: Film['palette'], side: 'a' | 'b' | null | undefined) =>
  side === 'a' ? pal.a : side === 'b' ? pal.b : pal.ink;

/** Rubber stamp: slams in, patchy ink, slightly rotated. One short judging word. */
export const Stamp: React.FC<P<StampEl>> = ({el, f, pal}) => {
  const p = interpolate(f, [0, 5], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const s = interpolate(p, [0, 1], [1.9, 1]);
  const settle = f > 5 ? Math.sin((f - 5) * 1.3) * Math.exp(-(f - 5) / 3) * 0.04 : 0;
  const color = sideColor(pal, el.side);
  const w = Math.max(240, el.text.length * 62 + 90);
  return (
    <g transform={`rotate(${el.rotate ?? -6}) scale(${s + settle})`} opacity={f < 0 ? 0 : Math.min(1, p * 1.5)} filter="url(#stampink)">
      <rect x={-w / 2} y={-70} width={w} height={140} rx={16} fill="none" stroke={color} strokeWidth={10} />
      <rect x={-w / 2 + 16} y={-54} width={w - 32} height={108} rx={8} fill="none" stroke={color} strokeWidth={3} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={88} letterSpacing={6} fill={color}>
        {el.text}
      </text>
    </g>
  );
};

/** Tally marks that write themselves, bundles of five. */
export const Tally: React.FC<P<TallyEl>> = ({el, f, pal}) => {
  const marks = [];
  const color = sideColor(pal, el.side);
  for (let i = 0; i < el.count; i++) {
    const bundle = Math.floor(i / 5);
    const k = i % 5;
    const bx = (bundle % 8) * 96;
    const by = Math.floor(bundle / 8) * 96;
    const jitter = ((i * 37) % 7) - 3;
    const p = prog(f, i * 1.6, 3);
    const d = k < 4 ? `M${bx + k * 15},${by + jitter} l${jitter * 0.5},62` : `M${bx - 10},${by + 46} L${bx + 58},${by + 12}`;
    marks.push(<InkPath key={i} d={d} p={p} ink={color} w={5} />);
  }
  return <g filter="url(#wobble)">{marks}</g>;
};

/** Handwritten note that writes on left to right. */
export const Note: React.FC<P<NoteEl> & {id: string}> = ({el, f, pal, id}) => {
  const size = el.size ?? 72;
  const w = el.text.length * size * 0.5 + 40;
  const p = prog(f, 0, Math.max(8, el.text.length * 1.4), Easing.linear);
  return (
    <g>
      <clipPath id={`clip-${id}`}>
        <rect x={-10} y={-size} width={w * p} height={size * 1.5} />
      </clipPath>
      <text clipPath={`url(#clip-${id})`} fontFamily="Caveat" fontWeight={700} fontSize={size} fill={sideColor(pal, el.side)}>
        {el.text}
      </text>
    </g>
  );
};

/** Two (or more) ink bars that grow; value written by hand at the end. */
export const Bars: React.FC<P<BarsEl>> = ({el, f, pal}) => {
  const max = Math.max(...el.rows.map((r) => r.value));
  const W = el.width ?? 760;
  return (
    <g>
      {el.rows.map((r, i) => {
        const start = i * 14;
        const grow = prog(f, start + 6, 26, Easing.inOut(Easing.cubic));
        const w = Math.max(6, (r.value / max) * W * grow);
        const y = i * 132;
        const txt = prog(f, start + 30, 8);
        return (
          <g key={i} transform={`translate(0,${y})`}>
            <text x={-24} y={50} textAnchor="end" fontFamily="Caveat" fontWeight={700} fontSize={54} fill={pal.ink} opacity={prog(f, start, 6)}>
              {r.label}
            </text>
            <g filter="url(#wobble)" style={{filter: paperShadow}}>
              <rect x={0} y={0} width={w} height={74} rx={8} fill={sideColor(pal, r.side)} />
              <rect x={0} y={0} width={w} height={74} rx={8} fill="none" stroke={pal.ink} strokeWidth={4} />
            </g>
            <text x={w + 22} y={54} fontFamily="Caveat" fontWeight={700} fontSize={62} fill={pal.ink} opacity={txt}>
              {r.display}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Grid of checkboxes; `filled` of them take accent ink one by one. Use for "1 in 4", "half". */
export const CheckGrid: React.FC<P<CheckGridEl>> = ({el, f, pal}) => {
  const cols = el.cols ?? 10;
  const color = sideColor(pal, el.side ?? 'a');
  return (
    <g filter="url(#wobble)">
      {Array.from({length: el.total}, (_, i) => {
        const x = (i % cols) * 70;
        const y = Math.floor(i / cols) * 70;
        const box = prog(f, i * 0.6, 5);
        const fill = i < el.filled ? prog(f, el.total * 0.6 + 8 + i * 2.2, 4) : 0;
        return (
          <g key={i}>
            <rect x={x + 6} y={y + 6} width={46 * fill} height={46} fill={color} />
            <InkPath d={roundedRect(x, y, 58, 58, 8)} p={box} ink={pal.ink} w={3.5} />
          </g>
        );
      })}
    </g>
  );
};

/** A pizza slice, point down, drawn around its centre. Used as a prop and in the corner price tag. */
export const PizzaShape: React.FC<{p: number; fill: number; f: number; ink: string}> = ({p, fill, f, ink}) => (
  <>
    <InkPath d="M-92,-70 Q0,-100 92,-70 L0,110 Z" p={p} ink={ink} fill="#F2C14E" fillP={fill} />
    <InkPath d="M-98,-72 Q0,-110 98,-72 Q100,-92 92,-100 Q0,-128 -92,-100 Q-100,-92 -98,-72 Z" p={prog(f, 6, 8)} ink={ink} fill="#C98A4B" fillP={fill} />
    {[
      [-34, -40],
      [30, -34],
      [-4, 12],
      [8, 60],
    ].map(([x, y], i) => (
      <InkPath key={i} d={circle(x, y, 15)} p={prog(f, 10 + i, 5)} ink={ink} fill="#B8432F" fillP={fill} w={2.5} />
    ))}
  </>
);

/** Flat paper props with one or two interior ink lines. */
export const Prop: React.FC<P<PropEl>> = ({el, f, pal}) => {
  const p = prog(f, 0, 16);
  const fill = prog(f, 12, 8);
  const accent = el.side ? sideColor(pal, el.side) : CARD;
  let shapes: React.ReactNode = null;
  if (el.kind === 'sheet') {
    // tinted paper card laid behind a scene: gives collage depth. Slides in, never draws.
    const w = el.w ?? 900;
    const h = el.h ?? 620;
    const inP = interpolate(f, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.1))});
    return (
      <g transform={`translate(0,${(1 - inP) * 90}) rotate(${(el.rotate ?? -2) * inP})`} opacity={Math.min(1, inP * 2)} style={{filter: 'drop-shadow(5px 8px 0 rgba(70,50,25,.15))'}}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={CARD} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={el.side ? sideColor(pal, el.side) : '#B9A77F'} opacity={0.2} />
      </g>
    );
  }
  if (el.kind === 'ground') {
    const w = el.w ?? 1400;
    return (
      <g filter="url(#wobble)">
        <InkPath d={`M${-w / 2},0 q${w / 4},-5 ${w / 2},0 t${w / 2},0`} p={prog(f, 0, 18)} ink={pal.ink} w={5} />
      </g>
    );
  }
  if (el.kind === 'building') {
    shapes = (
      <>
        <InkPath d={roundedRect(-190, -330, 380, 330, 10)} p={p} ink={pal.ink} fill={CARD} fillP={fill} />
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <InkPath key={`${r}${c}`} d={roundedRect(-158 + c * 84, -296 + r * 92, 56, 62, 5)} p={prog(f, 10 + (r * 4 + c) * 1.2, 6)} ink={pal.ink} w={3} />
          )),
        )}
        <InkPath d="M-260,0 H260" p={p} ink={pal.ink} />
      </>
    );
  } else if (el.kind === 'desk') {
    shapes = (
      <>
        <InkPath d={roundedRect(-130, -20, 260, 26, 6)} p={p} ink={pal.ink} fill={accent} fillP={fill} />
        <InkPath d="M-104,6 v92 M104,6 v92" p={p} ink={pal.ink} />
        <InkPath d={roundedRect(-44, -98, 88, 62, 6)} p={prog(f, 8, 10)} ink={pal.ink} fill={CARD} fillP={fill} />
        <InkPath d="M0,-36 v16" p={prog(f, 14, 4)} ink={pal.ink} />
      </>
    );
  } else if (el.kind === 'coin') {
    shapes = (
      <>
        <InkPath d={circle(0, 0, 44)} p={p} ink={pal.ink} fill="#E3B341" fillP={fill} />
        <InkPath d={circle(0, 0, 30)} p={prog(f, 8, 8)} ink={pal.ink} w={3} />
      </>
    );
  } else if (el.kind === 'phone') {
    shapes = (
      <>
        <InkPath d={roundedRect(-70, -130, 140, 260, 20)} p={p} ink={pal.ink} fill={CARD} fillP={fill} />
        <InkPath d="M-22,-108 h44" p={prog(f, 10, 5)} ink={pal.ink} w={5} />
      </>
    );
  } else if (el.kind === 'bus') {
    shapes = (
      <>
        <InkPath d={roundedRect(-260, -150, 520, 150, 22)} p={p} ink={pal.ink} fill="#E3B341" fillP={fill} />
        {[0, 1, 2, 3, 4].map((c) => (
          <InkPath key={c} d={roundedRect(-226 + c * 84, -126, 60, 52, 6)} p={prog(f, 8 + c * 1.5, 6)} ink={pal.ink} fill={CARD} fillP={fill} w={3} />
        ))}
        <InkPath d="M-260,-44 H260" p={prog(f, 12, 8)} ink={pal.ink} w={3} />
        <InkPath d={circle(-160, 4, 34)} p={prog(f, 10, 8)} ink={pal.ink} fill={pal.ink} fillP={fill} />
        <InkPath d={circle(160, 4, 34)} p={prog(f, 12, 8)} ink={pal.ink} fill={pal.ink} fillP={fill} />
      </>
    );
  } else if (el.kind === 'chair') {
    shapes = (
      <>
        <InkPath d={roundedRect(-70, -150, 26, 150, 8)} p={p} ink={pal.ink} fill="#8A6A4A" fillP={fill} />
        <InkPath d={roundedRect(-70, -80, 150, 22, 8)} p={p} ink={pal.ink} fill="#A07C55" fillP={fill} />
        <InkPath d="M60,-58 V0 M-56,-58 V0" p={prog(f, 8, 8)} ink={pal.ink} w={6} />
      </>
    );
  } else if (el.kind === 'server') {
    shapes = (
      <>
        <InkPath d={roundedRect(-110, -340, 220, 340, 10)} p={p} ink={pal.ink} fill={el.side ? accent : '#5B6770'} fillP={fill} />
        {[0, 1, 2, 3, 4, 5].map((r) => (
          <g key={r}>
            <InkPath d={roundedRect(-86, -316 + r * 52, 172, 38, 5)} p={prog(f, 8 + r * 1.4, 6)} ink={pal.ink} fill={CARD} fillP={fill} w={3} />
            <circle cx={64} cy={-297 + r * 52} r={6} fill={(f + r * 7) % 24 < 12 ? '#7CC36E' : '#2E6B3F'} opacity={fill} />
          </g>
        ))}
      </>
    );
  } else if (el.kind === 'pizza') {
    // one slice, point down, centred on its middle
    shapes = <PizzaShape p={p} fill={fill} f={f} ink={pal.ink} />;
  } else if (el.kind === 'car') {
    const body = el.side ? accent : '#C8553D';
    shapes = (
      <>
        <InkPath d="M-210,-40 L-200,-96 Q-190,-110 -170,-112 L-110,-114 L-60,-176 Q-50,-186 -30,-186 L90,-186 Q110,-186 122,-172 L170,-114 L196,-110 Q214,-104 214,-86 L214,-40 Z" p={p} ink={pal.ink} fill={body} fillP={fill} />
        <InkPath d="M-44,-120 L-6,-166 L46,-166 L46,-120 Z M66,-120 L66,-166 L104,-166 L140,-120 Z" p={prog(f, 8, 8)} ink={pal.ink} fill={CARD} fillP={fill} w={3} />
        <InkPath d={circle(-118, -30, 38)} p={prog(f, 10, 8)} ink={pal.ink} fill={pal.ink} fillP={fill} />
        <InkPath d={circle(124, -30, 38)} p={prog(f, 12, 8)} ink={pal.ink} fill={pal.ink} fillP={fill} />
        <circle cx={-118} cy={-30} r={14} fill="#B9B2A3" opacity={fill} />
        <circle cx={124} cy={-30} r={14} fill="#B9B2A3" opacity={fill} />
      </>
    );
  } else if (el.kind === 'house') {
    const wall = el.side ? accent : '#E7D3B0';
    shapes = (
      <>
        <InkPath d={roundedRect(-170, -230, 340, 230, 6)} p={p} ink={pal.ink} fill={wall} fillP={fill} />
        <InkPath d="M-200,-222 L0,-360 L200,-222 Z" p={prog(f, 4, 14)} ink={pal.ink} fill="#9C3D2E" fillP={fill} />
        <InkPath d={roundedRect(-36, -120, 72, 120, 6)} p={prog(f, 10, 8)} ink={pal.ink} fill="#6B4A32" fillP={fill} />
        <InkPath d={roundedRect(-140, -190, 74, 64, 5)} p={prog(f, 12, 6)} ink={pal.ink} fill={CARD} fillP={fill} w={3} />
        <InkPath d={roundedRect(66, -190, 74, 64, 5)} p={prog(f, 13, 6)} ink={pal.ink} fill={CARD} fillP={fill} w={3} />
      </>
    );
  } else if (el.kind === 'oven') {
    shapes = (
      <>
        <InkPath d="M-200,0 L-200,-150 Q-200,-330 0,-330 Q200,-330 200,-150 L200,0 Z" p={p} ink={pal.ink} fill="#B5643C" fillP={fill} />
        {[-1, 0, 1].map((r) => (
          <InkPath key={r} d={`M-196,${-60 + r * 60} H196`} p={prog(f, 8 + r, 8)} ink={pal.ink} w={2.5} />
        ))}
        <InkPath d="M-100,0 L-100,-110 Q-100,-180 0,-180 Q100,-180 100,-110 L100,0 Z" p={prog(f, 8, 10)} ink={pal.ink} fill="#2A1C14" fillP={fill} />
        {[0, 1, 2].map((k) => {
          const flick = Math.sin(f * 0.5 + k * 2) * 8;
          return <path key={k} d={`M${-50 + k * 50},-4 q-22,-40 0,${-70 - flick} q22,${40 + flick} 0,${70 + flick}`} fill={k === 1 ? '#E3B341' : '#D9672B'} opacity={fill * 0.95} />;
        })}
        <InkPath d="M-60,-330 V-390 H-10 V-330" p={prog(f, 10, 8)} ink={pal.ink} fill="#8A4A2E" fillP={fill} />
      </>
    );
  } else if (el.kind === 'cash') {
    // a stack of bills; h sets the height, so two stacks can be compared
    const h = el.h ?? 120;
    const w = el.w ?? 220;
    const n = Math.max(3, Math.round(h / 22));
    const grow = prog(f, 0, Math.min(60, 12 + n), Easing.out(Easing.cubic));
    shapes = (
      <>
        {Array.from({length: n}, (_, i) => {
          const y = -((i + 1) * h) / n;
          return (
            <g key={i} opacity={grow * n > i ? 1 : 0}>
              <rect x={-w / 2 + ((i * 13) % 9) - 4} y={y} width={w} height={h / n} rx={4} fill={i % 2 ? '#7FA56B' : '#6E9A5C'} stroke={pal.ink} strokeWidth={3} />
            </g>
          );
        })}
        <InkPath d={roundedRect(-w / 2 - 6, -h - 4, w + 12, h + 4, 6)} p={grow} ink={pal.ink} w={2} />
      </>
    );
  } else if (el.kind === 'gold') {
    shapes = (
      <>
        <InkPath d="M-110,40 L-80,-40 L80,-40 L110,40 Z" p={p} ink={pal.ink} fill="#E3B341" fillP={fill} />
        <InkPath d="M-60,-20 L60,-20" p={prog(f, 10, 6)} ink={pal.ink} w={3} />
        <path d="M-70,-30 L-40,-30" stroke="#FFF3C4" strokeWidth={6} strokeLinecap="round" opacity={fill} />
      </>
    );
  } else if (el.kind === 'box') {
    shapes = (
      <>
        <InkPath d={roundedRect(-110, -170, 220, 170, 6)} p={p} ink={pal.ink} fill="#C9A06B" fillP={fill} />
        <InkPath d="M-20,-170 V-110 L0,-124 L20,-110 V-170" p={prog(f, 8, 8)} ink={pal.ink} fill="#E7D3B0" fillP={fill} w={3} />
      </>
    );
  } else if (el.kind === 'pump') {
    shapes = (
      <>
        <InkPath d={roundedRect(-80, -300, 160, 300, 10)} p={p} ink={pal.ink} fill={el.side ? accent : '#C8553D'} fillP={fill} />
        <InkPath d={roundedRect(-56, -270, 112, 80, 6)} p={prog(f, 8, 6)} ink={pal.ink} fill={CARD} fillP={fill} w={3} />
        <InkPath d="M80,-200 h40 v150 q0,30 -30,30" p={prog(f, 10, 8)} ink={pal.ink} w={6} />
      </>
    );
  } else if (el.kind === 'counter') {
    // a plain wooden shop counter, base on the ground line; whoever stands behind it is hidden from the waist down
    shapes = (
      <>
        <InkPath d={roundedRect(-280, -250, 560, 250, 4)} p={p} ink={pal.ink} fill="#A8784A" fillP={fill} />
        <InkPath d={roundedRect(-300, -272, 600, 30, 4)} p={prog(f, 4, 8)} ink={pal.ink} fill="#8A5E36" fillP={fill} />
        <InkPath d="M-140,-236 V-12 M0,-236 V-12 M140,-236 V-12" p={prog(f, 8, 10)} ink={pal.ink} w={2.5} />
      </>
    );
  } else if (el.kind === 'tablet') {
    // a clay cuneiform tablet, centred; wedge marks in rows
    shapes = (
      <>
        <InkPath d="M-120,-150 Q-130,0 -120,150 Q0,162 120,150 Q130,0 120,-150 Q0,-162 -120,-150 Z" p={p} ink={pal.ink} fill="#C9A06B" fillP={fill} />
        {Array.from({length: 7}, (_, r) => (
          <g key={r} opacity={prog(f, 6 + r * 2, 6)}>
            {Array.from({length: 6}, (__, c) => (
              <path key={c} d={`M${-88 + c * 32 + ((r * 7) % 9)},${-112 + r * 36} l14,6 l-14,6 Z`} fill={pal.ink} opacity={0.7} />
            ))}
          </g>
        ))}
      </>
    );
  } else if (el.kind === 'tally') {
    // a notched willow tally stick, split into stock and foil
    const split = prog(f, 20, 16, Easing.inOut(Easing.cubic)) * (el.side ? 40 : 0);
    shapes = (
      <>
        <InkPath d={`M-260,${-28 - split} H220 L260,${-14 - split} L220,${0 - split} H-260 Z`} p={p} ink={pal.ink} fill="#D9C08A" fillP={fill} />
        <InkPath d={`M-260,${4 + split} H120 V${32 + split} H-260 Z`} p={prog(f, 6, 10)} ink={pal.ink} fill="#CDB07A" fillP={fill} />
        {[-200, -160, -120, -60, -20, 40].map((x, i) => (
          <path key={i} d={`M${x},${-28 - split} l10,${i % 3 === 0 ? 30 : 18} l10,${i % 3 === 0 ? -30 : -18}`} fill="none" stroke={pal.ink} strokeWidth={3} opacity={prog(f, 10 + i * 2, 5)} />
        ))}
      </>
    );
  } else if (el.kind === 'rai') {
    // Yap stone money: a big limestone disc with a hole, base on the ground line
    shapes = (
      <>
        <InkPath d={`${circle(0, -230, 230)} ${circle(0, -230, 48)}`} p={p} ink={pal.ink} fill="#D8D2C2" fillP={fill} />
        <circle cx={0} cy={-230} r={48} fill="#F3EEE3" opacity={fill} />
        <InkPath d={circle(0, -230, 48)} p={prog(f, 8, 8)} ink={pal.ink} w={3} />
        <path d="M-150,-330 q30,-20 60,-10 M90,-120 q30,10 50,-10" stroke={pal.ink} strokeWidth={2.5} fill="none" opacity={0.45 * fill} />
      </>
    );
  } else if (el.kind === 'jar') {
    // a clay beer jar, base on the ground line
    shapes = (
      <>
        <InkPath d="M-60,0 Q-110,-90 -80,-170 Q-60,-200 -40,-206 V-240 H40 V-206 Q60,-200 80,-170 Q110,-90 60,0 Z" p={p} ink={pal.ink} fill="#B5643C" fillP={fill} />
        <InkPath d="M-90,-120 Q0,-104 90,-120" p={prog(f, 8, 6)} ink={pal.ink} w={3} />
      </>
    );
  } else if (el.kind === 'bread') {
    // a round loaf, centred
    shapes = (
      <>
        <InkPath d="M-130,40 Q-140,-70 0,-80 Q140,-70 130,40 Z" p={p} ink={pal.ink} fill="#D9A45B" fillP={fill} />
        <InkPath d="M-70,-40 l30,30 M-10,-50 l30,30 M50,-40 l30,30" p={prog(f, 8, 8)} ink={pal.ink} w={3} />
      </>
    );
  } else if (el.kind === 'banknote') {
    // a paper note centred on its middle; side 'a' = greenback green, 'b' = red bank note, none = cream
    const paper = el.side === 'a' ? '#A9C29A' : el.side === 'b' ? '#E2B8A6' : '#EFE3C6';
    shapes = (
      <>
        <InkPath d={roundedRect(-180, -85, 360, 170, 6)} p={p} ink={pal.ink} fill={paper} fillP={fill} />
        <InkPath d={roundedRect(-162, -68, 324, 136, 4)} p={prog(f, 6, 10)} ink={pal.ink} w={2} />
        <InkPath d={circle(-112, -10, 30)} p={prog(f, 9, 6)} ink={pal.ink} w={2.5} />
        <InkPath d={circle(112, -10, 30)} p={prog(f, 10, 6)} ink={pal.ink} w={2.5} />
        <path d="M-60,-48 H60 M-40,52 H40" stroke={pal.ink} strokeWidth={3} strokeLinecap="round" opacity={0.5 * fill} />
      </>
    );
  } else if (el.kind === 'booklet') {
    // the bank note reporter: a thick paper booklet with a ribbon
    shapes = (
      <>
        <InkPath d={roundedRect(-150, -110, 300, 220, 6)} p={p} ink={pal.ink} fill="#D9C9A3" fillP={fill} />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M-146,${104 + k * 6} H146`} stroke={pal.ink} strokeWidth={2} opacity={fill} />
        ))}
        <InkPath d="M-110,-70 H110 M-110,-40 H60" p={prog(f, 8, 8)} ink={pal.ink} w={3} />
        <path d="M90,-110 V-40 L104,-54 L118,-40 V-110" fill={el.side ? accent : '#9C3D2E'} stroke={pal.ink} strokeWidth={2.5} opacity={fill} />
      </>
    );
  } else if (el.kind === 'sack') {
    shapes = (
      <>
        <InkPath d="M-110,0 Q-140,-120 -80,-190 L-60,-220 Q0,-236 60,-220 L80,-190 Q140,-120 110,0 Z" p={p} ink={pal.ink} fill="#E9DFC8" fillP={fill} />
        <InkPath d="M-66,-206 Q0,-186 66,-206" p={prog(f, 8, 6)} ink={pal.ink} w={4} />
        <InkPath d="M-50,-110 H50 M-36,-80 H36" p={prog(f, 10, 6)} ink={pal.ink} w={3} />
      </>
    );
  } else if (el.kind === 'beads') {
    // strings of white and purple shell beads
    const n = 9;
    shapes = (
      <>
        {[0, 1, 2].map((r) => (
          <g key={r} opacity={prog(f, r * 5, 10)}>
            <path d={`M-170,${-60 + r * 60} Q0,${-20 + r * 60} 170,${-60 + r * 60}`} stroke={pal.ink} strokeWidth={2} fill="none" />
            {Array.from({length: n}, (_, k) => {
              const tt = k / (n - 1);
              const x = -170 + 340 * tt;
              const y = -60 + r * 60 + 4 * 40 * tt * (1 - tt) * 1;
              return <ellipse key={k} cx={x} cy={y} rx={15} ry={10} fill={(k + r) % 3 === 0 ? '#5B3F6E' : '#F4EFE6'} stroke={pal.ink} strokeWidth={2.5} />;
            })}
          </g>
        ))}
      </>
    );
  } else if (el.kind === 'leaf') {
    // a dried tobacco leaf
    shapes = (
      <>
        <InkPath d="M0,140 Q-150,40 -90,-80 Q-40,-150 0,-170 Q40,-150 90,-80 Q150,40 0,140 Z" p={p} ink={pal.ink} fill="#B58A3C" fillP={fill} />
        <InkPath d="M0,150 V-160 M0,40 L-60,-20 M0,-10 L60,-70 M0,90 L60,30 M0,-60 L-50,-110" p={prog(f, 8, 10)} ink={pal.ink} w={2.5} />
      </>
    );
  } else if (el.kind === 'calendar') {
    shapes = (
      <>
        <InkPath d={roundedRect(-90, -100, 180, 200, 10)} p={p} ink={pal.ink} fill={CARD} fillP={fill} />
        <rect x={-88} y={-98} width={176 * fill} height={48} fill={accent === CARD ? pal.ink : accent} opacity={fill} />
        <InkPath d="M-50,-116 v30 M50,-116 v30" p={prog(f, 8, 5)} ink={pal.ink} w={6} />
      </>
    );
  }
  return (
    <g style={{filter: paperShadow}}>
      <g filter="url(#wobble)">{shapes}</g>
      {el.text && (
        <text x={0} y={el.kind === 'calendar' ? 62 : 20} textAnchor="middle" fontFamily="Fraunces" fontWeight={900} fontSize={el.kind === 'calendar' ? 92 : 56} fill={pal.ink} opacity={prog(f, 16, 6)}>
          {el.text}
        </text>
      )}
    </g>
  );
};

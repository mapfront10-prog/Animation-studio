// On-screen items: labels, source lines, map pins, props, the net-worth chart, bars, stamp.
// RULEBOOK section 7: one label and one number at a time; numbers pop or count in, then hold still.
import React from 'react';
import {Easing, interpolate, spring} from 'remotion';
import {C, D, FONT_LABEL, FONT_MONO, ink} from './theme';
import {usXY, worldXY} from './map';
import {Pin} from './sets';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export type ItemCtx = {f: number; fps: number; t: number}; // f = frames since the item appeared

const pop = (f: number, fps: number) => spring({frame: f, fps, config: {damping: 13, stiffness: 170, mass: 0.7}});

// ---------- label: small-caps tag + one big number ----------
const fmt = (v: number, d: number) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
export const Label: React.FC<{it: any; c: ItemCtx}> = ({it, c}) => {
  const s = pop(c.f, c.fps);
  const color = it.color ?? C.red;
  let num: string = it.num ?? '';
  if (it.count) {
    const {from = 0, to, prefix = '', suffix = '', decimals = 0, dur = 1.2} = it.count;
    const k = interpolate(c.f, [4, dur * c.fps], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    num = prefix + fmt(from + (to - from) * k, decimals) + suffix;
  }
  const anchor = it.align === 'center' ? 'middle' : it.align === 'right' ? 'end' : 'start';
  const size = it.size ?? 120;
  const tagW = (it.tag?.length ?? 0) * 21 + 44;
  const tagX = anchor === 'middle' ? -tagW / 2 : anchor === 'end' ? -tagW : 0;
  return (
    <g transform={`scale(${s})`} opacity={Math.min(1, s * 1.5)}>
      {it.tag && (
        <g transform={`translate(${tagX} ${-size - 26})`}>
          <rect width={tagW} height={50} rx={10} fill={color} {...ink} strokeWidth={3.5} />
          <text x={tagW / 2} y={35} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={800} fontSize={28} letterSpacing={3} fill="#fff">
            {it.tag}
          </text>
        </g>
      )}
      {num && (
        <text textAnchor={anchor} fontFamily={FONT_LABEL} fontWeight={900} fontSize={size} fill={C.navy} stroke="#fff" strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" letterSpacing={-2}>
          {num}
        </text>
      )}
      {it.sub && (
        <text y={52} textAnchor={anchor} fontFamily={FONT_LABEL} fontWeight={800} fontSize={34} letterSpacing={2} fill={C.navy} stroke="#fff" strokeWidth={9} paintOrder="stroke">
          {it.sub}
        </text>
      )}
    </g>
  );
};

// ---------- source line / illustration flag / place chip ----------
export const Chip: React.FC<{text: string; dark?: boolean; mono?: boolean; c: ItemCtx; size?: number}> = ({text, dark, mono = true, c, size = 24}) => {
  const o = interpolate(c.f, [0, 8], [0, 1], clamp);
  const w = text.length * size * (mono ? 0.62 : 0.66) + 36;
  return (
    <g opacity={o} transform={`translate(${interpolate(c.f, [0, 8], [-14, 0], clamp)} 0)`}>
      <rect width={w} height={size * 1.75} rx={6} fill={dark ? C.navy : C.paper} stroke={C.navy} strokeWidth={3} />
      <text x={18} y={size * 1.2} fontFamily={mono ? FONT_MONO : FONT_LABEL} fontWeight={mono ? 600 : 800} fontSize={size} letterSpacing={mono ? 0.5 : 2.5} fill={dark ? '#fff' : C.navy}>
        {text}
      </text>
    </g>
  );
};

// ---------- map pin with a name tag ----------
export const MapPin: React.FC<{it: any; c: ItemCtx}> = ({it, c}) => {
  const [x, y] = it.world ? worldXY(it.lon, it.lat) : it.lon !== undefined ? usXY(it.lon, it.lat) : [it.x, it.y];
  const drop = interpolate(c.f, [0, 10], [-120, 0], {...clamp, easing: Easing.bezier(0.3, 1.5, 0.6, 1)});
  const o = interpolate(c.f, [0, 4], [0, 1], clamp);
  const w = (it.label?.length ?? 0) * 21 + 40;
  const side = it.side === 'left' ? -1 : 1;
  return (
    <g opacity={o}>
      <ellipse cx={x} cy={y + 2} rx={14} ry={5} fill="rgba(20,33,61,0.25)" />
      {c.f > 8 && <circle cx={x} cy={y} r={interpolate(c.f, [8, 30], [6, 60], clamp)} fill="none" stroke={it.color ?? C.red} strokeWidth={4} opacity={interpolate(c.f, [8, 30], [0.9, 0], clamp)} />}
      <g transform={`translate(0 ${drop})`}>
        <Pin x={x} y={y} s={it.s ?? 1.25} color={it.color ?? C.red} />
      </g>
      {it.label && (
        <g transform={`translate(${side > 0 ? x + 34 : x - 34 - w} ${y - 92})`} opacity={interpolate(c.f, [8, 14], [0, 1], clamp)}>
          <rect width={w} height={48} rx={8} fill={C.navy} />
          <text x={w / 2} y={33} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={800} fontSize={26} letterSpacing={3} fill="#fff">
            {it.label}
          </text>
        </g>
      )}
    </g>
  );
};

// ---------- props (each about 200 px, centred on 0,0) ----------
const PROPS: Record<string, React.FC<{it: any; t: number}>> = {
  gum: () => (
    <g>
      <rect x={-110} y={-40} width={220} height={80} rx={10} fill="#F2A7C3" {...ink} />
      <rect x={-110} y={-14} width={220} height={28} fill="#fff" {...ink} strokeWidth={3} />
      <text x={0} y={9} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={22} fill={C.navy} letterSpacing={4}>GUM</text>
    </g>
  ),
  soda: () => (
    <g>
      <path d="M-14 -150 L14 -150 L16 -96 Q48 -60 44 0 L40 120 Q38 140 20 140 L-20 140 Q-38 140 -40 120 L-44 0 Q-48 -60 -16 -96 Z" fill="#7BA05B" opacity={0.95} {...ink} />
      <rect x={-18} y={-164} width={36} height={18} rx={3} fill={C.red} {...ink} />
      <rect x={-44} y={10} width={88} height={56} fill={C.red} {...ink} strokeWidth={3} />
      <path d="M-24 -60 Q-34 0 -30 80" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    </g>
  ),
  newspaper: () => (
    <g>
      <rect x={-130} y={-60} width={260} height={130} rx={8} fill="#E9E4D8" {...ink} />
      <rect x={-130} y={-80} width={260} height={130} rx={8} fill="#F4F1E8" {...ink} />
      <rect x={-110} y={-64} width={150} height={20} fill={C.navy} />
      {[-30, -10, 10, 30].map((y) => (
        <path key={y} d={`M-110 ${y} L110 ${y}`} stroke={C.grey} strokeWidth={6} />
      ))}
      <path d="M-20 -84 L-20 54 M30 -84 L30 54" stroke={C.woodDark} strokeWidth={6} />
    </g>
  ),
  pinball: () => (
    <g>
      <path d="M-120 -40 L120 -40 L140 70 L-140 70 Z" fill={C.dVest} {...ink} />
      <rect x={-110} y={-200} width={220} height={150} rx={10} fill={C.watch} {...ink} />
      <circle cx={-40} cy={-140} r={26} fill={C.red} {...ink} strokeWidth={3} />
      <circle cx={40} cy={-120} r={20} fill="#fff" {...ink} strokeWidth={3} />
      <text x={0} y={-72} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={30} fill={C.navy} letterSpacing={3}>TILT</text>
      <path d="M-120 70 L-120 170 M120 70 L120 170" {...ink} strokeWidth={10} />
    </g>
  ),
  certificate: ({it}) => (
    <g>
      <rect x={-200} y={-130} width={400} height={260} rx={6} fill="#EAF0DA" {...ink} />
      <rect x={-180} y={-110} width={360} height={220} rx={4} fill="none" stroke="#5C7A3A" strokeWidth={6} strokeDasharray="14 8" />
      <text x={0} y={-50} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={30} fill={C.navy} letterSpacing={4}>{it.title ?? 'PREFERRED STOCK'}</text>
      <text x={0} y={20} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={60} fill="#5C7A3A">{it.text ?? '3 SHARES'}</text>
      <circle cx={130} cy={70} r={30} fill={C.red} {...ink} strokeWidth={3} />
    </g>
  ),
  coins: () => (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <ellipse cx={0} cy={60 - i * 26} rx={80} ry={24} fill={C.gold} {...ink} />
          <path d={`M-80 ${60 - i * 26} L-80 ${72 - i * 26} Q0 ${100 - i * 26} 80 ${72 - i * 26} L80 ${60 - i * 26}`} fill="#C99A12" {...ink} />
        </g>
      ))}
      <ellipse cx={0} cy={-44} rx={80} ry={24} fill={C.gold} {...ink} />
    </g>
  ),
  cash: () => (
    <g>
      {[2, 1, 0].map((i) => (
        <g key={i} transform={`translate(${i * 14} ${-i * 14})`}>
          <rect x={-150} y={-70} width={300} height={140} rx={8} fill="#9CC17A" {...ink} />
          <circle cx={0} cy={0} r={40} fill="#C9E0A8" {...ink} strokeWidth={3} />
          <text x={0} y={16} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={46} fill={C.navy}>$</text>
        </g>
      ))}
    </g>
  ),
  book: ({it}) => (
    <g>
      <rect x={-120} y={-160} width={240} height={320} rx={8} fill={it.color ?? C.navy} {...ink} />
      <rect x={-120} y={-160} width={30} height={320} fill="rgba(0,0,0,0.25)" />
      <rect x={-80} y={-110} width={170} height={110} fill={C.paper} {...ink} strokeWidth={3} />
      {(it.lines ?? ['BOOK']).map((l: string, i: number) => (
        <text key={i} x={5} y={-74 + i * 32} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={Math.min(26, 260 / Math.max(4, l.length))} fill={C.navy}>{l}</text>
      ))}
    </g>
  ),
  snowball: ({t}) => (
    <g transform={`rotate(${t * 90})`}>
      <circle r={120} fill="#fff" {...ink} />
      {[[-40, -50, 14], [30, -20, 10], [-10, 40, 12], [50, 50, 8], [-60, 20, 8]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={C.greyLight} />
      ))}
    </g>
  ),
  bike: () => (
    <g fill="none" {...ink} strokeWidth={8}>
      <circle cx={-110} cy={40} r={70} />
      <circle cx={110} cy={40} r={70} />
      <path d="M-110 40 L-30 -60 L80 -60 L110 40 M-30 -60 L10 40 L80 -60 M10 40 L-110 40" stroke={C.red} />
      <path d="M-30 -60 L-50 -96 M-70 -96 L-30 -96 M80 -60 L70 -110 L110 -116" />
    </g>
  ),
  house: () => (
    <g>
      <rect x={-120} y={-60} width={240} height={160} fill="#E7D3B0" {...ink} />
      <path d="M-150 -60 L0 -170 L150 -60 Z" fill="#5A3A22" {...ink} />
      <rect x={-30} y={20} width={60} height={80} fill={C.zJacket} {...ink} />
      <rect x={-100} y={-30} width={50} height={44} fill={C.sky} {...ink} />
      <rect x={50} y={-30} width={50} height={44} fill={C.sky} {...ink} />
    </g>
  ),
  heart: () => <path d="M0 110 C-160 10 -150 -110 -70 -120 C-30 -124 -6 -96 0 -70 C6 -96 30 -124 70 -120 C150 -110 160 10 0 110 Z" fill={C.red} {...ink} />,
  reports: () => (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={-130 + (i % 2) * 8} y={80 - i * 34} width={260} height={34} rx={3} fill={[C.paper, C.cream][i % 2]} {...ink} strokeWidth={3} />
      ))}
    </g>
  ),
  calendar: ({it}) => (
    <g>
      <rect x={-120} y={-120} width={240} height={240} rx={14} fill="#fff" {...ink} />
      <rect x={-120} y={-120} width={240} height={70} rx={14} fill={C.red} {...ink} />
      <text x={0} y={-70} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={800} fontSize={34} fill="#fff" letterSpacing={3}>{it.top ?? 'YEAR'}</text>
      <text x={0} y={70} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={100} fill={C.navy}>{it.text ?? '1'}</text>
    </g>
  ),
  hourglass: ({t}) => (
    <g>
      <rect x={-100} y={-150} width={200} height={24} rx={6} fill={C.wood} {...ink} />
      <rect x={-100} y={126} width={200} height={24} rx={6} fill={C.wood} {...ink} />
      <path d="M-76 -126 L76 -126 Q76 -40 6 0 Q76 40 76 126 L-76 126 Q-76 40 -6 0 Q-76 -40 -76 -126 Z" fill="#E4F0F4" {...ink} />
      <path d={`M-50 ${-90 + (t % 4) * 10} L50 ${-90 + (t % 4) * 10} L6 -8 L-6 -8 Z`} fill={C.gold} />
      <path d={`M-60 120 Q0 ${110 - (t % 4) * 14} 60 120 Z`} fill={C.gold} />
    </g>
  ),
  piggy: () => (
    <g>
      <ellipse cx={0} cy={0} rx={140} ry={100} fill="#F2A7C3" {...ink} />
      <circle cx={-150} cy={-4} r={34} fill="#F2A7C3" {...ink} />
      <circle cx={-160} cy={-8} r={5} fill={C.navy} />
      <circle cx={-142} cy={-8} r={5} fill={C.navy} />
      <path d="M-70 -96 L-40 -140 L-20 -94 Z" fill="#F2A7C3" {...ink} />
      <rect x={-30} y={-104} width={60} height={12} rx={6} fill={C.navy} />
      <circle cx={-80} cy={-30} r={8} fill={C.navy} />
      {[-90, -30, 30, 90].map((x) => (
        <rect key={x} x={x - 16} y={80} width={32} height={50} rx={8} fill="#F2A7C3" {...ink} />
      ))}
    </g>
  ),
  paper: ({it}) => (
    <g>
      <rect x={-150} y={-200} width={300} height={400} rx={6} fill="#F7F4EC" {...ink} />
      <text x={0} y={-140} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={26} fill={C.navy}>{it.title ?? 'BITCOIN'}</text>
      {(it.sub ?? ['A PEER-TO-PEER', 'ELECTRONIC CASH SYSTEM']).map((l: string, i: number) => (
        <text key={i} x={0} y={-112 + i * 20} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={700} fontSize={16} fill={C.navy}>{l}</text>
      ))}
      {Array.from({length: 10}, (_, i) => (
        <path key={i} d={`M-120 ${-50 + i * 24} L${i % 4 === 3 ? 40 : 120} ${-70 + i * 24}`} stroke={C.grey} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  ),
  pizza: () => (
    <g>
      <circle r={150} fill="#E9A646" {...ink} />
      <circle r={124} fill="#E06A3A" />
      <circle r={124} fill="none" stroke="#F3D27A" strokeWidth={10} strokeDasharray="30 14" />
      {[[-50, -40], [40, -60], [10, 30], [-60, 50], [70, 40], [-10, -90], [80, -10]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={17} fill="#B5372A" stroke={C.navy} strokeWidth={2.5} />
      ))}
      <path d="M0 0 L0 -150 M0 0 L130 75 M0 0 L-130 75" stroke="#B9742A" strokeWidth={4} />
    </g>
  ),
  coinbtc: () => (
    <g>
      <circle r={130} fill="#F2B33D" {...ink} />
      <circle r={104} fill="none" stroke="#C98A12" strokeWidth={8} />
      <text x={0} y={52} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={150} fill="#fff" stroke={C.navy} strokeWidth={5} paintOrder="stroke">₿</text>
    </g>
  ),
  vault: ({t}) => (
    <g>
      <rect x={-200} y={-170} width={400} height={340} rx={24} fill="#5C6B7A" {...ink} />
      <circle r={120} fill="#47535F" {...ink} />
      <g transform={`rotate(${Math.sin(t) * 6})`}>
        <circle r={46} fill="#8A97A4" {...ink} />
        {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0 -46 L0 -100" transform={`rotate(${a})`} {...ink} strokeWidth={10} stroke="#8A97A4" />)}
      </g>
      <rect x={150} y={-40} width={24} height={80} rx={6} fill="#2E3740" />
    </g>
  ),
  email: () => (
    <g>
      <rect x={-180} y={-120} width={360} height={240} rx={14} fill="#F7F4EC" {...ink} />
      <path d="M-180 -110 L0 30 L180 -110" fill="none" {...ink} />
    </g>
  ),
  ledger: () => (
    <g>
      <rect x={-170} y={-120} width={340} height={240} rx={8} fill={C.paper} {...ink} />
      <path d="M0 -120 L0 120" {...ink} />
      {[-70, -30, 10, 50, 90].map((y) => (
        <g key={y}>
          <path d={`M-150 ${y} L-20 ${y} M20 ${y} L150 ${y}`} stroke={C.grey} strokeWidth={4} />
        </g>
      ))}
      <path d="M-140 -90 L-60 -90" stroke={C.zJacket} strokeWidth={8} />
      <path d="M40 -90 L120 -90" stroke={C.red} strokeWidth={8} />
    </g>
  ),
};

export const Prop: React.FC<{it: any; c: ItemCtx}> = ({it, c}) => {
  const P = PROPS[it.name];
  if (!P) return null;
  const s = pop(c.f, c.fps);
  const anim = it.anim ?? 'pop';
  let tx = 0, ty = 0, sc = s, rot = it.rot ?? 0;
  if (anim === 'drop') { ty = interpolate(c.f, [0, 12], [-500, 0], {...clamp, easing: Easing.bezier(0.3, 1.4, 0.6, 1)}); sc = 1; }
  if (anim === 'slide') { tx = interpolate(c.f, [0, 14], [it.from ?? -900, 0], {...clamp, easing: Easing.out(Easing.cubic)}); sc = 1; }
  if (anim === 'float') ty = Math.sin(c.t * 2) * 8;
  if (it.grow) sc *= interpolate(c.t, [0, it.grow[2] ?? 4], [it.grow[0], it.grow[1]], clamp);
  if (it.roll) {
    tx += interpolate(c.t, [0, it.roll[1] ?? 4], [0, it.roll[0]], {...clamp, easing: Easing.inOut(Easing.sin)});
    ty += interpolate(c.t, [0, it.roll[1] ?? 4], [0, it.roll[2] ?? 0], {...clamp, easing: Easing.inOut(Easing.sin)});
  }
  return (
    <g transform={`translate(${tx} ${ty}) rotate(${rot}) scale(${sc})`}>
      <P it={it} t={c.t} />
    </g>
  );
};

// ---------- the recurring device: one net-worth line by age ----------
// points: [age, $billions]; estimates from Forbes and press reports (sources in the script).
export const NETWORTH: [number, number][] = [
  [0, 0], [11, 0.000000115], [21, 0.00002], [26, 0.00014], [30, 0.001], [38, 0.025], [43, 0.034], [44, 0.019],
  [47, 0.067], [48, 0.1], [52, 0.25], [56, 1], [59, 3.6], [77, 62], [88, 84], [90, 84.5], [95, 148], [96, 157.5],
];
const valueAt = (age: number, data: [number, number][] = NETWORTH) => {
  if (age <= data[0][0]) return data[0][1];
  for (let i = 1; i < data.length; i++) {
    const [a0, v0] = data[i - 1], [a1, v1] = data[i];
    if (age <= a1) return v0 + ((v1 - v0) * (age - a0)) / (a1 - a0);
  }
  return data.at(-1)![1];
};
const money = (b: number) => (b >= 1 ? `$${b >= 10 ? b.toFixed(0) : b.toFixed(1)}B` : b >= 0.001 ? `$${(b * 1000).toFixed(b >= 0.01 ? 0 : 1)}M` : b >= 0.000001 ? `$${Math.round(b * 1e6)}K` : `$${(b * 1e9).toFixed(0)}`);

export const NetWorth: React.FC<{it: any; c: ItemCtx}> = ({it, c}) => {
  const X0 = 230, X1 = 1760, Y0 = 860, Y1 = 170;
  const ymax: number = it.ymax ?? 160; // $ billions at the top of the axis
  const amax: number = it.amax ?? 100;
  const data: [number, number][] = it.data ?? NETWORTH;
  const amin: number = it.amin ?? 0;
  const ax = (a: number) => X0 + ((X1 - X0) * (a - amin)) / (amax - amin);
  const vy = (v: number) => Y0 - ((Y0 - Y1) * Math.min(v, ymax * 1.08)) / ymax;
  const from: number = it.from ?? it.upto;
  const k = interpolate(c.f, [6, (it.draw ?? 2.2) * c.fps], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const upto = from + (it.upto - from) * k;
  const pts: string[] = [];
  const stepA = (amax - amin) / 400;
  for (let a = amin; a <= upto + 0.001; a += stepA) pts.push(`${ax(a).toFixed(1)},${vy(valueAt(a, data)).toFixed(1)}`);
  const line = pts.join(' ');
  const yTicks: number[] = it.yticks ?? [0, 40, 80, 120, 160];
  const end = valueAt(upto, data);
  const appear = interpolate(c.f, [0, 6], [0, 1], clamp);
  return (
    <g opacity={appear}>
      {it.band && (
        <g>
          <rect x={ax(it.band[0])} y={Y1 - 20} width={ax(it.band[1]) - ax(it.band[0])} height={Y0 - Y1 + 20} fill={D.cyan} opacity={0.1} />
          <path d={`M${ax(it.band[0])} ${Y1 - 20} L${ax(it.band[0])} ${Y0}`} stroke={D.cyan} strokeWidth={4} strokeDasharray="12 10" />
          {it.bandLabel && (
            <text x={ax(it.band[0]) + 18} y={Y1 + 90} fontFamily={FONT_LABEL} fontWeight={800} fontSize={30} letterSpacing={3} fill={D.text}>{it.bandLabel}</text>
          )}
        </g>
      )}
      {/* axes */}
      {yTicks.map((v) => (
        <g key={v}>
          <path d={`M${X0} ${vy(v)} L${X1} ${vy(v)}`} stroke={D.grid} strokeOpacity={2} strokeWidth={3} />
          <text x={X0 - 18} y={vy(v) + 10} textAnchor="end" fontFamily={FONT_LABEL} fontWeight={700} fontSize={28} fill={D.text}>{money(v)}</text>
        </g>
      ))}
      {((it.xticks as number[] | undefined) ?? Array.from({length: Math.floor((amax - amin) / 10) + 1}, (_, i) => amin + i * 10)).map((a) => (
        <text key={a} x={ax(a)} y={Y0 + 46} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={700} fontSize={28} fill={D.text}>{a}</text>
      ))}
      <text x={X1 + 20} y={Y0 + 84} textAnchor="end" fontFamily={FONT_LABEL} fontWeight={800} fontSize={24} letterSpacing={3} fill={D.text}>{it.xlabel ?? 'AGE'}</text>
      <path d={`M${X0} ${Y1 - 30} L${X0} ${Y0} L${X1 + 20} ${Y0}`} fill="none" stroke={D.cyan} strokeWidth={4} strokeLinecap="round" />
      {/* the line */}
      <clipPath id="nwclip"><rect x={X0 - 10} y={Y1 - 60} width={X1 - X0 + 60} height={Y0 - Y1 + 62} /></clipPath>
      <g clipPath="url(#nwclip)">
        <polygon points={`${ax(amin)},${Y0} ${line} ${ax(upto)},${Y0}`} fill={D.amber} opacity={0.14} />
        <polyline points={line} fill="none" stroke={D.amber} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </g>
      {/* marker at the current age */}
      {it.mark !== false && (
        <g>
          <circle cx={ax(upto)} cy={vy(end)} r={22} fill={D.amber} opacity={0.25} /><circle cx={ax(upto)} cy={vy(end)} r={13} fill={D.amber} stroke="#fff" strokeWidth={3} />
          {k > 0.98 && it.markLabel && (
            <g transform={`translate(${ax(upto) + (it.markSide === 'left' ? -30 : 30)} ${Math.max(Y1 + 40, vy(end) - 30)})`}>
              <text textAnchor={it.markSide === 'left' ? 'end' : 'start'} fontFamily={FONT_LABEL} fontWeight={900} fontSize={54} fill="#fff" stroke={D.room} strokeWidth={10} paintOrder="stroke">{it.markLabel}</text>
            </g>
          )}
        </g>
      )}
      {it.source && (
        <text x={X1 + 40} y={Y1 - 62} textAnchor="end" fontFamily={FONT_MONO} fontWeight={600} fontSize={22} fill={D.text} opacity={0.8}>{it.source}</text>
      )}
    </g>
  );
};

// ---------- bars: compared values on one scale, labelled directly ----------
export const Bars: React.FC<{it: any; c: ItemCtx}> = ({it, c}) => {
  const rows: {label: string; value: number; text: string; color?: string}[] = it.rows;
  const max = it.max ?? Math.max(...rows.map((r) => r.value));
  const W = it.w ?? 1200, H = it.h ?? 110, gap = it.gap ?? 70;
  return (
    <g>
      {rows.map((r, i) => {
        const k = interpolate(c.f, [6 + i * 14, 6 + i * 14 + 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const w = Math.max(6, (W * r.value) / max) * k;
        const y = i * (H + gap);
        return (
          <g key={i} opacity={interpolate(c.f, [i * 14, i * 14 + 6], [0, 1], clamp)}>
            <text x={0} y={y - 16} fontFamily={FONT_LABEL} fontWeight={800} fontSize={32} letterSpacing={2} fill={D.text}>{r.label}</text>
            <rect x={0} y={y} width={w} height={H} rx={8} fill={r.color ?? D.amber} stroke={D.cyan} strokeOpacity={0.4} strokeWidth={3} />
            <text x={w + 24} y={y + H * 0.72} fontFamily={FONT_LABEL} fontWeight={900} fontSize={H * 0.62} fill={D.text} opacity={k}>{r.text}</text>
          </g>
        );
      })}
      {it.source && (
        <text x={0} y={rows.length * (H + gap) + 10} fontFamily={FONT_MONO} fontWeight={600} fontSize={22} fill={D.text} opacity={0.8}>{it.source}</text>
      )}
    </g>
  );
};

// ---------- stamp (at most one per video) ----------
export const Stamp: React.FC<{it: any; c: ItemCtx}> = ({it, c}) => {
  const s = interpolate(c.f, [0, 6], [2.2, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const w = it.text.length * 46 + 70;
  return (
    <g transform={`rotate(${it.rot ?? -8}) scale(${s})`} opacity={interpolate(c.f, [0, 3], [0, 1], clamp)}>
      <rect x={-w / 2} y={-60} width={w} height={120} rx={12} fill="rgba(247,241,227,0.85)" stroke={C.red} strokeWidth={10} />
      <text x={0} y={30} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={84} fill={C.red} letterSpacing={6}>{it.text}</text>
    </g>
  );
};

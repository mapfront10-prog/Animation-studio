// Vance, Nadia and Kael as cut-out puppets traced from characters/*-sheet.jpg (cast bible, Dec 21 2026).
// Comic-illustration look: dark ink outline, flat colour plus one cel-shade tone. Head and body are
// separate layers; faces swap whole (explaining, skeptical, shock, smirk); no jointed limbs.
// Busts are drawn with (0,0) at the bottom centre of the jacket, about 470 wide and 650 tall.
import React from 'react';

export type Face = 'explaining' | 'skeptical' | 'shock' | 'smirk';
const INK = '#1B1D26';
const ink = {stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

type Pal = {skin: string; skinShade: string; hair: string; iris: string; lip: string};
type FaceP = {face: Face; open: number; blink: boolean; pal: Pal; brow?: number};

// ---------- shared head ----------
const HEAD = 'M-90 -22 C-94 -112 -50 -142 0 -142 C50 -142 94 -112 90 -22 C88 30 70 78 42 106 C24 122 -24 122 -42 106 C-70 78 -88 30 -90 -22 Z';
const JAW_SHADE = 'M74 -46 C90 0 80 60 44 102 C34 112 20 118 8 120 C40 96 66 50 74 -46 Z';

const Eye: React.FC<{x: number; face: Face; blink: boolean; side: -1 | 1; pal: Pal}> = ({x, face, blink, side, pal}) => {
  const y = -14;
  if (blink) return <path d={`M${x - 22} ${y} Q${x} ${y + 8} ${x + 22} ${y}`} fill="none" {...ink} strokeWidth={4.5} />;
  let top = 13, bot = 9, iris = 9.5;
  if (face === 'shock') { top = 21; bot = 18; iris = 7; }
  if (face === 'smirk') { top = 8; bot = 5; }
  if (face === 'skeptical' && side === 1) { top = 7; bot = 6; }
  const d = `M${x - 22} ${y} Q${x - 4} ${y - top * 1.6} ${x + 22} ${y - 2} Q${x + 2} ${y + bot * 1.4} ${x - 22} ${y} Z`;
  return (
    <g>
      <path d={d} fill="#FBF8F2" />
      <clipPath id={`eye${x}${face}`}><path d={d} /></clipPath>
      <g clipPath={`url(#eye${x}${face})`}>
        <circle cx={x + 1} cy={y - 1} r={iris} fill={pal.iris} />
        <circle cx={x + 1} cy={y - 1} r={iris * 0.48} fill="#111" />
        <circle cx={x + 4} cy={y - 4} r={2.6} fill="#fff" />
      </g>
      {/* upper lid line, heavier like the sheets */}
      <path d={`M${x - 23} ${y + 1} Q${x - 4} ${y - top * 1.6 - 1} ${x + 23} ${y - 2}`} fill="none" {...ink} strokeWidth={5} />
      <path d={`M${x - 14} ${y + bot * 0.9} Q${x + 2} ${y + bot * 1.2} ${x + 16} ${y + 2}`} fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
    </g>
  );
};

const Brow: React.FC<{x: number; side: -1 | 1; lift: number; tilt: number; color: string; thick?: number}> = ({x, side, lift, tilt, color, thick = 9}) => {
  const y = -48 - lift;
  const inner = x - side * 20, outer = x + side * 24;
  // tilt > 0 lowers the inner end (frown), < 0 raises it (worry)
  return (
    <path
      d={`M${inner} ${y + tilt} Q${x} ${y - 9} ${outer} ${y + 4} L${outer} ${y + 4 + thick * 0.4} Q${x} ${y - 9 + thick} ${inner} ${y + tilt + thick} Z`}
      fill={color}
      stroke={INK}
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
  );
};

const Mouth: React.FC<{face: Face; open: number; pal: Pal}> = ({face, open, pal}) => {
  const y = 62;
  const talk = open > 0.08;
  if (face === 'shock' || talk) {
    const w = face === 'shock' ? 20 : face === 'smirk' ? 22 : 24;
    const h = face === 'shock' ? 26 + open * 8 : 8 + open * 18;
    const lift = face === 'smirk' ? -6 : 0;
    return (
      <g>
        <path d={`M${-w} ${y} Q0 ${y - 6} ${w} ${y + lift} Q${w * 0.7} ${y + h} 0 ${y + h} Q${-w * 0.7} ${y + h} ${-w} ${y} Z`} fill="#4A1A1C" {...ink} strokeWidth={3.5} />
        {face !== 'shock' && <path d={`M${-w + 6} ${y + 1} Q0 ${y - 3} ${w - 6} ${y + 1 + lift} L${w - 8} ${y + 7 + lift} Q0 ${y + 5} ${-w + 8} ${y + 7} Z`} fill="#fff" />}
        <ellipse cx={0} cy={y + h - 5} rx={w * 0.45} ry={4} fill="#C8565A" opacity={0.85} />
      </g>
    );
  }
  if (face === 'smirk') return <path d="M-24 64 Q2 70 22 56 Q28 52 32 54" fill="none" {...ink} strokeWidth={4.5} />;
  if (face === 'skeptical') return <path d="M-24 62 Q-4 58 10 62 Q20 64 26 70" fill="none" {...ink} strokeWidth={4.5} />;
  return (
    <g>
      <path d="M-26 60 Q0 72 26 60" fill="none" {...ink} strokeWidth={4.5} />
      <path d="M-12 76 Q0 80 12 76" fill="none" stroke={pal.lip} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

const FaceView: React.FC<FaceP> = ({face, open, blink, pal}) => {
  const brow = face === 'shock' ? {l: [22, -7], r: [22, -7]} : face === 'skeptical' ? {l: [-4, 7], r: [10, -3]} : face === 'smirk' ? {l: [0, 3], r: [6, -1]} : {l: [3, 0], r: [3, 0]};
  return (
    <g>
      <Brow x={-38} side={-1} lift={brow.l[0]} tilt={brow.l[1]} color={pal.hair} />
      <Brow x={38} side={1} lift={brow.r[0]} tilt={brow.r[1]} color={pal.hair} />
      <Eye x={-38} side={-1} face={face} blink={blink} pal={pal} />
      <Eye x={38} side={1} face={face} blink={blink} pal={pal} />
      {/* nose */}
      <path d="M4 -8 Q10 18 14 30 Q8 38 -6 36" fill="none" {...ink} strokeWidth={3.5} />
      <path d="M-14 32 Q-10 38 -4 36" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      <Mouth face={face} open={open} pal={pal} />
      {face === 'smirk' && <path d="M34 50 Q38 56 34 62" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />}
    </g>
  );
};

const Ears: React.FC<{pal: Pal; hideLeft?: boolean}> = ({pal}) => (
  <g>
    <path d="M-88 -18 C-110 -26 -112 22 -84 30 Z" fill={pal.skin} {...ink} />
    <path d="M88 -18 C110 -26 112 22 84 30 Z" fill={pal.skin} {...ink} />
    <path d="M-92 -8 Q-100 4 -90 16 M92 -8 Q100 4 90 16" fill="none" stroke={INK} strokeWidth={2.5} opacity={0.6} />
  </g>
);

const Neck: React.FC<{pal: Pal}> = ({pal}) => (
  <g>
    <path d="M-38 -300 L-40 -220 L40 -220 L38 -300 Z" fill={pal.skin} {...ink} />
    <path d="M-38 -296 Q0 -266 38 -296 L38 -270 Q0 -248 -38 -270 Z" fill={pal.skinShade} />
  </g>
);

// ---------- Vance: navy trench coat, charcoal turtleneck, cyan compass pin ----------
const V: Pal = {skin: '#D9A27E', skinShade: '#BE8562', hair: '#26272C', iris: '#5A3A26', lip: '#A9665A'};
const VanceBody: React.FC = () => (
  <g>
    <Neck pal={V} />
    {/* turtleneck */}
    <path d="M-66 -230 Q-62 -270 -44 -276 L44 -276 Q62 -270 66 -230 L60 0 L-60 0 Z" fill="#3B3E46" {...ink} />
    <path d="M-50 -264 Q0 -250 50 -264 M-54 -246 Q0 -232 54 -246" fill="none" stroke={INK} strokeWidth={2.5} opacity={0.55} />
    {/* coat */}
    <path d="M-236 0 L-232 -130 Q-226 -200 -160 -222 L-66 -240 L-26 -110 L-14 0 Z" fill="#24406B" {...ink} />
    <path d="M236 0 L232 -130 Q226 -200 160 -222 L66 -240 L26 -110 L14 0 Z" fill="#24406B" {...ink} />
    <path d="M-232 -120 Q-226 -60 -214 0 L-236 0 Z M150 -210 Q196 -150 206 0 L236 0 L232 -130 Q226 -200 160 -222 Z" fill="#1A2F52" />
    {/* big lapels */}
    <path d="M-66 -240 L-118 -230 L-150 -186 L-122 -176 L-140 -150 L-40 -60 L-26 -110 Z" fill="#2C4C7C" {...ink} />
    <path d="M66 -240 L118 -230 L150 -186 L122 -176 L140 -150 L40 -60 L26 -110 Z" fill="#2C4C7C" {...ink} />
    {/* epaulettes */}
    <path d="M-206 -196 L-138 -224 L-132 -208 L-200 -180 Z M206 -196 L138 -224 L132 -208 L200 -180 Z" fill="#1A2F52" {...ink} strokeWidth={3} />
    {/* buttons */}
    {[-60, -20].map((y) => (
      <g key={y}>
        <circle cx={-50} cy={y} r={9} fill="#14233E" {...ink} strokeWidth={2.5} />
        <circle cx={50} cy={y} r={9} fill="#14233E" {...ink} strokeWidth={2.5} />
      </g>
    ))}
    {/* cyan compass pin */}
    <g transform="translate(114 -150)">
      <circle r={20} fill="#0F2A40" stroke="#33D1E6" strokeWidth={4} />
      <circle r={30} fill="#33D1E6" opacity={0.16} />
      <path d="M0 -15 L5 0 L0 15 L-5 0 Z M-15 0 L0 -4 L15 0 L0 4 Z" fill="#7FEFFF" />
    </g>
  </g>
);
const VanceHair: React.FC = () => (
  <g>
    <path d="M-96 0 C-110 -84 -86 -164 -16 -176 C54 -188 112 -142 100 -8 C94 -58 88 -84 74 -100 C68 -80 50 -86 40 -102 C20 -86 -8 -96 -26 -118 C-42 -92 -70 -86 -82 -60 C-90 -44 -94 -24 -96 0 Z" fill={V.hair} {...ink} />
    <path d="M-30 -118 C-10 -150 30 -156 62 -126 M-60 -130 C-40 -160 0 -170 30 -160 M10 -110 C30 -126 56 -118 74 -100" fill="none" stroke="#4A4C55" strokeWidth={4} strokeLinecap="round" />
    {/* silver streaks at the temples */}
    <path d="M-92 -10 C-94 -36 -90 -54 -82 -62 C-84 -40 -84 -26 -84 -6 Z" fill="#A7ADB6" />
    <path d="M92 -10 C94 -36 90 -54 82 -62 C84 -40 84 -26 84 -6 Z" fill="#A7ADB6" />
  </g>
);
export const Vance: React.FC<PuppetP> = (p) => (
  <Bust body={<VanceBody />} pal={V} {...p}
    under={null}
    over={
      <g>
        {/* light stubble */}
        <path d="M-78 30 C-70 80 -40 112 0 116 C40 112 70 80 78 30 C60 70 40 84 0 86 C-40 84 -60 70 -78 30 Z" fill="#5B4234" opacity={0.28} />
        <path d="M-30 50 Q0 42 30 50 Q0 56 -30 50 Z" fill="#5B4234" opacity={0.3} />
        <VanceHair />
      </g>
    }
  />
);

// ---------- Nadia: amber blazer, slate mock-neck, gold geometric glasses, angled bob, tablet ----------
const N: Pal = {skin: '#C99470', skinShade: '#AE7856', hair: '#231B19', iris: '#3E2618', lip: '#A85B56'};
const NadiaBody: React.FC = () => (
  <g>
    <Neck pal={N} />
    <path d="M-60 -232 Q-58 -268 -40 -276 L40 -276 Q58 -268 60 -232 L60 0 L-60 0 Z" fill="#343A42" {...ink} />
    {/* blazer */}
    <path d="M-222 0 L-218 -126 Q-212 -194 -150 -214 L-62 -236 L-20 -100 L-10 0 Z" fill="#C98A2E" {...ink} />
    <path d="M222 0 L218 -126 Q212 -194 150 -214 L62 -236 L20 -100 L10 0 Z" fill="#C98A2E" {...ink} />
    <path d="M140 -206 Q186 -150 196 0 L222 0 L218 -126 Q212 -194 150 -214 Z M-218 -116 Q-212 -60 -200 0 L-222 0 Z" fill="#A56E22" />
    <path d="M-62 -236 L-106 -222 L-124 -184 L-100 -174 L-110 -150 L-30 -70 L-20 -100 Z" fill="#B87A26" {...ink} />
    <path d="M62 -236 L106 -222 L124 -184 L100 -174 L110 -150 L30 -70 L20 -100 Z" fill="#B87A26" {...ink} />
    <circle cx={0} cy={-46} r={8} fill="#8A5A1A" {...ink} strokeWidth={2.5} />
    <path d="M-170 -60 L-110 -66" stroke={INK} strokeWidth={3} />
    {/* slim dark tablet held against the chest */}
    <g transform="translate(-112 -98) rotate(-8)">
      <rect x={-62} y={-88} width={124} height={172} rx={12} fill="#474D57" {...ink} />
      <rect x={-52} y={-78} width={104} height={150} rx={6} fill="#2E333B" />
      <path d="M-40 -60 L30 -40" stroke="#5F6773" strokeWidth={6} strokeLinecap="round" />
    </g>
    <path d="M-88 -40 C-70 -46 -52 -36 -54 -16 C-56 0 -78 4 -94 -4 Z" fill={N.skin} {...ink} />
  </g>
);
const NadiaBackHair: React.FC = () => (
  <path d="M-104 -30 C-112 -120 -60 -164 4 -162 C70 -160 112 -118 104 -40 L98 70 C96 96 86 110 70 118 L60 60 L-60 60 L-82 132 C-104 120 -112 96 -112 64 Z" fill={N.hair} {...ink} />
);
const NadiaFrontHair: React.FC = () => (
  <g>
    {/* angled bob: longer on her right side, tucked behind the left ear */}
    <path d="M-100 40 C-118 -60 -90 -150 6 -150 C60 -150 100 -116 102 -60 C80 -100 40 -116 4 -112 C-30 -96 -60 -70 -72 -20 C-78 20 -80 70 -68 132 C-90 122 -98 84 -100 40 Z" fill={N.hair} {...ink} />
    <path d="M102 -60 C112 -20 108 20 100 40 C96 10 92 -20 84 -40 Z" fill={N.hair} {...ink} />
    <path d="M-20 -120 C-50 -100 -70 -60 -76 -10 M20 -132 C50 -126 80 -108 96 -80" fill="none" stroke="#3E3330" strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Glasses: React.FC = () => {
  const hex = (x: number) => `M${x - 30} -26 L${x - 18} -38 L${x + 18} -38 L${x + 30} -26 L${x + 26} 2 L${x + 12} 10 L${x - 14} 10 L${x - 28} 0 Z`;
  return (
    <g fill="rgba(255,255,255,0.08)" stroke="#C9A24A" strokeWidth={6.5} strokeLinejoin="round">
      <path d={hex(-40)} />
      <path d={hex(40)} />
      <path d="M-10 -22 Q0 -28 10 -22 M-70 -24 L-90 -30 M70 -24 L90 -30" fill="none" />
    </g>
  );
};
export const Nadia: React.FC<PuppetP> = (p) => (
  <Bust body={<NadiaBody />} pal={N} {...p} under={<NadiaBackHair />} over={<g><NadiaFrontHair /><Glasses /></g>} />
);

// ---------- Kael: terracotta bomber, charcoal henley, crossbody strap, tousled hair ----------
const K: Pal = {skin: '#E0B08C', skinShade: '#C69372', hair: '#4A2F22', iris: '#5C3A22', lip: '#B56A5E'};
const KaelBody: React.FC = () => (
  <g>
    <Neck pal={K} />
    {/* henley */}
    <path d="M-66 -236 Q-62 -268 -40 -276 L40 -276 Q62 -268 66 -236 L60 0 L-60 0 Z" fill="#3A3E46" {...ink} />
    <path d="M0 -272 L0 -190" stroke={INK} strokeWidth={3} />
    {[-256, -232, -208].map((y) => <circle key={y} cx={0} cy={y} r={4.5} fill="#55595F" stroke={INK} strokeWidth={2} />)}
    {/* bomber */}
    <path d="M-230 0 L-228 -132 Q-222 -200 -158 -222 L-70 -244 L-50 0 Z" fill="#B5513F" {...ink} />
    <path d="M230 0 L228 -132 Q222 -200 158 -222 L70 -244 L50 0 Z" fill="#B5513F" {...ink} />
    <path d="M150 -214 Q194 -150 204 0 L230 0 L228 -132 Q222 -200 158 -222 Z M-228 -122 Q-222 -60 -210 0 L-230 0 Z" fill="#8F3D30" />
    {/* ribbed collar */}
    <path d="M-70 -244 Q-100 -262 -76 -292 L-58 -284 Q-78 -262 -54 -240 Z M70 -244 Q100 -262 76 -292 L58 -284 Q78 -262 54 -240 Z" fill="#7A3328" {...ink} strokeWidth={3} />
    {/* zip pockets */}
    <path d="M-178 -110 L-110 -122 M110 -122 L178 -110" stroke={INK} strokeWidth={3.5} />
    <path d="M-68 -236 L-50 0 M68 -236 L50 0" stroke="#C9CDD2" strokeWidth={3} opacity={0.8} />
    {/* crossbody strap */}
    <path d="M110 -230 L150 -216 L-110 0 L-160 0 Z" fill="#2A2B30" {...ink} />
    <path d="M128 -218 L-128 -6" stroke="#44464D" strokeWidth={3} opacity={0.8} />
  </g>
);
const KaelHair: React.FC = () => (
  <path
    d="M-96 -8 C-112 -70 -96 -150 -36 -166 C-30 -184 -6 -188 6 -172 C24 -192 54 -184 58 -160 C98 -146 114 -90 96 -8 C90 -52 82 -78 66 -94 C62 -74 40 -76 30 -94 C18 -74 -6 -78 -14 -98 C-20 -76 -10 -62 -2 -56 C-24 -60 -32 -78 -30 -96 C-46 -80 -66 -74 -80 -56 C-86 -42 -92 -26 -96 -8 Z"
    fill={K.hair}
    {...ink}
  />
);
export const Kael: React.FC<PuppetP> = (p) => (
  <Bust body={<KaelBody />} pal={K} {...p} under={null} over={<g><KaelHair /><path d="M-40 -132 C-20 -120 0 -124 20 -140 M30 -128 C50 -118 66 -110 74 -96" fill="none" stroke="#6A4634" strokeWidth={4} strokeLinecap="round" /></g>} />
);

// ---------- the bust rig ----------
type PuppetP = {face: Face; open: number; blink: boolean; nod: number; breathe: number};
const Bust: React.FC<PuppetP & {body: React.ReactNode; pal: Pal; under: React.ReactNode; over: React.ReactNode}> = ({face, open, blink, nod, breathe, body, pal, under, over}) => (
  <g>
    <g transform={`scale(1 ${1 + breathe * 0.006})`}>{body}</g>
    <g transform={`translate(0 ${-392 - breathe * 2}) rotate(${nod * 2.2}) scale(1.13)`}>
      {under}
      <Ears pal={pal} />
      <path d={HEAD} fill={pal.skin} {...ink} />
      <path d={JAW_SHADE} fill={pal.skinShade} opacity={0.7} />
      <FaceView face={face} open={open} blink={blink} pal={pal} />
      {over}
    </g>
  </g>
);

export const PUPPETS = {vance: Vance, nadia: Nadia, kael: Kael};

// Zara, Dex and Scout as flat cut-out puppets traced from characters/*.jpg.
// Head and body are separate layers; faces swap whole; no jointed limbs.
// Busts are drawn with (0,0) at the bottom centre of the jacket, about 460 wide and 680 tall.
import React from 'react';
import {C, ink} from './theme';
import type {DexFace, ScoutState, ZaraFace} from './types';

type FaceProps = {open: number; blink: boolean};

// ---------- shared face parts (head centre at 0,0) ----------
const Dot: React.FC<{x: number; y: number}> = ({x, y}) => <circle cx={x} cy={y} r={9.5} fill={C.navy} />;
const ClosedEye: React.FC<{x: number; y: number}> = ({x, y}) => <path d={`M${x - 15} ${y} Q${x} ${y + 7} ${x + 15} ${y}`} fill="none" {...ink} strokeWidth={5} />;
const HappyEye: React.FC<{x: number; y: number}> = ({x, y}) => <path d={`M${x - 16} ${y + 4} Q${x} ${y - 14} ${x + 16} ${y + 4}`} fill="none" {...ink} strokeWidth={5.5} />;
const WideEye: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <circle cx={x} cy={y} r={16} fill="#fff" {...ink} />
    <circle cx={x} cy={y} r={6} fill={C.navy} />
  </g>
);
const Wink: React.FC<{x: number; y: number}> = ({x, y}) => <path d={`M${x - 15} ${y + 2} Q${x} ${y - 6} ${x + 15} ${y + 2}`} fill="none" {...ink} strokeWidth={5.5} />;
const Brow: React.FC<{x: number; y: number; lift?: number; tilt?: number}> = ({x, y, lift = 0, tilt = 0}) => (
  <path d={`M${x - 22} ${y - lift + tilt} Q${x} ${y - 13 - lift} ${x + 22} ${y - lift - tilt}`} fill="none" {...ink} strokeWidth={6} />
);
const Nose: React.FC = () => <path d="M2 -16 Q-12 4 4 9" fill="none" {...ink} strokeWidth={5} />;
/** open talking mouth; o = 0..1 */
const TalkMouth: React.FC<{o: number; y?: number; w?: number}> = ({o, y = 46, w = 22}) => {
  const h = 8 + o * 20;
  return <path d={`M${-w} ${y} Q0 ${y - 4} ${w} ${y} Q${w * 0.8} ${y + h} 0 ${y + h} Q${-w * 0.8} ${y + h} ${-w} ${y} Z`} fill={C.mouth} {...ink} strokeWidth={4.5} />;
};
const Grin: React.FC<{o: number; y?: number}> = ({o, y = 38}) => {
  const h = 30 + o * 10;
  return (
    <g>
      <path d={`M-34 ${y} L34 ${y} Q30 ${y + h} 0 ${y + h} Q-30 ${y + h} -34 ${y} Z`} fill={C.mouth} {...ink} strokeWidth={4.5} />
      <path d={`M-28 ${y + 2} L28 ${y + 2} L25 ${y + 10} L-25 ${y + 10} Z`} fill="#fff" />
      <ellipse cx={0} cy={y + h - 8} rx={14} ry={6} fill={C.tongue} />
      <path d={`M-34 ${y} L34 ${y} Q30 ${y + h} 0 ${y + h} Q-30 ${y + h} -34 ${y} Z`} fill="none" {...ink} strokeWidth={4.5} />
    </g>
  );
};
const OMouth: React.FC<{o: number; y?: number}> = ({o, y = 52}) => <ellipse cx={0} cy={y} rx={12 + o * 3} ry={16 + o * 6} fill={C.mouth} {...ink} strokeWidth={4.5} />;

type AnyFace = ZaraFace | DexFace;
/** eyes + brows + mouth for one of the four expressions */
const Face: React.FC<{face: AnyFace} & FaceProps> = ({face, open, blink}) => {
  const talking = open > 0.08;
  const ex = 38, ey = -12;
  if (face === 'alarmed')
    return (
      <g>
        <Brow x={-ex} y={ey - 36} lift={10} />
        <Brow x={ex} y={ey - 36} lift={10} />
        <WideEye x={-ex} y={ey} />
        <WideEye x={ex} y={ey} />
        <Nose />
        <OMouth o={talking ? open : 0.3} />
      </g>
    );
  if (face === 'laughing')
    return (
      <g>
        <Brow x={-ex} y={ey - 34} lift={6} />
        <Brow x={ex} y={ey - 34} lift={6} />
        <HappyEye x={-ex} y={ey} />
        <HappyEye x={ex} y={ey} />
        <Nose />
        <Grin o={talking ? open : 0.2} />
      </g>
    );
  if (face === 'skeptical')
    return (
      <g>
        <Brow x={-ex} y={ey - 32} lift={-2} tilt={-3} />
        <Brow x={ex} y={ey - 32} lift={12} tilt={4} />
        {blink ? <ClosedEye x={-ex} y={ey} /> : <Dot x={-ex} y={ey} />}
        <Wink x={ex} y={ey + 2} />
        <Nose />
        {talking ? <TalkMouth o={open * 0.8} w={18} /> : <path d="M-22 48 Q6 54 28 36" fill="none" {...ink} strokeWidth={6} />}
      </g>
    );
  // briefing (Zara) / asking (Dex): calm friendly smile
  return (
    <g>
      <Brow x={-ex} y={ey - 32} />
      <Brow x={ex} y={ey - 32} />
      {blink ? <ClosedEye x={-ex} y={ey} /> : <Dot x={-ex} y={ey} />}
      {blink ? <ClosedEye x={ex} y={ey} /> : <Dot x={ex} y={ey} />}
      <Nose />
      {talking ? <TalkMouth o={open} /> : <path d="M-26 40 Q0 60 26 40" fill="none" {...ink} strokeWidth={6} />}
    </g>
  );
};

// ---------- Zara ----------
const ZaraBody: React.FC = () => (
  <g>
    {/* neck */}
    <path d="M-32 -330 L-32 -215 L32 -215 L32 -330 Z" fill={C.zSkin} {...ink} />
    {/* jacket */}
    <path d="M-229 0 L-226 -120 Q-222 -196 -160 -214 L-46 -244 L46 -244 L160 -214 Q222 -196 226 -120 L229 0 Z" fill={C.zJacket} {...ink} />
    {/* tee in the V */}
    <path d="M-44 -243 L0 -160 L44 -243 Z" fill={C.cream} {...ink} strokeWidth={3} />
    {/* lapels */}
    <path d="M-46 -244 L-88 -230 L-40 -150 L0 -150 Z" fill={C.zCollar} {...ink} />
    <path d="M46 -244 L88 -230 L40 -150 L0 -150 Z" fill={C.zCollar} {...ink} />
    {/* shoulder tabs */}
    <path d="M-196 -200 L-120 -224 L-112 -202 L-188 -178 Z" fill={C.zCollar} {...ink} />
    <path d="M196 -200 L120 -224 L112 -202 L188 -178 Z" fill={C.zCollar} {...ink} />
    {/* placket */}
    <path d="M0 -150 L0 0" {...ink} />
    {/* pockets with flaps */}
    <rect x={-150} y={-112} width={104} height={86} fill="none" {...ink} />
    <rect x={-156} y={-126} width={116} height={26} fill={C.zJacket} {...ink} />
    <rect x={46} y={-112} width={104} height={86} fill="none" {...ink} />
    <rect x={40} y={-126} width={116} height={26} fill={C.zJacket} {...ink} />
    {/* map-pin badge */}
    <path d="M98 -40 C78 -62 74 -76 74 -86 A24 24 0 0 1 122 -86 C122 -76 118 -62 98 -40 Z" fill={C.red} {...ink} />
    <circle cx={98} cy={-87} r={8} fill="#fff" />
  </g>
);

const ZaraHead: React.FC<{face: ZaraFace} & FaceProps> = (p) => (
  <g>
    {/* marker pen through the bun (behind) */}
    <g transform="translate(-58 -196) rotate(-38)">
      <rect x={-56} y={-9} width={98} height={18} rx={4} fill={C.red} {...ink} />
      <rect x={-76} y={-10} width={24} height={20} rx={4} fill={C.navy} />
    </g>
    {/* bun */}
    <circle cx={0} cy={-182} r={58} fill={C.zHair} {...ink} />
    {/* hair tie */}
    <g transform="translate(58 -140) rotate(32)">
      <rect x={-22} y={-9} width={44} height={18} rx={4} fill={C.navy} />
    </g>
    {/* ears + earrings */}
    <ellipse cx={-106} cy={8} rx={17} ry={23} fill={C.zSkin} {...ink} />
    <ellipse cx={106} cy={8} rx={17} ry={23} fill={C.zSkin} {...ink} />
    <circle cx={-110} cy={34} r={5} fill={C.gold} stroke={C.navy} strokeWidth={2} />
    <circle cx={110} cy={34} r={5} fill={C.gold} stroke={C.navy} strokeWidth={2} />
    {/* head */}
    <ellipse cx={0} cy={0} rx={104} ry={116} fill={C.zSkin} {...ink} />
    {/* hair cap with a side sweep */}
    <path d="M-108 6 C-122 -96 -50 -128 0 -128 C66 -128 124 -96 108 6 C100 -44 74 -80 24 -86 C-20 -90 -70 -70 -94 -30 C-100 -16 -104 -6 -108 6 Z" fill={C.zHair} {...ink} />
    <Face {...p} />
  </g>
);

export const Zara: React.FC<{face: ZaraFace; open: number; blink: boolean; nod: number; breathe: number}> = ({face, open, blink, nod, breathe}) => (
  <g>
    <g transform={`scale(1 ${1 + breathe * 0.006})`}>
      <ZaraBody />
    </g>
    <g transform={`translate(0 ${-412 - breathe * 2}) rotate(${nod * 2.2}) `}>
      <ZaraHead face={face} open={open} blink={blink} />
    </g>
  </g>
);

// ---------- Dex ----------
const DexBody: React.FC = () => (
  <g>
    <path d="M-30 -330 L-30 -215 L30 -215 L30 -330 Z" fill={C.dSkin} {...ink} />
    {/* tee */}
    <path d="M-90 -238 L90 -238 L96 0 L-96 0 Z" fill={C.dTee} {...ink} />
    {/* vest panels */}
    <path d="M-229 0 L-226 -120 Q-222 -196 -160 -214 L-62 -240 L-74 0 Z" fill={C.dVest} {...ink} />
    <path d="M229 0 L226 -120 Q222 -196 160 -214 L62 -240 L74 0 Z" fill={C.dVest} {...ink} />
    <path d="M-214 -120 L-214 0" stroke={C.dVestShade} strokeWidth={14} />
    <path d="M214 -120 L214 0" stroke={C.dVestShade} strokeWidth={14} />
    {/* PRESS patches */}
    <g>
      <rect x={-196} y={-178} width={104} height={34} rx={3} fill={C.dVestShade} />
      <text x={-144} y={-153} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff" letterSpacing={1}>PRESS</text>
      <rect x={92} y={-178} width={104} height={34} rx={3} fill={C.dVestShade} />
      <text x={144} y={-153} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill="#fff" letterSpacing={1}>PRESS</text>
    </g>
    {/* notebook held in both hands */}
    <rect x={-70} y={-150} width={140} height={150} fill="#fff" {...ink} />
    <rect x={-70} y={-150} width={140} height={20} fill={C.red} {...ink} />
    {[-100, -76, -52, -28].map((y) => (
      <path key={y} d={`M-50 ${y} L50 ${y}`} stroke={C.dTee} strokeWidth={4} />
    ))}
    <ellipse cx={-76} cy={-70} rx={27} ry={33} fill={C.dSkin} {...ink} />
    <ellipse cx={76} cy={-70} rx={27} ry={33} fill={C.dSkin} {...ink} />
  </g>
);

const Spikes = 'M-104 -20 L-112 -96 L-82 -84 L-80 -150 L-44 -110 L-22 -168 L4 -116 L36 -172 L50 -110 L84 -150 L84 -84 L112 -96 L104 -20 C96 -60 60 -80 0 -80 C-60 -80 -96 -60 -104 -20 Z';
const DexHead: React.FC<{face: DexFace} & FaceProps> = (p) => (
  <g>
    <ellipse cx={-104} cy={8} rx={17} ry={23} fill={C.dSkin} {...ink} />
    <ellipse cx={104} cy={8} rx={17} ry={23} fill={C.dSkin} {...ink} />
    <ellipse cx={0} cy={0} rx={102} ry={114} fill={C.dSkin} {...ink} />
    <path d={Spikes} fill={C.dHair} {...ink} />
    {/* freckles */}
    {[[-62, 22], [-50, 30], [-68, 34], [62, 22], [50, 30], [68, 34]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={3.4} fill="#C98A5A" />
    ))}
    {p.face === 'alarmed' && (
      <g fill="#7FB7E6" stroke={C.navy} strokeWidth={2.5}>
        <path d="M-100 -46 Q-92 -30 -100 -24 Q-108 -30 -100 -46 Z" />
        <path d="M100 -46 Q108 -30 100 -24 Q92 -30 100 -46 Z" />
      </g>
    )}
    <Face {...p} />
  </g>
);

export const Dex: React.FC<{face: DexFace; open: number; blink: boolean; nod: number; breathe: number}> = ({face, open, blink, nod, breathe}) => (
  <g>
    <g transform={`scale(1 ${1 + breathe * 0.006})`}>
      <DexBody />
    </g>
    <g transform={`translate(0 ${-410 - breathe * 2}) rotate(${nod * 2.2})`}>
      <DexHead face={face} open={open} blink={blink} />
    </g>
  </g>
);

// ---------- Scout (body centre at 0,0, about 420 wide) ----------
export const scoutColor = (s: ScoutState) => ({patrol: C.patrol, watch: C.watch, alert: C.alert, zoom: C.zoom})[s];

export const Scout: React.FC<{state: ScoutState; t: number; shadow?: boolean}> = ({state, t, shadow = true}) => {
  const col = scoutColor(state);
  const spin = state === 'alert' ? 0.55 + 0.45 * Math.abs(Math.sin(t * 40)) : 0.75 + 0.25 * Math.abs(Math.sin(t * 22));
  const rotor = (x: number) => (
    <g>
      <ellipse cx={x} cy={-92} rx={62 * spin} ry={9} fill={C.greyLight} {...ink} strokeWidth={3.5} strokeDasharray={state === 'alert' ? '10 8' : undefined} />
      <path d={`M${x - 16} -82 L${x + 16} -82 L${x + 12} -66 L${x - 12} -66 Z`} fill={C.sLens} {...ink} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      {shadow && <ellipse cx={0} cy={210} rx={90} ry={14} fill="rgba(20,33,61,0.16)" />}
      {/* arms to the rotors */}
      <path d="M-70 -18 L-150 -66" {...ink} strokeWidth={10} stroke={C.sLens} />
      <path d="M70 -18 L150 -66" {...ink} strokeWidth={10} stroke={C.sLens} />
      <path d="M-70 -18 L-150 -66 M70 -18 L150 -66" fill="none" stroke={C.navy} strokeWidth={14} strokeLinecap="round" opacity={0.0} />
      {rotor(-158)}
      {rotor(158)}
      {/* antenna */}
      <path d="M8 -60 L18 -112" {...ink} strokeWidth={5} />
      <circle cx={19} cy={-120} r={11} fill={col} {...ink} strokeWidth={3.5} />
      {/* legs + skids */}
      <path d="M-40 52 L-58 98 M40 52 L58 98 M-84 98 L-30 98 M30 98 L84 98" fill="none" {...ink} strokeWidth={5} />
      {/* body */}
      <ellipse cx={0} cy={0} rx={92} ry={64} fill={C.sBody} {...ink} />
      <path d="M-88 18 Q0 34 88 18 Q74 60 0 64 Q-74 60 -88 18 Z" fill={C.sShade} {...ink} strokeWidth={3.5} />
      {[-40, -20, 0, 20, 40].map((x) => (
        <circle key={x} cx={x} cy={42} r={6.5} fill={col} stroke={C.navy} strokeWidth={2.5} />
      ))}
      {/* lens */}
      <circle cx={0} cy={-10} r={42} fill={C.sLens} {...ink} />
      <circle cx={0} cy={-10} r={29} fill="#fff" {...ink} strokeWidth={3} />
      {state === 'zoom' ? (
        <g>
          <circle cx={0} cy={-10} r={18} fill={C.zoom} stroke={C.navy} strokeWidth={3} />
          <circle cx={0} cy={-10} r={8} fill={C.navy} />
        </g>
      ) : (
        <circle cx={0} cy={-8} r={state === 'alert' ? 9 : 14} fill={C.navy} />
      )}
      <circle cx={6} cy={-16} r={4} fill="#fff" />
      {state === 'watch' && <path d="M-42 -10 A42 42 0 0 1 42 -10 Z" fill={C.sLens} {...ink} />}
      {state === 'zoom' && (
        <g fill="none" stroke={C.zoom} strokeWidth={6} strokeLinecap="round">
          <path d="M-62 -52 L-62 -70 L-44 -70 M62 -52 L62 -70 L44 -70 M-62 32 L-62 50 L-44 50 M62 32 L62 50 L44 50" />
        </g>
      )}
      {state === 'alert' && (
        <g>
          <path d="M-128 -10 L-150 -16 M-124 14 L-150 18 M128 -10 L150 -16 M124 14 L150 18" stroke={C.navy} strokeWidth={5} strokeLinecap="round" />
          <text x={86} y={-112} fontFamily="Inter" fontWeight={900} fontSize={54} fill={C.alert}>!</text>
        </g>
      )}
    </g>
  );
};

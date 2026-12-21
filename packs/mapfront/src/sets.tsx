// Full-screen illustrated sets (RULEBOOK section 3). Each set has a back layer and an optional
// front layer (desk, counter) drawn over the characters. All flat, 4 px navy outlines, no gradients.
import React from 'react';
import {C, D, FONT_LABEL, FONT_MONO, ink} from './theme';
import {Compass, Ocean, USMap, WorldMap, usXY} from './map';

type SetProps = {opts: Record<string, any>; t: number};
type SetDef = {back: React.FC<SetProps>; front?: React.FC<SetProps>};

const Grid: React.FC<{color?: string; step?: number}> = ({color = C.sand, step = 60}) => (
  <g>
    <rect width={1920} height={1080} fill={color} />
    {Array.from({length: Math.ceil(1920 / step) + 1}, (_, i) => (
      <path key={`v${i}`} d={`M${i * step} 0 L${i * step} 1080`} stroke={C.grid} strokeWidth={2} />
    ))}
    {Array.from({length: Math.ceil(1080 / step) + 1}, (_, i) => (
      <path key={`h${i}`} d={`M0 ${i * step} L1920 ${i * step}`} stroke={C.grid} strokeWidth={2} />
    ))}
  </g>
);

const Window: React.FC<{x: number; y: number; w: number; h: number; sky?: string; night?: boolean}> = ({x, y, w, h, sky = C.sky}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={sky} {...ink} />
    <path d={`M${x + w / 2} ${y} L${x + w / 2} ${y + h} M${x} ${y + h / 2} L${x + w} ${y + h / 2}`} {...ink} />
    <rect x={x - 10} y={y + h} width={w + 20} height={14} fill={C.cream} {...ink} />
  </g>
);

const Pin: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C.red}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 C-20 -24 -24 -38 -24 -48 A24 24 0 0 1 24 -48 C24 -38 20 -24 0 0 Z" fill={color} {...ink} />
    <circle cx={0} cy={-49} r={8} fill="#fff" />
  </g>
);

// ---------- the war room: the home set (cast bible reference image) ----------
const Monitor: React.FC<{x: number; y: number; w: number; h: number; k: number}> = ({x, y, w, h, k}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={6} fill="#0B1420" stroke="#24364F" strokeWidth={4} />
    <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx={3} fill="#12233A" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${x + 18} ${y + 24 + i * (h - 40) / 3} L${x + 18 + (w - 50) * ((k * 7 + i * 3) % 10) / 10} ${y + 24 + i * (h - 40) / 3}`} stroke={D.cyan} strokeOpacity={0.4} strokeWidth={5} strokeLinecap="round" />
    ))}
  </g>
);
const Briefing: SetDef = {
  back: ({opts, t}) => {
    const board = opts.board === 'none' || !opts.board ? (opts.board === undefined ? 'world' : 'world') : opts.board;
    return (
      <g>
        <rect width={1920} height={1080} fill={D.room} />
        {/* ceiling beams */}
        <rect x={0} y={0} width={1920} height={70} fill={D.roomDeep} />
        {[120, 560, 1360, 1800].map((x) => <path key={x} d={`M${x - 60} 0 L${x + 60} 0 L${x + 20} 70 L${x - 20} 70 Z`} fill="#1A2638" />)}
        <path d="M0 70 L1920 70" stroke="#24364F" strokeWidth={4} />
        {/* side walls with monitors */}
        <path d="M0 70 L250 110 L250 900 L0 980 Z" fill="#111D2E" />
        <path d="M1920 70 L1670 110 L1670 900 L1920 980 Z" fill="#111D2E" />
        <Monitor x={40} y={260} w={170} h={110} k={1} />
        <Monitor x={40} y={400} w={170} h={110} k={2} />
        <Monitor x={1710} y={260} w={170} h={110} k={3} />
        <Monitor x={1710} y={400} w={170} h={110} k={4} />
        {/* the big wall screen with a glowing map */}
        <rect x={270} y={110} width={1380} height={640} rx={8} fill="#08111C" stroke="#24364F" strokeWidth={8} />
        <clipPath id="wallclip"><rect x={282} y={122} width={1356} height={616} rx={4} /></clipPath>
        <g clipPath="url(#wallclip)">
          <rect x={282} y={122} width={1356} height={616} fill={D.ocean} />
          {board === 'us' ? (
            <g transform="translate(290 70) scale(0.7)"><USMap highlight={opts.highlight} /></g>
          ) : (
            <g transform="translate(270 70) scale(0.72)"><WorldMap highlight={opts.highlight} /></g>
          )}
          {(opts.pins ?? []).map(([lon, lat]: [number, number], i: number) => {
            const [x, y] = usXY(lon, lat);
            return <Pin key={i} x={290 + x * 0.7} y={70 + y * 0.7} s={0.9} />;
          })}
          {/* slow scan line */}
          <rect x={282} y={122 + ((t * 60) % 616)} width={1356} height={3} fill={D.cyan} opacity={0.12} />
        </g>
        <rect x={270} y={110} width={1380} height={640} rx={8} fill="none" stroke={D.cyan} strokeOpacity={0.25} strokeWidth={2} />
      </g>
    );
  },
  front: ({t}) => (
    <g>
      {/* the glowing map table */}
      <path d="M-40 900 L1960 900 L1960 1100 L-40 1100 Z" fill="#0B1828" stroke="#24364F" strokeWidth={4} />
      <path d="M-40 872 L1960 872 L1960 904 L-40 904 Z" fill="#132A44" stroke={D.cyan} strokeOpacity={0.6} strokeWidth={3} />
      <g opacity={0.55}>
        <path d="M120 1000 Q500 920 900 990 T1700 960" fill="none" stroke={D.amber} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-t * 30} />
        <path d="M300 1060 Q700 960 1200 1040 T1880 1010" fill="none" stroke={D.cyan} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={t * 25} />
        {[[300, 1000], [900, 990], [1500, 965]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={D.amber} />)}
      </g>
      <path d="M0 920 L1920 920" stroke={D.cyan} strokeOpacity={0.15} strokeWidth={2} />
    </g>
  ),
};

// ---------- maps ----------
const MapUS: SetDef = {
  back: ({opts}) => (
    <g>
      <Ocean />
      <USMap highlight={opts.highlight} dim={opts.dim} />
      <Compass x={1800} y={960} />
      <g transform="translate(60 1010)">
        <path d="M0 0 L200 0" stroke={D.cyan} strokeWidth={5} />
        <path d="M0 -10 L0 10 M100 -8 L100 8 M200 -10 L200 10" stroke={D.cyan} strokeWidth={4} />
        <text x={0} y={-18} fontFamily={FONT_MONO} fontWeight={600} fontSize={20} fill={D.text}>0</text>
        <text x={200} y={-18} textAnchor="end" fontFamily={FONT_MONO} fontWeight={600} fontSize={20} fill={D.text}>500 MI</text>
      </g>
    </g>
  ),
};
const MapWorld: SetDef = {
  back: ({opts}) => (
    <g>
      <Ocean />
      <WorldMap highlight={opts.highlight} />
      <Compass x={1800} y={960} />
    </g>
  ),
};

// ---------- a 1940s residential street ----------
const House: React.FC<{x: number; w: number; h: number; wall: string; roof: string; door?: string}> = ({x, w, h, wall, roof, door = C.red}) => {
  const base = 820;
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill={wall} {...ink} />
      <path d={`M${x - 24} ${base - h} L${x + w / 2} ${base - h - w * 0.42} L${x + w + 24} ${base - h} Z`} fill={roof} {...ink} />
      <rect x={x + w * 0.12} y={base - h + 40} width={w * 0.26} height={h * 0.3} fill={C.sky} {...ink} />
      <rect x={x + w * 0.62} y={base - h + 40} width={w * 0.26} height={h * 0.3} fill={C.sky} {...ink} />
      <rect x={x + w * 0.4} y={base - h * 0.42} width={w * 0.2} height={h * 0.42} fill={door} {...ink} />
      <rect x={x - 10} y={base - h * 0.52} width={w + 20} height={16} fill={C.cream} {...ink} />
    </g>
  );
};
const Tree: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-120} width={28} height={120} fill={C.woodDark} {...ink} />
    <circle cx={0} cy={-170} r={78} fill="#6E8B3D" {...ink} />
    <circle cx={-52} cy={-128} r={48} fill="#6E8B3D" {...ink} />
    <circle cx={54} cy={-130} r={50} fill="#6E8B3D" {...ink} />
  </g>
);
const Street: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill={C.sky} />
      <circle cx={1650} cy={170} r={70} fill="#F6D776" {...ink} />
      <path d="M0 640 Q300 600 600 630 T1200 620 T1920 610 L1920 820 L0 820 Z" fill="#A9BE7B" {...ink} />
      <House x={120} w={330} h={300} wall="#E7D3B0" roof="#3A4A63" />
      <House x={560} w={300} h={260} wall={C.teal} roof="#5A3A22" door={C.navy} />
      <House x={980} w={340} h={320} wall="#D9A35F" roof="#3A4A63" />
      <House x={1440} w={310} h={270} wall="#E9C9B9" roof={C.zCollar} />
      <Tree x={480} y={830} s={0.95} />
      <Tree x={1380} y={830} s={1.05} />
      <rect x={-10} y={820} width={1940} height={70} fill="#D8CDB6" {...ink} />
      <rect x={-10} y={890} width={1940} height={200} fill={C.grey} {...ink} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={60 + i * 300} y={980} width={150} height={14} fill={C.cream} />
      ))}
      {[300, 1180].map((x) => (
        <g key={x}>
          <rect x={x - 6} y={600} width={12} height={222} fill={C.navy} />
          <rect x={x - 24} y={570} width={48} height={36} rx={6} fill="#F6D776" {...ink} />
        </g>
      ))}
    </g>
  ),
};

// ---------- a grocery store interior ----------
const Shelf: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const cols = ['#D62828', '#1D6FB8', '#F4C430', '#3BA55C', '#F29E1F', '#E9C9B9'];
  const n = Math.floor(w / 58);
  return (
    <g>
      {Array.from({length: n}, (_, i) => (
        <g key={i}>
          <rect x={x + 10 + i * 58} y={y - 74} width={44} height={74} rx={6} fill={cols[(i * 7 + Math.round(y)) % cols.length]} {...ink} strokeWidth={3} />
          <rect x={x + 10 + i * 58} y={y - 50} width={44} height={20} fill={C.cream} stroke={C.navy} strokeWidth={2} />
        </g>
      ))}
      <rect x={x} y={y} width={w} height={20} fill={C.wood} {...ink} />
    </g>
  );
};
const Store: SetDef = {
  back: ({opts}) => (
    <g>
      <rect width={1920} height={1080} fill="#EADCBF" />
      <rect x={0} y={0} width={1920} height={150} fill={C.zCollar} />
      <rect x={560} y={30} width={800} height={92} rx={8} fill={C.cream} {...ink} />
      <text x={960} y={96} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={900} fontSize={54} letterSpacing={6} fill={C.navy}>{opts.sign ?? 'GROCERY'}</text>
      {[300, 470, 640].map((y) => (
        <g key={y}>
          <Shelf x={60} y={y} w={640} />
          <Shelf x={1220} y={y} w={640} />
        </g>
      ))}
      <Window x={790} y={220} w={340} h={380} />
      <rect x={0} y={760} width={1920} height={320} fill="#C9B48E" />
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d={`M${i * 170} 760 L${i * 170 - 120} 1080`} stroke="rgba(20,33,61,0.12)" strokeWidth={3} />
      ))}
    </g>
  ),
  front: () => (
    <g>
      <rect x={-20} y={860} width={1960} height={240} fill={C.wood} {...ink} />
      <rect x={-20} y={840} width={1960} height={34} fill={C.woodDark} {...ink} />
      {[200, 600, 1000, 1400, 1800].map((x) => (
        <rect key={x} x={x - 120} y={900} width={240} height={150} rx={6} fill="none" stroke={C.woodDark} strokeWidth={5} />
      ))}
    </g>
  ),
};

// ---------- a barbershop ----------
const Barbershop: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill="#DDEBE7" />
      <rect x={0} y={0} width={1920} height={60} fill={C.slate} />
      {[260, 960, 1660].map((x) => (
        <g key={x}>
          <rect x={x - 230} y={170} width={460} height={420} rx={20} fill="#BFD7DF" {...ink} />
          <path d={`M${x - 170} 250 L${x - 60} 230 M${x - 150} 300 L${x - 100} 292`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}
      <g transform="translate(1860 360)">
        <rect x={-26} y={-150} width={52} height={300} rx={22} fill="#fff" {...ink} />
        {[-120, -60, 0, 60].map((y) => (
          <path key={y} d={`M-24 ${y} L24 ${y + 40}`} stroke={C.red} strokeWidth={14} />
        ))}
        <rect x={-26} y={-150} width={52} height={300} rx={22} fill="none" {...ink} />
      </g>
      <rect x={0} y={700} width={1920} height={380} fill={C.cream} />
      {Array.from({length: 26}, (_, i) =>
        Array.from({length: 6}, (_, j) => ((i + j) % 2 ? <rect key={`${i}-${j}`} x={i * 76} y={700 + j * 64} width={76} height={64} fill={C.navy} opacity={0.85} /> : null)),
      )}
      <rect x={-10} y={690} width={1940} height={16} fill={C.navy} />
    </g>
  ),
};

// ---------- a classroom ----------
const Classroom: SetDef = {
  back: ({opts}) => (
    <g>
      <rect width={1920} height={1080} fill="#E9DFC7" />
      <rect x={310} y={110} width={1300} height={560} rx={8} fill="#2F4A3A" stroke={C.woodDark} strokeWidth={22} />
      {(opts.board ?? []).map((line: string, i: number) => (
        <text key={i} x={960} y={300 + i * 110} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={700} fontSize={70} fill="#F3EFE3" opacity={0.92} letterSpacing={2}>
          {line}
        </text>
      ))}
      <rect x={320} y={672} width={1280} height={22} fill={C.wood} {...ink} />
      <Window x={60} y={150} w={180} h={400} />
      <Window x={1680} y={150} w={180} h={400} />
      <circle cx={960} cy={60} r={0} />
      <rect x={0} y={780} width={1920} height={300} fill="#BFA77E" />
    </g>
  ),
  front: () => (
    <g>
      {[300, 960, 1620].map((x) => (
        <g key={x}>
          <rect x={x - 260} y={905} width={520} height={40} fill={C.wood} {...ink} />
          <rect x={x - 240} y={945} width={480} height={160} fill={C.woodDark} {...ink} />
        </g>
      ))}
    </g>
  ),
};

// ---------- a textile mill by the water ----------
const Mill: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill={C.sky} />
      {[[1500, 150], [1690, 120]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={44} fill="#fff" opacity={0.9} />
          <circle cx={x + 48} cy={y + 8} r={34} fill="#fff" opacity={0.9} />
        </g>
      ))}
      <rect x={1340} y={170} width={70} height={420} fill={C.brick} {...ink} />
      <rect x={1330} y={160} width={90} height={26} fill={C.navy} />
      <rect x={260} y={380} width={1400} height={410} fill={C.brick} {...ink} />
      <path d={Array.from({length: 7}, (_, i) => `M${260 + i * 200} 380 L${360 + i * 200} 300 L${460 + i * 200} 380`).join(' ')} fill={C.slate} {...ink} />
      {Array.from({length: 4}, (_, r) =>
        Array.from({length: 12}, (_, c) => (
          <rect key={`${r}-${c}`} x={300 + c * 113} y={420 + r * 88} width={70} height={56} fill="#F6D776" opacity={0.9} {...ink} strokeWidth={3} />
        )),
      )}
      <rect x={880} y={680} width={160} height={110} fill={C.navy} />
      <rect x={0} y={790} width={1920} height={60} fill="#D8CDB6" {...ink} />
      <rect x={-10} y={850} width={1940} height={240} fill="#7FA9B8" {...ink} />
      {[100, 520, 960, 1400, 1760].map((x, i) => (
        <path key={x} d={`M${x} ${910 + (i % 2) * 70} q30 -12 60 0 t60 0`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      ))}
    </g>
  ),
};

// ---------- a modest office ----------
const Office: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill="#E6E0CF" />
      <rect x={0} y={0} width={1920} height={50} fill={C.slate} />
      <g>
        <rect x={620} y={120} width={680} height={460} fill="#BFD7DF" {...ink} />
        {[[660, 380, 90, 200], [770, 300, 120, 280], [910, 410, 80, 170], [1010, 260, 110, 320], [1140, 360, 120, 220]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={i % 2 ? '#8DA4B5' : '#A7B8C4'} stroke={C.navy} strokeWidth={3} />
        ))}
        <path d="M960 120 L960 580 M620 350 L1300 350" {...ink} />
        <rect x={600} y={580} width={720} height={18} fill={C.cream} {...ink} />
      </g>
      <rect x={1460} y={360} width={260} height={440} fill={C.grey} {...ink} />
      {[400, 540, 680].map((y) => (
        <g key={y}>
          <rect x={1480} y={y} width={220} height={110} fill="#A7AEB6" {...ink} strokeWidth={3} />
          <rect x={1560} y={y + 46} width={60} height={14} rx={6} fill={C.navy} />
        </g>
      ))}
      <rect x={150} y={330} width={300} height={20} fill={C.wood} {...ink} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={170 + i * 44} y={250} width={34} height={80} fill={[C.red, C.zJacket, C.dVest, C.watch, C.navy, C.teal][i]} {...ink} strokeWidth={3} />
      ))}
      <rect x={0} y={800} width={1920} height={280} fill="#A88F6A" />
    </g>
  ),
  front: () => (
    <g>
      <rect x={180} y={880} width={1560} height={220} fill={C.woodDark} {...ink} />
      <rect x={140} y={850} width={1640} height={44} fill={C.wood} {...ink} />
      <rect x={300} y={790} width={170} height={60} fill={C.paper} {...ink} strokeWidth={3} />
      <rect x={316} y={770} width={170} height={60} fill={C.cream} {...ink} strokeWidth={3} />
      <g transform="translate(1520 850)">
        <path d="M0 0 L40 -150 L90 -150" fill="none" {...ink} strokeWidth={8} />
        <path d="M60 -150 L130 -150 L110 -110 L80 -110 Z" fill={C.zJacket} {...ink} />
      </g>
    </g>
  ),
};

// ---------- a modest house ----------
const HouseSet: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill={C.sky} />
      <path d="M0 760 Q500 720 960 740 T1920 730 L1920 1080 L0 1080 Z" fill="#A9BE7B" {...ink} />
      <g transform="translate(560 0)">
        <rect x={0} y={420} width={800} height={380} fill="#E7D3B0" {...ink} />
        <path d="M-40 420 L400 200 L840 420 Z" fill="#5A3A22" {...ink} />
        <rect x={560} y={240} width={70} height={130} fill={C.brick} {...ink} />
        {[[80, 470], [560, 470], [80, 620], [560, 620]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={160} height={110} fill={C.sky} {...ink} />
        ))}
        <rect x={340} y={600} width={120} height={200} fill={C.zJacket} {...ink} />
        <circle cx={440} cy={700} r={7} fill={C.gold} />
        <rect x={300} y={800} width={200} height={26} fill="#D8CDB6" {...ink} />
      </g>
      <Tree x={300} y={860} s={1.3} />
      <g>
        {Array.from({length: 24}, (_, i) => (
          <rect key={i} x={i * 84} y={880} width={22} height={110} fill="#fff" {...ink} strokeWidth={3} />
        ))}
        <rect x={-10} y={910} width={1940} height={18} fill="#fff" {...ink} strokeWidth={3} />
      </g>
    </g>
  ),
};

// ---------- an arena full of people (crowd moment) ----------
const Arena: SetDef = {
  back: ({t}) => {
    const skins = [C.zSkin, C.dSkin, '#8D5A3B', '#F1C9A5', '#C68E62'];
    const hairs = [C.zHair, C.dHair, '#2B2B2B', '#B07A3B', '#7A7A7A'];
    return (
      <g>
        <rect width={1920} height={1080} fill={C.slate} />
        <rect x={560} y={90} width={800} height={380} rx={12} fill={C.paper} {...ink} />
        <path d="M640 400 L1280 400" {...ink} />
        {[[680, 300], [800, 250], [920, 200], [1040, 150], [1160, 120]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={80} height={400 - y} fill={i === 4 ? C.zJacket : '#A9B97C'} {...ink} strokeWidth={3} />
        ))}
        <rect x={720} y={500} width={480} height={36} fill={C.navy} />
        <rect x={0} y={530} width={1920} height={60} fill={C.navy} />
        {Array.from({length: 6}, (_, r) =>
          Array.from({length: 22}, (_, c) => {
            const x = c * 92 + (r % 2) * 46 - 20;
            const y = 640 + r * 78;
            const k = (r * 31 + c * 17) % 5;
            const bob = Math.sin(t * 2 + c * 0.7 + r) * 2;
            return (
              <g key={`${r}-${c}`} transform={`translate(${x} ${y + bob})`}>
                <path d="M-40 70 Q-40 22 0 22 Q40 22 40 70 Z" fill={[C.dVest, C.zJacket, C.red, C.watch, C.teal][(k + c) % 5]} {...ink} strokeWidth={3} />
                <circle cx={0} cy={0} r={26} fill={skins[k]} {...ink} strokeWidth={3} />
                <path d="M-26 -2 Q-26 -28 0 -28 Q26 -28 26 -2 Q14 -16 0 -16 Q-14 -16 -26 -2 Z" fill={hairs[(k + r) % 5]} />
              </g>
            );
          }),
        )}
      </g>
    );
  },
};

// ---------- a wooden table seen from above (props) ----------
const Table: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill={C.wood} />
      {Array.from({length: 9}, (_, i) => (
        <g key={i}>
          <rect x={0} y={i * 124} width={1920} height={120} fill={i % 2 ? '#A3734A' : C.wood} />
          <path d={`M0 ${i * 124 + 122} L1920 ${i * 124 + 122}`} stroke={C.woodDark} strokeWidth={4} />
          <path d={`M${(i * 377) % 1700 + 100} ${i * 124 + 50} q60 -14 120 0`} fill="none" stroke={C.woodDark} strokeWidth={3} opacity={0.5} />
        </g>
      ))}
    </g>
  ),
};

// ---------- a long snowy hill ----------
const Hill: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill="#C9DDE6" />
      <path d="M0 360 L260 210 L470 330 L700 160 L980 340 L1240 230 L1500 360 L1920 300 L1920 600 L0 600 Z" fill="#9FB6C6" {...ink} strokeWidth={3} />
      <path d="M220 232 L260 210 L300 233 L280 250 L250 238 Z M660 182 L700 160 L742 186 L716 200 L690 190 Z" fill="#fff" />
      <path d="M-20 300 Q700 380 1200 640 T1960 1000 L1960 1100 L-20 1100 Z" fill="#FFFFFF" {...ink} />
      <path d="M-20 300 Q700 380 1200 640 T1960 1000" fill="none" stroke="#DDE8EE" strokeWidth={30} strokeLinecap="round" opacity={0.8} />
      {[[140, 520], [420, 700], [260, 900], [1500, 1040], [800, 980]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 -150 L60 -40 L-60 -40 Z M0 -100 L70 20 L-70 20 Z" fill="#4E7A4E" {...ink} strokeWidth={3} />
          <rect x={-10} y={20} width={20} height={30} fill={C.woodDark} {...ink} strokeWidth={3} />
        </g>
      ))}
    </g>
  ),
};

// ---------- the graph board (for the recurring chart) ----------
const Graph: SetDef = {
  back: () => (
    <g>
      <rect width={1920} height={1080} fill={D.room} />
      {Array.from({length: 33}, (_, i) => <path key={`v${i}`} d={`M${i * 60} 0 L${i * 60} 1080`} stroke={D.grid} strokeWidth={2} />)}
      {Array.from({length: 19}, (_, i) => <path key={`h${i}`} d={`M0 ${i * 60} L1920 ${i * 60}`} stroke={D.grid} strokeWidth={2} />)}
    </g>
  ),
};

export const SETS: Record<string, SetDef> = {
  briefing: Briefing,
  'map-us': MapUS,
  'map-world': MapWorld,
  street: Street,
  store: Store,
  barbershop: Barbershop,
  classroom: Classroom,
  mill: Mill,
  office: Office,
  house: HouseSet,
  arena: Arena,
  table: Table,
  graph: Graph,
  hill: Hill,
};
export {Pin};

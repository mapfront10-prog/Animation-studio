// Real map outlines (us-atlas, world-atlas) drawn in the flat Map Front style.
import React from 'react';
import {geoAlbersUsa, geoNaturalEarth1, geoPath} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import usTopo from 'us-atlas/states-albers-10m.json';
import worldTopo from 'world-atlas/countries-110m.json';
import {C, FONT_LABEL} from './theme';

// ---- United States (pre-projected Albers, 975 x 610) ----
const US_W = 975, US_H = 610;
export const US_SCALE = 1.7;
export const US_OX = (1920 - US_W * US_SCALE) / 2;
export const US_OY = (1080 - US_H * US_SCALE) / 2 + 10;
const albers = geoAlbersUsa().scale(1300).translate([487.5, 305]);
/** lon/lat -> picture x/y on the US map */
export const usXY = (lon: number, lat: number): [number, number] => {
  const p = albers([lon, lat]) ?? [0, 0];
  return [US_OX + p[0] * US_SCALE, US_OY + p[1] * US_SCALE];
};

type Shape = {name: string; d: string};
let usCache: {states: Shape[]; borders: string; nation: string} | null = null;
const usShapes = () => {
  if (usCache) return usCache;
  const topo = usTopo as any;
  const path = geoPath();
  const states = (feature(topo, topo.objects.states) as any).features.map((f: any) => ({name: f.properties.name, d: path(f) ?? ''}));
  const borders = path(mesh(topo, topo.objects.states, (a: any, b: any) => a !== b) as any) ?? '';
  const nation = path(feature(topo, topo.objects.nation) as any) ?? '';
  usCache = {states, borders, nation};
  return usCache;
};

export const USMap: React.FC<{highlight?: Record<string, string>; dim?: boolean}> = ({highlight = {}, dim}) => {
  const {states, borders, nation} = usShapes();
  return (
    <g transform={`translate(${US_OX} ${US_OY}) scale(${US_SCALE})`}>
      <path d={nation} fill="rgba(20,33,61,0.10)" transform="translate(4 5)" />
      {states.map((s) => (
        <path key={s.name} d={s.d} fill={highlight[s.name] ?? (dim ? '#EAE0C8' : C.land)} />
      ))}
      <path d={borders} fill="none" stroke={C.navy} strokeWidth={1.1 / US_SCALE * 1.6} strokeOpacity={0.55} />
      {Object.keys(highlight).map((n) => {
        const s = states.find((q) => q.name === n);
        return s ? <path key={n} d={s.d} fill="none" stroke={C.navy} strokeWidth={3 / US_SCALE} /> : null;
      })}
      <path d={nation} fill="none" stroke={C.navy} strokeWidth={4 / US_SCALE} strokeLinejoin="round" />
    </g>
  );
};

// ---- World (Natural Earth projection) ----
const world = geoNaturalEarth1().scale(330).translate([960, 560]);
export const worldXY = (lon: number, lat: number): [number, number] => (world([lon, lat]) as [number, number]) ?? [0, 0];
let worldCache: {countries: Shape[]; borders: string; land: string} | null = null;
const worldShapes = () => {
  if (worldCache) return worldCache;
  const topo = worldTopo as any;
  const path = geoPath(world);
  const countries = (feature(topo, topo.objects.countries) as any).features.map((f: any) => ({name: f.properties.name, d: path(f) ?? ''}));
  const borders = path(mesh(topo, topo.objects.countries, (a: any, b: any) => a !== b) as any) ?? '';
  const land = path(feature(topo, topo.objects.land) as any) ?? '';
  worldCache = {countries, borders, land};
  return worldCache;
};
export const WorldMap: React.FC<{highlight?: Record<string, string>}> = ({highlight = {}}) => {
  const {countries, borders, land} = worldShapes();
  return (
    <g>
      <path d={land} fill="rgba(20,33,61,0.10)" transform="translate(4 5)" />
      {countries.map((s, i) => (
        <path key={i} d={s.d} fill={highlight[s.name] ?? C.land} />
      ))}
      <path d={borders} fill="none" stroke={C.navy} strokeWidth={1.4} strokeOpacity={0.5} />
      <path d={land} fill="none" stroke={C.navy} strokeWidth={3.5} strokeLinejoin="round" />
    </g>
  );
};

/** map ocean with a faint survey grid, compass and scale bar */
export const Ocean: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill={C.water} />
    {Array.from({length: 25}, (_, i) => (
      <path key={`v${i}`} d={`M${i * 80} 0 L${i * 80} 1080`} stroke="rgba(20,33,61,0.08)" strokeWidth={2} />
    ))}
    {Array.from({length: 14}, (_, i) => (
      <path key={`h${i}`} d={`M0 ${i * 80} L1920 ${i * 80}`} stroke="rgba(20,33,61,0.08)" strokeWidth={2} />
    ))}
  </g>
);

export const Compass: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={46} fill={C.paper} stroke={C.navy} strokeWidth={4} />
    <path d="M0 -38 L11 0 L0 38 L-11 0 Z" fill={C.navy} />
    <path d="M0 -38 L11 0 L-11 0 Z" fill={C.red} />
    <text y={-54} textAnchor="middle" fontFamily={FONT_LABEL} fontWeight={800} fontSize={22} fill={C.navy}>N</text>
  </g>
);

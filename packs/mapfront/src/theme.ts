// Map Front palette: exact colours from the character sheets (RULEBOOK.md section 1).
export const C = {
  navy: '#14213D',
  sand: '#EFE6D2',
  paper: '#F7F1E3',
  grid: 'rgba(20,33,61,0.07)',
  red: '#D62828',
  // Zara
  zJacket: '#556B2F',
  zCollar: '#3F5224',
  zSkin: '#B97A56',
  zHair: '#1F1410',
  // Dex
  dVest: '#1D6FB8',
  dVestShade: '#155089',
  dTee: '#8A9199',
  dSkin: '#E0AC7E',
  dHair: '#5A3A22',
  // Scout
  sBody: '#F4C430',
  sShade: '#C99A12',
  sLens: '#4A5660',
  patrol: '#3BA55C',
  watch: '#F29E1F',
  alert: '#D62828',
  zoom: '#1D6FB8',
  // sets
  sky: '#CFE3E8',
  water: '#BCD3D8',
  land: '#F6EDD7',
  brick: '#B5533C',
  wood: '#9C6B3F',
  woodDark: '#7A5230',
  slate: '#2B3A55',
  teal: '#8DB8B0',
  cream: '#F4EEE0',
  grey: '#8C939B',
  greyLight: '#DDE3E8',
  mouth: '#7A1F1F',
  tongue: '#E57373',
  gold: '#E2B33C',
};
// dark-mode maps and war room (cast bible): slate backdrops, cyan map lines, amber routes
export const D = {
  room: '#0E1726', roomDeep: '#0A111C', panel: '#16243A', ocean: '#0D1B2C', land: '#1B3A58', landHi: '#255076',
  cyan: '#4FD6EA', cyanSoft: 'rgba(79,214,234,0.45)', amber: '#F2B33D', text: '#D7EEF4', grid: 'rgba(79,214,234,0.08)',
};
export const OUT = 4; // the 4 px navy outline
export const ink = {stroke: C.navy, strokeWidth: OUT, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const FONT_LABEL = 'Inter, sans-serif';
export const FONT_CAPTION = 'Oswald, sans-serif';
export const FONT_MONO = '"IBM Plex Mono", monospace';

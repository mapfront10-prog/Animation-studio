// A test sheet of every face, to compare against characters/*-sheet.jpg.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PUPPETS} from './cast';

export const CastSheet: React.FC = () => {
  const faces = ['explaining', 'skeptical', 'shock', 'smirk'] as const;
  const who = ['vance', 'nadia', 'kael'] as const;
  return (
    <AbsoluteFill style={{background: '#E9ECF0'}}>
      <svg width={1920} height={1080}>
        {who.map((w, r) => faces.map((f, i) => {
          const P = PUPPETS[w];
          return (
            <g key={w + f} transform={`translate(${240 + i * 480} ${350 + r * 350}) scale(0.5)`}>
              <P face={f} open={i === 0 ? 0.6 : 0} blink={false} nod={0} breathe={0} />
            </g>
          );
        }))}
      </svg>
    </AbsoluteFill>
  );
};

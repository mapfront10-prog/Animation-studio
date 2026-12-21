// A test sheet of every face and state, to compare against characters/*.jpg.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '@fontsource/inter/800.css';
import {Dex, Scout, Zara} from './cast';
import {C} from './theme';

export const CastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const z = ['briefing', 'skeptical', 'alarmed', 'laughing'] as const;
  const d = ['asking', 'skeptical', 'alarmed', 'laughing'] as const;
  const s = ['patrol', 'watch', 'alert', 'zoom'] as const;
  return (
    <AbsoluteFill style={{background: C.sand}}>
      <svg width={1920} height={1080}>
        {z.map((face, i) => (
          <g key={face} transform={`translate(${240 + i * 480} 360) scale(0.5)`}>
            <Zara face={face} open={i === 0 ? 0.6 : 0} blink={false} nod={0} breathe={0} />
          </g>
        ))}
        {d.map((face, i) => (
          <g key={face} transform={`translate(${240 + i * 480} 720) scale(0.5)`}>
            <Dex face={face} open={0} blink={false} nod={0} breathe={0} />
          </g>
        ))}
        {s.map((st, i) => (
          <g key={st} transform={`translate(${240 + i * 480} 900) scale(0.55)`}>
            <Scout state={st} t={f / 30} shadow={false} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

import React from 'react';

import { MerryIslandTransition } from './MerryIslandTransition';

export type LaunchTransitionPhase = 'running' | 'leaving';

interface LaunchTransitionProps {
  phase: LaunchTransitionPhase;
}

export function LaunchTransition({ phase }: LaunchTransitionProps) {
  return (
    <div
      className={`launch-transition is-${phase}`}
      role="status"
      aria-live="polite"
      aria-label="正在进入游戏制作工作台"
    >
      <MerryIslandTransition />
      <div className="launch-transition-copy">
        <strong>正在建立 New Game</strong>
        <span>像素树海岛正在成形，即将进入制作工作台</span>
      </div>
    </div>
  );
}

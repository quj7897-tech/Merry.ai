import React, { useState } from 'react';

import islandAtlas from '../assets/merry-island-assembly.png';
import treeIcon from '../assets/merry-tree-icon.png';

/** Four real assembly stages; CSS samples the atlas by time, then holds its final frame. */
export function MerryIslandTransition() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="merry-island-transition" aria-hidden="true" data-variant="merry-island-assembly-60">
      <div className="merry-island-viewport">
        <img
          className={failed ? 'merry-island-fallback' : 'merry-island-atlas'}
          src={failed ? treeIcon : islandAtlas}
          alt=""
          draggable={false}
          onError={failed ? undefined : () => setFailed(true)}
        />
        <i className="merry-water-ripple" />
        <i className="merry-water-ripple ripple-second" />
        <i className="merry-water-spark spark-one" />
        <i className="merry-water-spark spark-two" />
        <i className="merry-water-spark spark-three" />
      </div>
      <strong className="merry-transition-brand">MERRY.ai</strong>
      <span className="merry-loading-dots"><i /><i /><i /></span>
    </div>
  );
}

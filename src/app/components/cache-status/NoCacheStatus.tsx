'use client';

import { resetOperatorSiteCaches } from '@lib/site-cache/resetOperatorSiteCaches';
import React, { useState } from 'react';
import { InteractiveTooltip } from '../tooltip/InteractiveTooltip';
import './CacheStatus.css';

const NoCacheStatus: React.FC = () => {
  const [isClearing, setIsClearing] = useState(false);

  const clearAllCaches = async () => {
    if (isClearing) {
      return;
    }

    setIsClearing(true);

    try {
      await resetOperatorSiteCaches();
    } catch {
      // errors are non-fatal for operator UI
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="cache-status">
      <span className="cache-status__indicator cache-status__indicator--live">
        ●
      </span>
      <span className="cache-status__text">No Cache</span>
      <InteractiveTooltip
        content={
          <div className="info-tooltip-content">
            Sign out and clear site data and service workers (no page reload)
          </div>
        }
        delay={200}
        className="interactive-tooltip--hint"
      >
        <button
          className="cache-status__refresh"
          onClick={clearAllCaches}
          disabled={isClearing}
          aria-label="Sign out and clear all site data"
        >
          {isClearing ? '⟳' : '🧹'}
        </button>
      </InteractiveTooltip>
    </div>
  );
};

export default NoCacheStatus;
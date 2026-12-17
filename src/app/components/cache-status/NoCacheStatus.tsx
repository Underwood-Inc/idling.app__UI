'use client';

import { resetOperatorSiteCaches } from '@lib/site-cache/resetOperatorSiteCaches';
import React, { useState } from 'react';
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
      // reload is the success path; errors are non-fatal for operator UI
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
      <button
        className="cache-status__refresh"
        onClick={clearAllCaches}
        disabled={isClearing}
        title="Sign out, clear site data and service workers, then reload"
        aria-label="Sign out and clear all site data"
      >
        {isClearing ? '⟳' : '🧹'}
      </button>
    </div>
  );
};

export default NoCacheStatus;
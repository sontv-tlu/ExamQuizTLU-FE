import { useEffect, useRef } from 'react';
import { attemptAPI } from '../api';

export const useAntiCopy = (enabled = true) => {
  useEffect(() => {
    if (!enabled) return;

    const prevent = (e) => {
      e.preventDefault();
      return false;
    };

    document.addEventListener('copy', prevent);
    document.addEventListener('cut', prevent);
    document.addEventListener('contextmenu', prevent);

    return () => {
      document.removeEventListener('copy', prevent);
      document.removeEventListener('cut', prevent);
      document.removeEventListener('contextmenu', prevent);
    };
  }, [enabled]);
};

export const useScreenshotDetection = (attemptId, enabled = true) => {
  const lastReportRef = useRef(0);

  useEffect(() => {
    if (!enabled || !attemptId) return;

    const reportScreenshot = () => {
      const now = Date.now();
      if (now - lastReportRef.current < 3000) return;
      lastReportRef.current = now;
      attemptAPI.reportScreenshot(attemptId).catch(() => {});
    };

    const handleVisibilityChange = () => {
      if (document.hidden) reportScreenshot();
    };

    const handleBlur = () => reportScreenshot();

    const handleKeyDown = (e) => {
      if (e.key === 'PrintScreen') {
        reportScreenshot();
      }
      if (e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4' || e.key === '5')) {
        reportScreenshot();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [attemptId, enabled]);
};

import { useEffect } from 'react';

let activeModalLocks = 0;
let savedScrollY = 0;
let prevHtmlStyle = null;
let prevBodyStyle = null;

function applyLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeModalLocks === 0) {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    const html = document.documentElement;
    const body = document.body;

    prevHtmlStyle = {
      overflow: html.style.overflow,
      overscrollBehavior: html.style.overscrollBehavior,
    };
    prevBodyStyle = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overscrollBehavior: body.style.overscrollBehavior,
    };

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${savedScrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overscrollBehavior = 'none';
  }
  activeModalLocks += 1;
}

function releaseLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeModalLocks <= 0) return;
  activeModalLocks -= 1;
  if (activeModalLocks === 0) {
    const html = document.documentElement;
    const body = document.body;

    if (prevHtmlStyle) {
      html.style.overflow = prevHtmlStyle.overflow;
      html.style.overscrollBehavior = prevHtmlStyle.overscrollBehavior;
    }
    if (prevBodyStyle) {
      body.style.overflow = prevBodyStyle.overflow;
      body.style.position = prevBodyStyle.position;
      body.style.top = prevBodyStyle.top;
      body.style.left = prevBodyStyle.left;
      body.style.right = prevBodyStyle.right;
      body.style.width = prevBodyStyle.width;
      body.style.overscrollBehavior = prevBodyStyle.overscrollBehavior;
    }

    const restoreY = savedScrollY;
    prevHtmlStyle = null;
    prevBodyStyle = null;
    window.scrollTo(0, restoreY);
  }
}

/**
 * Prevents background page scrolling on mobile touch & Android WebView while a modal is open,
 * ensuring scroll gestures move only the foreground modal content.
 */
export function useModalScrollLock(isOpen) {
  useEffect(() => {
    if (!isOpen) return undefined;
    applyLock();
    return () => {
      releaseLock();
    };
  }, [isOpen]);
}

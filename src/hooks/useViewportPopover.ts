import React from 'react';

interface PopoverPositionOptions {
  width: number;
  placement: 'below' | 'side';
  rtl?: boolean;
  maxHeightCap?: number;
}

/**
 * Computes fixed viewport-clamped coordinates for dropdowns & tool submenus
 * so they never get clipped by overflow-x/y-auto scrollbars or overflow off-screen.
 */
export function computeViewportPopoverStyle(
  anchorEl: HTMLElement | null,
  options: PopoverPositionOptions
): React.CSSProperties {
  if (typeof window === 'undefined') return {};
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 8;
  const maxVwWidth = Math.floor(vw * 0.95);
  const maxVhHeight = Math.floor(vh * 0.85);
  const safeWidth = Math.min(options.width, maxVwWidth, vw - margin * 2);

  // On compact mobile viewports, center side tool popovers neatly above bottom dock
  if (options.placement === 'side' && vw < 640) {
    return {
      position: 'fixed',
      left: `${Math.round((vw - safeWidth) / 2)}px`,
      bottom: '84px',
      width: `${safeWidth}px`,
      maxWidth: '95vw',
      maxHeight: `${Math.min(options.maxHeightCap ?? 460, maxVhHeight, Math.round(vh * 0.68))}px`,
      overflowY: 'auto',
      overflowX: 'auto',
    };
  }

  if (!anchorEl) {
    return {
      position: 'fixed',
      left: `${Math.round((vw - safeWidth) / 2)}px`,
      top: '72px',
      width: `${safeWidth}px`,
      maxWidth: '95vw',
      maxHeight: `${Math.min(options.maxHeightCap ?? 480, maxVhHeight, vh - 96)}px`,
      overflowY: 'auto',
      overflowX: 'auto',
    };
  }

  const rect = anchorEl.getBoundingClientRect();

  if (options.placement === 'below') {
    const desiredLeft = options.rtl ? rect.left : rect.right - safeWidth;
    const clampedLeft = Math.max(margin, Math.min(vw - safeWidth - margin, desiredLeft));
    const top = Math.max(margin, Math.min(vh - 140, rect.bottom + 8));
    const maxHeight = Math.max(180, Math.min(options.maxHeightCap ?? 500, maxVhHeight, vh - top - margin));
    return {
      position: 'fixed',
      left: `${Math.round(clampedLeft)}px`,
      top: `${Math.round(top)}px`,
      width: `${safeWidth}px`,
      maxWidth: '95vw',
      maxHeight: `${Math.round(maxHeight)}px`,
      overflowY: 'auto',
      overflowX: 'auto',
    };
  }

  // Side placement next to floating <aside> toolbar (to the left in RTL, right in LTR; flips if tight)
  const gap = 10;
  let left = options.rtl ? rect.left - safeWidth - gap : rect.right + gap;
  if (left < margin) {
    left = Math.min(vw - safeWidth - margin, rect.right + gap);
  } else if (left + safeWidth > vw - margin) {
    left = Math.max(margin, rect.left - safeWidth - gap);
  }
  left = Math.max(margin, Math.min(vw - safeWidth - margin, left));

  const maxAllowedHeight = Math.min(options.maxHeightCap ?? 520, maxVhHeight, vh - margin * 2 - 48);
  const top = Math.max(margin, Math.min(vh - maxAllowedHeight - margin, rect.top));

  return {
    position: 'fixed',
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    width: `${safeWidth}px`,
    maxWidth: '95vw',
    maxHeight: `${Math.round(maxAllowedHeight)}px`,
    overflowY: 'auto',
    overflowX: 'auto',
  };
}

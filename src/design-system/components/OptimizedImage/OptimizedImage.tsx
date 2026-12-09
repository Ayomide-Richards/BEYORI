import React, { useEffect, useRef, useState } from 'react';
import './OptimizedImage.css';

export interface OptimizedImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding'> {
  /** Enforces explicit aspect ratio to prevent Cumulative Layout Shift (CLS) */
  aspectRatio?: string;
  /** Default lazy loading for limited-bandwidth optimisation; set true only for LCP hero */
  priority?: boolean;
  /** Accessible alt text (required) */
  alt: string;
}

/**
 * Low-bandwidth optimised image wrapper for BEYORI:
 * - Native lazy loading & async decoding by default
 * - Explicit aspect-ratio container preventing layout shift
 * - Graceful Mist fallback surface when offline or image fails
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  aspectRatio = '16 / 9',
  priority = false,
  alt,
  className = '',
  style,
  onLoad,
  onError,
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [rest.src]);

  return (
    <div
      className={`by-opt-img-frame ${className}`.trim()}
      style={{ aspectRatio, ...style }}
    >
      {!failed ? (
        <img
          ref={imgRef}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'low'}
          className={`by-opt-img ${loaded ? 'by-opt-img--loaded' : ''}`.trim()}
          onLoad={(e) => {
            setLoaded(true);
            onLoad?.(e);
          }}
          onError={(e) => {
            setFailed(true);
            onError?.(e);
          }}
          {...rest}
        />
      ) : (
        <div className="by-opt-img__fallback" role="img" aria-label={alt}>
          <span>{alt}</span>
        </div>
      )}
    </div>
  );
};

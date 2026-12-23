'use client';

import React from 'react';
import PromovereLoader from './PromovereLoader';

export interface BrandedLoaderProps {
  /** @deprecated Conservado por compatibilidad; el loader oficial es minimalista sin textos largos. */
  message?: string;
  /** @deprecated Conservado por compatibilidad. */
  eyebrow?: string;
  /** Si es true, ocupa toda la pantalla; si es false, se adapta al contenedor */
  fullScreen?: boolean;
  /** Progreso opcional (0 a 100) */
  progress?: number;
  /** Clases CSS adicionales */
  className?: string;
}

/**
 * Wrapper de compatibilidad hacia el único componente oficial `PromovereLoader`.
 */
export default function BrandedLoader({
  fullScreen = true,
  progress,
  className = '',
}: BrandedLoaderProps) {
  if (fullScreen) {
    return <PromovereLoader size="fullscreen" progress={progress} className={className} />;
  }

  return (
    <div
      className={`min-h-[320px] w-full flex items-center justify-center p-8 ${className}`}
    >
      <PromovereLoader size="lg" progress={progress} />
    </div>
  );
}

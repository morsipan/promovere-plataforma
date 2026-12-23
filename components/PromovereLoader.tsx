'use client';

import React, { useId } from 'react';

export type PromovereLoaderSize = 'sm' | 'md' | 'lg' | 'fullscreen';

export interface PromovereLoaderProps {
  /** Porcentaje real de carga (0 a 100). Si se omite, usa animación indeterminada fluida. */
  progress?: number;
  /** Variante de tamaño: sm | md | lg | fullscreen */
  size?: PromovereLoaderSize;
  /** Clases CSS adicionales para el contenedor */
  className?: string;
}

const SIZE_PX: Record<PromovereLoaderSize, number> = {
  sm: 38,
  md: 64,
  lg: 96,
  fullscreen: 112,
};

// Geometría exacta del anillo exterior de `public/assets/branding/promovere-loader-mark.svg`
const RING_RADIUS = 140.09;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ~880.21

/**
 * Loader minimalista oficial de Promovêre basado sin alteraciones en `Mesa de trabajo 9.svg`
 * (`public/assets/branding/promovere-loader-mark.svg`):
 * - Centro: isotipo oficial `vê` (`v` #3cac59, `ê` #1b87c7 con acento circunflejo, subrayado #4d4e4f)
 * - Contorno: pista sutil + anillo de progreso en gradiente #3cac59 → #1b87c7 (stroke-linecap round)
 */
export default function PromovereLoader({
  progress,
  size = 'md',
  className = '',
}: PromovereLoaderProps) {
  const gradId = useId();
  const isDeterminate = typeof progress === 'number' && Number.isFinite(progress);
  const clampedProgress = isDeterminate ? Math.max(0, Math.min(100, progress)) : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - clampedProgress / 100);
  const px = SIZE_PX[size] || SIZE_PX.md;

  const mark = (
    <div
      role="status"
      aria-label="Cargando"
      aria-valuemin={isDeterminate ? 0 : undefined}
      aria-valuemax={isDeterminate ? 100 : undefined}
      aria-valuenow={isDeterminate ? Math.round(clampedProgress) : undefined}
      className={`inline-flex items-center justify-center shrink-0 select-none ${
        size === 'fullscreen' ? '' : className
      }`}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3cac59" />
            <stop offset="100%" stopColor="#1b87c7" />
          </linearGradient>
        </defs>

        {/* Pista circular base sutil */}
        <circle
          cx="200"
          cy="200"
          r={RING_RADIUS}
          fill="none"
          stroke="#4d4e4f"
          strokeOpacity="0.14"
          strokeWidth="14"
        />

        {/* Anillo de progreso (determinado o indeterminado) */}
        {isDeterminate ? (
          <circle
            cx="200"
            cy="200"
            r={RING_RADIUS}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 200 200)"
            style={{ transition: 'stroke-dashoffset 180ms ease-out' }}
          />
        ) : (
          <g className="promovere-loader-indeterminate">
            <circle
              cx="200"
              cy="200"
              r={RING_RADIUS}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="14"
              strokeLinecap="round"
              className="promovere-loader-indeterminate-arc"
            />
          </g>
        )}

        {/* Trazos exactos sin alterar de Mesa de trabajo 9.svg (vê + subrayado) */}
        <path
          fill="#4d4e4f"
          d="M247.26,259.32l-93.79.14c-3.03-4.24-4.05-9.91-.65-14.16,1.66-2.08,6.1-3.43,9.17-3.44l93.49-.18c1.91,4.3,3.07,9.86.41,14.06-1.22,1.94-5.55,3.57-8.63,3.57Z"
        />
        <g>
          <path
            fill="#3cac59"
            d="M200.06,174.92c-4.37,16.7-9.85,32.29-16.91,47.62-.79,1.72-1.78,4.16-3.56,4.98-7.58,3.51-23.79,4.37-27.34-4.41-7.35-18.16-14.02-36.44-18.81-55.87,2.4-4.05,8.59-5.44,12.98-4.94,5.11-.5,9.48,2.24,10.78,7.11l10.59,39.79c4.27-14.77,6.94-29.23,10.41-44.21,2.11-2.89,7.93-2.79,11.27-2.71,3.74-.28,6.59.7,8.65,2.89,2.33,2.48,3,5.76,1.96,9.75Z"
          />
          <g>
            <path
              fill="#1b87c7"
              d="M224.33,204.81c5.7,12.51,23.87,8.04,33.96,4.01,3.04.08,5.53,5.97,5.39,8.76-.15,3.19-2.15,7.35-5.76,8.99-12.85,5.85-28.4,5.63-40.78-1.28-12.43-6.94-16.87-20.25-16.1-33.6,1.06-18.24,14.06-29.63,32.46-30.39,17.25-.71,32.25,10.33,33.04,27.98.25,5.65-3.61,9.79-9.02,10.6l-33.2,4.93ZM244.64,185.71c-2-5.57-7.17-8.44-12.96-7.2-4.87,1.05-8.93,5.03-9.19,10.92l22.15-3.72Z"
            />
            <path
              fill="#1b87c7"
              d="M241.05,153.56c-3.26-1.24-4.91-2.92-6.67-6.25-4.09,9.51-18.7,8.45-21.25,5.26-.65-.81-1.48-3.21-.52-4.48,10.94-14.57,9.6-19.03,28.5-16.46,2.93.4,4.04,2.34,5.5,4.1,3.77,4.55,7.84,8.57,10.78,13.94-3.98,5.03-10.16,6.25-16.32,3.9Z"
            />
          </g>
        </g>
      </svg>
    </div>
  );

  if (size === 'fullscreen') {
    return (
      <div
        className={`min-h-screen w-full bg-[#f9f9f9] flex items-center justify-center p-6 ${className}`}
      >
        {mark}
      </div>
    );
  }

  return mark;
}

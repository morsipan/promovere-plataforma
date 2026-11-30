'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

export interface ResponsiveVideoBackgroundProps {
  videoUrl: string;
  posterUrl?: string;
  posterAlt?: string;
  useImageOnMobile?: boolean;
  priority?: boolean;
  imageClassName?: string;
}

/**
 * Fondo de video responsive para banners y heroes:
 * - En mobile (< 768px) con `useImageOnMobile` activo y `posterUrl` disponible,
 *   NO monta ni descarga el `<video>`, mostrando la imagen estática como protagonista.
 * - En desktop (>= 768px) y sin `prefers-reduced-motion`, reproduce el video en loop
 *   silenciado con `poster`, `object-cover` y `pointer-events-none`.
 * - Si el video falla o no puede reproducirse, cae automáticamente en la imagen estática.
 */
export default function ResponsiveVideoBackground({
  videoUrl,
  posterUrl = '',
  posterAlt = 'Fondo Promovêre',
  useImageOnMobile = true,
  priority = false,
  imageClassName = 'object-cover object-center',
}: ResponsiveVideoBackgroundProps) {
  const [canPlayVideo, setCanPlayVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [videoUrl]);

  useEffect(() => {
    if (typeof window === 'undefined' || !videoUrl) {
      setCanPlayVideo(false);
      return;
    }

    const desktopMq = window.matchMedia('(min-width: 768px)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      if (reducedMotionMq.matches) {
        setCanPlayVideo(false);
        return;
      }
      if (useImageOnMobile && posterUrl && !desktopMq.matches) {
        setCanPlayVideo(false);
        return;
      }
      setCanPlayVideo(true);
    };

    evaluate();
    desktopMq.addEventListener?.('change', evaluate);
    reducedMotionMq.addEventListener?.('change', evaluate);
    return () => {
      desktopMq.removeEventListener?.('change', evaluate);
      reducedMotionMq.removeEventListener?.('change', evaluate);
    };
  }, [videoUrl, posterUrl, useImageOnMobile]);

  const showVideo = Boolean(videoUrl) && canPlayVideo && !videoFailed;
  const isWebm = /\.webm(\?|$)/i.test(videoUrl);

  return (
    <>
      {/* Respaldo estático (siempre visible en mobile cuando useImageOnMobile=true, durante SSR o si falla el video) */}
      {posterUrl ? (
        <Image
          src={posterUrl}
          alt={posterAlt}
          fill
          priority={priority}
          sizes="100vw"
          className={imageClassName}
        />
      ) : null}

      {/* Video de fondo solo en desktop (o cuando no hay imagen móvil) */}
      {showVideo ? (
        <video
          key={videoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterUrl || undefined}
          aria-hidden="true"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        >
          <source src={videoUrl} type={isWebm ? 'video/webm' : 'video/mp4'} />
        </video>
      ) : null}
    </>
  );
}

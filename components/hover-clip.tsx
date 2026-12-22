"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Extrait animé d'un site, joué au survol (ou au focus clavier) de la carte `[data-clip-card]` parente.
 * L'aller-retour est déjà dans le fichier : `loop` suffit. Rien n'est téléchargé avant le premier survol ;
 * au doigt et avec prefers-reduced-motion, la capture fixe reste affichée.
 */
export function HoverClip({ src, className = '' }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const video = ref.current;
    const card = video?.closest('[data-clip-card]');
    if (!video || !card) return;

    const play = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!video.src) video.src = src;
      // play() est rejeté si la souris ressort avant le chargement : la capture reste affichée
      video.play().catch(() => undefined);
    };
    const stop = () => {
      setVisible(false);
      video.pause();
      if (video.src) video.currentTime = 0;
    };
    const onEnter = (e: Event) => {
      if ((e as PointerEvent).pointerType === 'mouse') play();
    };
    const onFocus = (e: Event) => {
      if ((e.target as Element).matches(':focus-visible')) play();
    };

    card.addEventListener('pointerenter', onEnter);
    card.addEventListener('pointerleave', stop);
    card.addEventListener('focusin', onFocus);
    card.addEventListener('focusout', stop);
    return () => {
      card.removeEventListener('pointerenter', onEnter);
      card.removeEventListener('pointerleave', stop);
      card.removeEventListener('focusin', onFocus);
      card.removeEventListener('focusout', stop);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setVisible(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition duration-300 ${visible ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}

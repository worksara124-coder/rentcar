"use client";

import { useCallback, useEffect, useRef } from "react";
import { FRAME_COUNT, SEQUENCE_BASE, framePath, loadOrder, type FrameSet } from "./frames";

/** Couleur du fond studio de la vidéo, reprise sur tout le site */
const BG = "#d6d7d3";

export type SequenceOptions = {
  /** Dossier de la séquence dans /public (ex. "/sequence/v3") */
  base?: string;
  /** Zoom maximal sur écran horizontal (1 = image entière, Infinity = plein cadre) */
  landscapeZoom?: number;
  /** Zoom maximal sur écran vertical */
  portraitZoom?: number;
  /** Ne charge les images qu'à l'approche de la section */
  lazy?: boolean;
};

/**
 * Charge la séquence d'images et dessine l'image demandée sur un canvas,
 * en mode "cover", nette sur les écrans haute densité.
 */
export function useFrameSequence(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  { base = SEQUENCE_BASE, landscapeZoom = 1, portraitZoom = 1, lazy = false }: SequenceOptions = {},
) {
  const images = useRef<(HTMLImageElement | null)[]>(Array.from({ length: FRAME_COUNT }, () => null));
  const current = useRef(0);
  const drawn = useRef(-1);
  const raf = useRef(0);

  const nearestLoaded = (index: number): HTMLImageElement | null => {
    const list = images.current;
    for (let d = 0; d < FRAME_COUNT; d++) {
      const a = list[index - d];
      if (a) return a;
      const b = list[index + d];
      if (b) return b;
    }
    return null;
  };

  const paint = useCallback(() => {
    raf.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    const img = nearestLoaded(current.current);
    if (!img) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    // Le plan reste entier : on ne zoome jamais au-delà de MAX_ZOOM × la taille "contenue"
    const contain = Math.min(cw / iw, ch / ih);
    const cover = Math.max(cw / iw, ch / ih);
    const scale = Math.min(cover, contain * (cw < ch ? portraitZoom : landscapeZoom));
    const w = iw * scale;
    const h = ih * scale;
    const x = (cw - w) / 2;
    // Sur écran vertical, l'image est placée un peu au-dessus du centre pour laisser la place aux textes
    const y = h < ch ? (ch - h) * (cw < ch ? 0.36 : 0.5) : (ch - h) / 2;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, w, h);
    // Fondus vers le noir sur les bords quand l'image ne remplit pas l'écran
    const fade = (ax: number, ay: number, bx: number, by: number) => {
      const g = ctx.createLinearGradient(ax, ay, bx, by);
      g.addColorStop(0, BG);
      g.addColorStop(1, "rgba(214,215,211,0)");
      ctx.fillStyle = g;
      if (ax === bx) ctx.fillRect(0, Math.min(ay, by), cw, Math.abs(by - ay));
      else ctx.fillRect(Math.min(ax, bx), 0, Math.abs(bx - ax), ch);
    };
    if (y > 1) {
      const f = h * 0.18;
      fade(0, y, 0, y + f);
      fade(0, y + h, 0, y + h - f);
    }
    if (x > 1) {
      const f = w * 0.12;
      fade(x, 0, x + f, 0);
      fade(x + w, 0, x + w - f, 0);
    }
    drawn.current = current.current;
  }, [canvasRef, landscapeZoom, portraitZoom]);

  const render = useCallback(
    (index: number, force = false) => {
      const i = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(index)));
      if (!force && i === drawn.current && images.current[i]) return;
      current.current = i;
      if (!raf.current) raf.current = requestAnimationFrame(paint);
    },
    [paint],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const set: FrameSet = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
    let cancelled = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.max(1, Math.round(clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(clientHeight * dpr));
      drawn.current = -1;
      render(current.current, true);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const queue = loadOrder(FRAME_COUNT);
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = framePath(set, i, base);
        const done = () => {
          if (!cancelled && img.naturalWidth) {
            images.current[i] = img;
            // Redessine si cette image est plus proche de la position courante
            if (Math.abs(i - current.current) <= Math.abs(drawn.current - current.current) || drawn.current < 0) {
              render(current.current, true);
            }
          }
          resolve();
        };
        img.decode().then(done, done);
      });

    const worker = async () => {
      while (!cancelled && queue.length) {
        const next = queue.shift();
        if (next !== undefined) await load(next);
      }
    };
    // La première image d'abord, puis 6 chargements en parallèle
    queue.splice(queue.indexOf(0), 1);
    const start = () =>
      load(0).then(() => {
        if (!cancelled) for (let k = 0; k < 6; k++) void worker();
      });
    let io: IntersectionObserver | null = null;
    if (lazy && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            void start();
          }
        },
        { rootMargin: "150% 0px" },
      );
      io.observe(canvas);
    } else {
      void start();
    }

    return () => {
      cancelled = true;
      observer.disconnect();
      io?.disconnect();
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
      drawn.current = -1;
    };
  }, [canvasRef, render, base, lazy]);

  return render;
}

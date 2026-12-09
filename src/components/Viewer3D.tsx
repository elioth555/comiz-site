"use client";

import { createElement, useEffect, useState } from "react";
import type { Dims } from "@/data/types";

/**
 * Aperçu 3D interactif (rotation, zoom) + réalité augmentée sur mobile
 * (« Voir chez moi » : AR Quick Look sur iPhone, Scene Viewer sur Android).
 * Le modèle est étiré selon les dimensions choisies : aperçu indicatif.
 */
export function Viewer3D({ src, poster, base, dims, alt }: { src: string; poster: string; base: Dims; dims: Dims; alt: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    import("@google/model-viewer").then(() => setReady(true));
  }, []);
  const scale = `${(dims.w / base.w).toFixed(3)} ${(dims.h / base.h).toFixed(3)} ${(dims.d / base.d).toFixed(3)}`;
  if (!ready) return <div className="w-full h-full shimmer" />;
  return createElement(
    "model-viewer",
    {
      src,
      poster,
      alt,
      "camera-controls": true,
      "auto-rotate": true,
      "touch-action": "pan-y",
      "shadow-intensity": "1",
      exposure: "1.05",
      ar: true,
      "ar-modes": "webxr scene-viewer quick-look",
      "ar-scale": "fixed",
      scale,
      style: { width: "100%", height: "100%", background: "transparent" },
    },
    createElement(
      "button",
      {
        slot: "ar-button",
        className: "absolute bottom-3 right-3 btn-primary !py-2 !px-4 !text-sm",
      },
      "Voir chez moi en AR"
    )
  );
}

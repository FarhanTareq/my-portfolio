"use client";

import { ANIMATION_PRESETS, getAnimationMeta, resolveAnimation } from "@/lib/animations";
import type { AnimationPreset, ProjectImage } from "@/lib/types";

export function AnimationPicker({
  value,
  images,
  onChange,
}: {
  value: AnimationPreset;
  images: ProjectImage[];
  onChange: (value: AnimationPreset) => void;
}) {
  const resolved = resolveAnimation(value, images);

  return (
    <>
      <div className="admin-anim-grid">
        {ANIMATION_PRESETS.map((preset) => (
          <button
            type="button"
            key={preset.id}
            className={`admin-anim${value === preset.id ? " on" : ""}`}
            onClick={() => onChange(preset.id)}
          >
            <span className="admin-anim-preview" aria-hidden="true" />
            <b>{preset.label}</b>
            <small>
              {preset.minImages}+ images · ideal {preset.idealImages}
            </small>
          </button>
        ))}
      </div>
      {value === "auto" ? (
        <div className="admin-note" style={{ marginTop: 10 }}>
          Auto will currently use <b>{getAnimationMeta(resolved).label}</b> based on the uploaded images.
        </div>
      ) : null}
    </>
  );
}

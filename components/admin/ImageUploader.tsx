"use client";

import { useRef, useState } from "react";
import { useUploadThing } from "@/lib/uploadthing-client";
import type { ProjectImage } from "@/lib/types";

type UploadedData = {
  url: string;
  key: string;
  name: string;
  size: number;
  uploadedBy: string;
};

async function measure(url: string) {
  return new Promise<{ width?: number; height?: number }>((resolve) => {
    if (typeof window === "undefined") {
      resolve({});
      return;
    }
    const image = new window.Image();
    image.onload = () =>
      resolve({
        width: image.naturalWidth || undefined,
        height: image.naturalHeight || undefined,
      });
    image.onerror = () => resolve({});
    image.src = url;
  });
}

function cleanName(name?: string) {
  if (!name) return "";
  return name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

export function ImageUploader({
  images,
  onChange,
  uploadsEnabled,
}: {
  images: ProjectImage[];
  onChange: (images: ProjectImage[]) => void;
  uploadsEnabled: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [manualUrl, setManualUrl] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const { startUpload, isUploading } = useUploadThing("projectImage", {
    onClientUploadComplete: (results) => {
      void (async () => {
        const additions: ProjectImage[] = [];
        for (const result of results) {
          const file = result as unknown as {
            url?: string;
            key?: string;
            name?: string;
            serverData?: UploadedData;
          };
          const data = file.serverData;
          const url = data?.url || file.url;
          if (!url) continue;
          const size = await measure(url);
          additions.push({
            url,
            key: data?.key || file.key,
            alt: cleanName(data?.name || file.name) || "Project screenshot",
            ...size,
          });
        }
        if (additions.length) onChange([...images, ...additions]);
      })();
    },
    onUploadError: (uploadError) => {
      setError(uploadError.message || "Upload failed. Check that UPLOADTHING_TOKEN is set.");
    },
  });

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    try {
      await startUpload(Array.from(files));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function addManual() {
    const url = manualUrl.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url) && !url.startsWith("/")) {
      setError("Enter a full image URL (https://…) or a path starting with /.");
      return;
    }
    setAdding(true);
    setError("");
    const size = await measure(url);
    onChange([...images, { url, alt: "Project screenshot", ...size }]);
    setManualUrl("");
    setAdding(false);
  }

  function patch(index: number, next: Partial<ProjectImage>) {
    onChange(images.map((image, imageIndex) => (imageIndex === index ? { ...image, ...next } : image)));
  }

  function removeAt(index: number) {
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <>
      <div className="admin-uploader">
        {!uploadsEnabled ? (
          <div className="admin-note">
            UPLOADTHING_TOKEN is not set yet. Add it to .env.local to enable uploads, or paste image
            URLs below.
          </div>
        ) : null}
        <div
          className="admin-drop"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleFiles(event.dataTransfer.files);
          }}
        >
          <strong>{isUploading ? "Uploading…" : "Drop screenshots here"}</strong>
          <span>
            Portrait shots become phones, wide shots become a browser, and many shots become a wall.
          </span>
          <button
            className="admin-btn sm"
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={isUploading}
          >
            Choose files
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(event) => void handleFiles(event.target.files)}
          />
        </div>
        <div className="admin-actions">
          <input
            className="admin-input"
            style={{ flex: 1, minWidth: 180 }}
            value={manualUrl}
            onChange={(event) => setManualUrl(event.target.value)}
            placeholder="Paste an image URL (https://…)"
          />
          <button
            className="admin-btn sm"
            type="button"
            onClick={() => void addManual()}
            disabled={adding || !manualUrl.trim()}
          >
            {adding ? "Adding…" : "Add URL"}
          </button>
        </div>
        {error ? <div className="admin-error">{error}</div> : null}
      </div>

      {images.length ? (
        <div className="admin-images" style={{ marginTop: 12 }}>
          {images.map((image, index) => (
            <figure className="admin-image" key={`${image.url}-${index}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" width={image.width} height={image.height} loading="lazy" />
              <div className="admin-image-tools">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label="Move earlier"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === images.length - 1}
                  aria-label="Move later"
                >
                  ↓
                </button>
                <button type="button" onClick={() => removeAt(index)} aria-label="Remove image">
                  ×
                </button>
              </div>
              <input
                value={image.caption ?? ""}
                onChange={(event) =>
                  patch(index, {
                    caption: event.target.value,
                    alt: image.alt || event.target.value || "Project screenshot",
                  })
                }
                placeholder="Caption (optional)"
              />
            </figure>
          ))}
        </div>
      ) : null}
    </>
  );
}

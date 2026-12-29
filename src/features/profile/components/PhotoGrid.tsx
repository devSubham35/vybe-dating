import { useRef } from "react";
import { Camera, LoaderCircle, Plus, Star, X } from "lucide-react";
import { imageTypes } from "../schemas/upload";
import { GuidedLabel } from "@/components/shared/GuidedLabel";
import type { Photo } from "../types";

export function PhotoGrid({
  photos,
  update,
  upload,
  uploading,
}: {
  photos: Photo[];
  update: (photos: Photo[]) => void;
  upload: (files: File[]) => void;
  uploading: string | null;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const busy = !!uploading;
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between text-sm font-semibold">
        <GuidedLabel
          label="Photos"
          tip="Choose 1–6 photos, up to 6 MB each. JPEG, PNG and WebP are supported. Your first photo is the cover, so pick one that clearly shows your face."
        />
        <span
          className="text-muted-foreground font-medium tabular-nums"
          aria-live="polite"
        >
          {uploading ?? photos.length + " / 6"}
        </span>
      </div>
      <input
        ref={picker}
        type="file"
        multiple
        disabled={photos.length >= 6 || busy}
        hidden
        aria-label="Upload profile photo"
        accept={imageTypes.join(",")}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) upload(files);
        }}
      />
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: 6 }, (_, index) => {
          const photo = photos[index];
          const first = index === 0;
          const active = busy && index === photos.length;
          if (!photo)
            return (
              <button
                key={index}
                type="button"
                disabled={busy}
                aria-label={
                  first ? "Add cover photo" : "Add photo " + (index + 1)
                }
                onClick={() => picker.current?.click()}
                className={
                  "flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed transition-colors enabled:hover:border-accent-foreground enabled:hover:bg-primary/10 enabled:hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait " +
                  (active ? "" : "disabled:opacity-40 ") +
                  (first || active
                    ? "bg-primary/5 border-accent-foreground text-accent-foreground"
                    : "bg-secondary border-input text-muted-foreground")
                }
              >
                {active ? (
                  <LoaderCircle className="motion-safe:animate-spin" />
                ) : first ? (
                  <>
                    <Camera className="size-6 sm:size-8" strokeWidth={1.7} />
                    <span className="text-xs font-semibold sm:text-sm">
                      Add photo
                    </span>
                  </>
                ) : (
                  <Plus className="size-6 sm:size-8" strokeWidth={1.6} />
                )}
              </button>
            );
          return (
            <div
              key={photo.key}
              className="relative aspect-square overflow-hidden rounded-2xl bg-secondary"
            >
              <img
                src={photo.url}
                alt={"Photo " + (index + 1)}
                className="absolute inset-0 size-full object-cover"
              />
              <button
                type="button"
                disabled={busy}
                aria-label={"Remove photo " + (index + 1)}
                onClick={() => update(photos.filter((p) => p !== photo))}
                className="absolute top-1 right-1 sm:top-2 sm:right-2 grid size-7 sm:size-8 place-items-center rounded-full bg-black/70 text-white enabled:hover:bg-black disabled:cursor-wait disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X size={16} />
              </button>
              <button
                type="button"
                disabled={first || busy}
                aria-label={
                  first ? "Cover" : "Make photo " + (index + 1) + " the cover"
                }
                title={first ? "Cover" : "Make cover"}
                onClick={() =>
                  update([photo, ...photos.filter((p) => p !== photo)])
                }
                className={
                  "absolute bottom-1 left-1 sm:bottom-2 sm:left-2 inline-flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-semibold focus-visible:ring-2 focus-visible:ring-ring " +
                  (first
                    ? "bg-primary text-primary-foreground"
                    : "bg-black/70 text-white enabled:hover:bg-black disabled:cursor-wait disabled:opacity-40")
                }
              >
                <Star size={13} fill={first ? "currentColor" : "none"} />
                {first ? (
                  "Cover"
                ) : (
                  <span className="hidden sm:inline">Make cover</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
      <small>
        {photos.length === 6
          ? "Photo limit reached."
          : photos.length === 5
            ? "Choose one more photo."
            : `Select up to ${6 - photos.length} photos at once.`}{" "}
        JPG, PNG or WebP · Up to 6 MB each
      </small>
    </div>
  );
}

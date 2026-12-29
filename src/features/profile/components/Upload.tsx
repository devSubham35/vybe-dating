"use client";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { imageTypes, uploadForm } from "../schemas/upload";
import { ImagePlus } from "lucide-react";
import { useUpload } from "../hooks/useProfile";
import type { Photo } from "../types";
export function Upload({
  label,
  done,
  iconOnly = false,
}: {
  label: string;
  done: (photo: Photo) => void;
  iconOnly?: boolean;
}) {
  const { busy, upload } = useUpload();
  const { setValue, error, describe, handleSubmit } =
    useValidatedForm(uploadForm);
  const submit = handleSubmit(({ file }) => upload(file, done));
  return (
    <label
      className={
        iconOnly
          ? "flex shrink-0 items-center justify-center rounded-full p-2 text-muted-foreground hover:text-accent-foreground focus-within:ring-2 focus-within:ring-ring"
          : "row cursor-pointer p-3 bg-secondary rounded-xl hover:text-primary"
      }
    >
      <ImagePlus className={iconOnly ? "size-5" : undefined} />
      <span className={iconOnly ? "sr-only" : undefined}>
        {busy ? "Uploading…" : label}
      </span>
      <input
        className="sr-only"
        disabled={busy}
        type="file"
        accept={imageTypes.join(",")}
        {...describe("file")}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setValue("file", file);
            void submit();
          }
          e.target.value = "";
        }}
      />
      {iconOnly ? (
        <span className="absolute bottom-full left-0 mb-2 rounded-lg bg-card shadow-lg empty:hidden not-empty:p-2">
          {busy ? "Uploading…" : error("file")}
        </span>
      ) : (
        error("file")
      )}
    </label>
  );
}

"use client";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { imageTypes, uploadForm } from "../schemas/upload";
import { ImagePlus } from "lucide-react";
import { useUpload } from "../hooks/useProfile";
import type { Photo } from "../types";
export function Upload({
  label,
  done,
}: {
  label: string;
  done: (photo: Photo) => void;
}) {
  const { busy, upload } = useUpload();
  const { setValue, error, describe, handleSubmit } =
    useValidatedForm(uploadForm);
  const submit = handleSubmit(({ file }) => upload(file, done));
  return (
    <label className="row cursor-pointer p-3 bg-secondary rounded-xl hover:text-primary">
      <ImagePlus />
      {busy ? "Uploading…" : label}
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
      {error("file")}
    </label>
  );
}

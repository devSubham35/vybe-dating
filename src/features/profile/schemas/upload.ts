import { z } from "zod";
export const imageTypes = ["image/png", "image/jpeg", "image/webp"];
export const uploadForm = z.object({
  file: z
    .file()
    .min(1, "Choose a non-empty image.")
    .max(6000000, "Choose an image up to 6 MB.")
    .mime(imageTypes, "Choose a PNG, JPEG or WebP image."),
});

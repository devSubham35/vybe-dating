import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import sharp from "sharp";
import { db } from "./db";
import { media } from "./db/tables";
import { ApiError } from "./http";
import { and, eq, inArray } from "drizzle-orm";
const storage = new S3Client({
  forcePathStyle: true,
  requestChecksumCalculation: "WHEN_REQUIRED",
});
const object = (Key: string) => ({ Bucket: "uploads", Key });
export const sign = (key: string) =>
  getSignedUrl(storage, new GetObjectCommand(object(key)), { expiresIn: 900 });
export const remove = (key: string) =>
  storage.send(new DeleteObjectCommand(object(key)));
export async function owned(id: string, keys: string[]) {
  const rows = await db
    .select()
    .from(media)
    .where(and(eq(media.userId, id), inArray(media.key, keys)));
  if (rows.length !== keys.length) throw new ApiError("Invalid image", 403);
}
export async function upload(id: string, r: Request) {
  if (Number(r.headers.get("content-length") || Infinity) > 6_100_000)
    throw new ApiError("Choose an image under 6 MB", 413);
  const file = (await r.formData()).get("file");
  if (!(file instanceof File) || file.size > 6000000)
    throw new ApiError("Invalid image");
  const image = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 24000000,
  });
  const meta = await image.metadata().catch(() => null);
  if (!meta || !["jpeg", "png", "webp"].includes(meta.format))
    throw new ApiError("Use JPG, PNG or WebP");
  const Body = await image
    .rotate()
    .resize(1440, 1440, { fit: "inside", withoutEnlargement: true })
    .webp()
    .toBuffer();
  const key = id + "/" + crypto.randomUUID() + ".webp";
  await storage.send(
    new PutObjectCommand({ ...object(key), Body, ContentType: "image/webp" }),
  );
  await db.insert(media).values({ key, userId: id });
  return { key, url: await sign(key) };
}

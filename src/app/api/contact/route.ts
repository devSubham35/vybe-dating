import { readJson } from "@/lib/requestBody";
import { route, limit } from "@/lib/http";
import { contactForm } from "@/features/marketing/schemas/contact";
import { db } from "@/lib/db";
import { contact } from "@/lib/db/tables";
export const POST = route(async (r) => {
  await limit("contact", 30);
  const data = contactForm.parse(await readJson(r));
  await db
    .insert(contact)
    .values({ email: data.email, body: "[" + data.topic + "] " + data.body });
  return true;
}, 201);

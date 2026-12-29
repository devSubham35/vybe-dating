"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { Combo } from "@/components/shared/Combo";
import { useAction } from "@/hooks/useApi";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { API_ENDPOINTS } from "@/api/endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactForm } from "../schemas/contact";
import type { z } from "zod";
export function Contact() {
  const topics = contactForm.shape.topic.unwrap().options;
  const { field, error, handleSubmit, setValue, watch } = useValidatedForm(
    contactForm,
    { defaultValues: { topic: "Account" } },
  );
  const send = useAction<z.output<typeof contactForm>>(API_ENDPOINTS.CONTACT);
  return send.isSuccess ? (
    <p>Thanks. Your message is in our support inbox.</p>
  ) : (
    <SubmitForm
      pending={send.isPending}
      className="w-full"
      onSubmit={handleSubmit((data) => send.mutate(data))}
    >
      <Combo
        label="Topic"

        searchPlaceholder="Search topics"
        options={topics}
        value={[watch("topic") ?? "Account"]}
        change={([v]) =>
          setValue(
            "topic",
            topics.find((t) => t === v),
            { shouldValidate: true },
          )
        }
      />
      {error("topic")}
      <label>
        Email
        <Input {...field("email")} type="email" placeholder="you@example.com" />
        {error("email")}
      </label>
      <label>
        Message
        <Textarea {...field("body")} placeholder="How can we help?" />
        {error("body")}
      </label>
      <Button disabled={send.isPending}>Send message</Button>
    </SubmitForm>
  );
}

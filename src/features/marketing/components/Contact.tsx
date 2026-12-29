"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useAction } from "@/hooks/useApi";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { API_ENDPOINTS } from "@/api/endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactForm } from "../schemas/contact";
import {
  CircleCheck,
  Crown,
  MessageCircle,
  UserRound,
  LoaderCircle,
  Mail,
  Send,
  ShieldCheck,
} from "lucide-react";
import type { z } from "zod";
const topicIcons = {
  Account: UserRound,
  Membership: Crown,
  Feedback: MessageCircle,
  Safety: ShieldCheck,
};
export function Contact() {
  const topics = contactForm.shape.topic.unwrap().options;
  const {
    field,
    error,
    handleSubmit,
    watch,
    reset,
    formState: { isValid },
  } = useValidatedForm(contactForm, {
    mode: "onTouched",
    defaultValues: { topic: "Account" },
  });
  const send = useAction<z.output<typeof contactForm>>(API_ENDPOINTS.CONTACT);
  const length = watch("body")?.trim().length ?? 0;
  return send.isSuccess ? (
    <div className="stack items-center py-12 text-center">
      <CircleCheck className="size-12 text-primary" aria-hidden />
      <h2 role="status">Message sent</h2>
      <p>Thanks. Your message is in our support inbox.</p>
      <Button
        variant="outline"
        onClick={() => {
          reset();
          send.reset();
        }}
      >
        Send another message
      </Button>
    </div>
  ) : (
    <SubmitForm
      pending={send.isPending}
      className="w-full gap-5 lg:gap-6"
      onSubmit={handleSubmit((data) => send.mutate(data))}
    >
      <fieldset className="min-w-0">
        <legend className="mb-4 text-2xl font-bold tracking-tight lg:text-3xl">
          What can we help with?
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:flex md:grid xl:flex">
          {topics.map((topic) => {
            const Icon = topicIcons[topic];
            return (
              <label key={topic} className="cursor-pointer">
                <input
                  type="radio"
                  {...field("topic")}
                  value={topic}
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-2 sm:px-3 transition-colors peer-not-checked:hover:bg-muted peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  <Icon size={15} aria-hidden />
                  {topic}
                </span>
              </label>
            );
          })}
        </div>
        {error("topic")}
      </fieldset>
      <label>
        <span className="row justify-between gap-y-1">
          Email {error("email")}
        </span>
        <span className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            {...field("email")}
            type="email"
            autoComplete="email"
            aria-label="Email"
            className="h-12 rounded-xl bg-card pl-10 dark:bg-card"
            placeholder="you@example.com"
          />
        </span>
      </label>
      <label>
        <span className="row justify-between gap-y-1">
          Message
          {error("body") ?? (
            <span className="text-xs tabular-nums text-muted-foreground">
              {length < 5 ? "5–1,500 characters" : `${length} / 1,500`}
            </span>
          )}
        </span>
        <Textarea
          {...field("body")}
          aria-label="Message"
          className="h-40 resize-none field-sizing-fixed overflow-y-auto rounded-xl bg-card py-3 dark:bg-card"
          placeholder="Tell us a little more…"
        />
      </label>
      <p className="-mt-2 flex items-start gap-2 text-sm">
        <ShieldCheck
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        Never include passwords or payment details.
      </p>
      {send.isError && (
        <p role="alert">We couldn’t send your message. Please try again.</p>
      )}
      <Button
        className="h-12 sm:w-fit sm:px-6 disabled:bg-primary/15 disabled:text-muted-foreground disabled:opacity-100"
        disabled={!isValid || send.isPending}
      >
        {send.isPending ? (
          <>
            <LoaderCircle className="animate-spin" /> Sending…
          </>
        ) : (
          <>
            Send message <Send />
          </>
        )}
      </Button>
    </SubmitForm>
  );
}

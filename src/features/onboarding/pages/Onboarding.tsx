"use client";
import Link from "next/link";
import { Results } from "@/components/shared/Results";
import { Feedback } from "@/components/shared/Feedback";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { Setup } from "../components/Setup";
import { useDraft } from "../hooks/useSetup";
import { steps, fields, type Step } from "../schemas/steps";
import type { Edit } from "../types";
export function Wizard({ step }: { step?: Step }) {
  const query = useDraft();
  return (
    <Results query={query} layout={step === "upload" ? "photos" : "form"}>
      {(draft) => {
        const current =
          step ??
          steps.find((s) => !fields[s].safeParse(draft.data).success) ??
          "range";
        return (
          <Setup key={current} initial={draft} step={current} editing={false} />
        );
      }}
    </Results>
  );
}
export function Editor({ step }: { step: Edit | "ready" }) {
  const query = useProfile();
  return (
    <Results
      query={query}
      layout={
        step === "edit" ? "edit-profile" : step === "photos" ? "photos" : "form"
      }
    >
      {(self) =>
        !self ? (
          <Link className="menu-link" href="/onboarding">
            Finish setting up your profile →
          </Link>
        ) : step === "ready" ? (
          <Feedback state="ready" />
        ) : (
          <Setup
            key={step}
            initial={{ data: self, urls: self.urls }}
            step={step}
            editing
          />
        )
      }
    </Results>
  );
}
export default function Onboarding() {
  const query = useProfile();
  return (
    <Results query={query} layout="form">
      {(self) => (self ? <Editor step="edit" /> : <Wizard />)}
    </Results>
  );
}

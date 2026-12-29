"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Results } from "@/components/shared/Results";
import { Pending } from "@/components/shared/Pending";
import { ProfileGallery } from "../components/ProfileGallery";
import { interestIcons } from "../interestIcons";
import { useProfile, useVerification } from "../hooks/useProfile";
import { Upload } from "../components/Upload";
import { useViewer } from "@/providers/auth-provider";
import {
  Clock3,
  LockKeyhole,
  Mail,
  Pencil,
  SlidersHorizontal,
  ShieldCheck,
  Heart,
  Sun,
  UserRound,
  Sparkles,
} from "lucide-react";
import { ProfileSetup } from "@/features/onboarding/components/ProfileSetup";
import { Setup } from "@/features/onboarding/components/Setup";

export default function Profile() {
  const [editingInterests, setEditingInterests] = useState(false);
  const query = useProfile(),
    verify = useVerification(),
    user = useViewer();
  useEffect(() => {
    // The profile can finish loading after the browser's initial anchor scroll.
    const { hash } = window.location;
    if (query.isSuccess && hash === "#edit-interests") {
      setEditingInterests(true);
      window.history.replaceState(null, "", "/profile");
    }
    if (
      query.isSuccess &&
      (hash === "#preferences" || hash === "#advanced-filters")
    )
      document.getElementById("preferences")?.scrollIntoView();
  }, [query.isSuccess]);
  const verification = !user.emailVerified && (
    <Button asChild variant="outline">
      <Link
        href="/verify"
        onClick={() => {
          try {
            sessionStorage.setItem("verify", user.email);
          } catch {
            // The verification form also accepts manual email entry.
          }
        }}
      >
        <Mail /> Verify email
      </Link>
    </Button>
  );
  if (query.isPending) return <Pending layout="profile" />;
  if (query.data === null)
    return (
      <ProfileSetup title="My profile" profile>
        {verification}
      </ProfileSetup>
    );
  return (
    <Results query={query} layout="profile">
      {(data) =>
        data && (
          <section className="grid gap-5 sm:gap-7">
            <header className="flex flex-wrap items-center gap-3">
              <h1 className="mr-auto text-3xl sm:text-5xl">My profile</h1>
              <Button asChild>
                <Link href="/profile/edit">
                  <Pencil aria-hidden />
                  Edit profile
                </Link>
              </Button>
            </header>
            <div className="grid items-start gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-7">
              <ProfileGallery profile={data} />
              <div className="grid min-w-0 gap-5">
                <div className="divide-y rounded-3xl border bg-card px-5 sm:px-7">
                  <section className="py-5 sm:py-6">
                    <h2 className="flex items-center gap-2.5 text-xl tracking-tight">
                      <UserRound
                        aria-hidden
                        className="size-5 text-accent-foreground"
                      />
                      About me
                    </h2>
                    <p className="mt-3 whitespace-pre-wrap leading-relaxed text-foreground/85">
                      {data.bio}
                    </p>
                    {data.goal && (
                      <p className="mt-4 flex w-fit items-center gap-2 rounded-full border border-accent-foreground/20 bg-accent-foreground/10 px-3.5 py-2 text-sm font-semibold text-accent-foreground">
                        <Heart
                          aria-hidden
                          className="size-4 shrink-0 fill-current"
                        />
                        <span>
                          <span className="sr-only">Looking for </span>
                          {data.goal === "Long-term"
                            ? "Long-term relationship"
                            : data.goal}
                        </span>
                      </p>
                    )}
                  </section>
                  {data.prompt && (
                    <section className="py-5 sm:py-6">
                      <h2 className="flex items-center gap-2.5 text-xl tracking-tight">
                        <Sun
                          aria-hidden
                          className="size-5 text-accent-foreground"
                        />
                        My ideal Sunday
                      </h2>
                      <p className="mt-3 whitespace-pre-wrap leading-relaxed text-foreground/85">
                        {data.prompt}
                      </p>
                    </section>
                  )}
                  <section className="py-5 sm:py-6">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2.5 text-xl tracking-tight">
                        <Sparkles
                          aria-hidden
                          className="size-5 text-accent-foreground"
                        />
                        Interests
                      </h2>
                      <Dialog
                        open={editingInterests}
                        onOpenChange={setEditingInterests}
                      >
                        <DialogTrigger
                          type="button"
                          aria-label="Edit interests"
                          className="flex items-center gap-1.5 py-1 text-sm font-semibold text-accent-foreground"
                        >
                          <Pencil aria-hidden className="size-3.5" />
                          Edit
                        </DialogTrigger>
                        <DialogContent
                          aria-describedby={undefined}
                          className="max-h-[92dvh] overflow-y-auto rounded-3xl bg-card p-4 sm:max-w-xl sm:p-5"
                        >
                          <DialogTitle className="text-xl">
                            Your interests
                          </DialogTitle>
                          <Setup
                            step="edit-interests"
                            editing
                            embedded
                            initial={{ data, urls: data.urls }}
                            onClose={() => setEditingInterests(false)}
                          />
                        </DialogContent>
                      </Dialog>
                    </div>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {data.interests.map((interest) => {
                        const Icon = interestIcons[interest] ?? Sparkles;
                        return (
                          <li
                            key={interest}
                            className="flex items-center gap-2 rounded-full border bg-secondary px-3 py-2 text-sm"
                          >
                            <Icon
                              aria-hidden
                              className="size-4 text-muted-foreground"
                            />
                            {interest}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                </div>
                <section className="grid gap-4 rounded-3xl border bg-card p-5 sm:px-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2.5 text-lg tracking-tight">
                      <ShieldCheck
                        aria-hidden
                        className="size-5 text-accent-foreground"
                      />
                      Profile verification
                    </h2>
                    {data.verification !== "pending" && (
                      <span
                        className={
                          data.verification === "verified"
                            ? "text-sm font-semibold text-accent-foreground"
                            : "text-sm text-muted-foreground"
                        }
                      >
                        {data.verification === "verified"
                          ? "Verified"
                          : data.verification === "rejected"
                            ? "New selfie needed"
                            : "Not verified"}
                      </span>
                    )}
                  </div>
                  {data.verification === "pending" && (
                    <figure className="flex items-center gap-4 max-[380px]:flex-col max-[380px]:text-center">
                      <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl border bg-secondary">
                        {data.selfieUrl ? (
                          <img
                            src={data.selfieUrl}
                            alt="Your submitted verification selfie"
                            className="absolute inset-0 size-full object-cover"
                          />
                        ) : (
                          <ShieldCheck
                            aria-hidden
                            className="mb-6 size-9 text-muted-foreground"
                          />
                        )}
                        <span
                          role="status"
                          className="absolute bottom-1.5 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-black/80 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm"
                        >
                          <Clock3
                            aria-hidden
                            className="size-3.5 text-[#d4ff45]"
                          />
                          In review
                        </span>
                      </div>
                      <figcaption>
                        <div className="flex items-center gap-1.5 font-semibold max-[380px]:justify-center">
                          <LockKeyhole
                            aria-hidden
                            className="size-4 text-accent-foreground"
                          />
                          Private selfie
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">
                          Your selfie is only used for verification. It won’t
                          appear in your profile photos.
                        </p>
                      </figcaption>
                    </figure>
                  )}
                  {["none", "rejected"].includes(data.verification) && (
                    <Upload
                      label="Submit private selfie"
                      done={(v) => verify.mutate({ proof: v.key })}
                    />
                  )}
                  {verification}
                </section>
              </div>
            </div>
            <section
              id="preferences"
              aria-labelledby="preferences-title"
              className="scroll-mt-40 rounded-3xl border bg-card p-5 sm:p-7 lg:scroll-mt-8"
            >
              <h2
                id="preferences-title"
                className="flex items-center gap-2.5 text-xl tracking-tight"
              >
                <SlidersHorizontal
                  aria-hidden
                  className="size-5 text-accent-foreground"
                />
                Preferences
              </h2>
              <p className="mt-1.5 mb-6 text-sm">
                Choose who you’d like to meet in Discover and Explore.
              </p>
              <Setup
                step="prefs"
                editing
                embedded
                initial={{ data, urls: data.urls }}
              />
            </section>
          </section>
        )
      }
    </Results>
  );
}

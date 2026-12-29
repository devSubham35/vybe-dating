import Link from "next/link";
import { CircleHelp, FileText, Mail, ShieldCheck } from "lucide-react";
import { Tabs } from "radix-ui";
import { Question } from "@/components/shared/Question";
import { Button } from "@/components/ui/button";
import { legal } from "@/lib/legal";

const topics = [
  { value: "faq", label: "FAQ", icon: CircleHelp },
  { value: "Privacy", label: "Privacy policy", icon: ShieldCheck },
  { value: "Terms", label: "Terms and conditions", icon: FileText },
] as const;

export function HelpCentre() {
  return (
    <Tabs.Root defaultValue="faq" className="grid min-w-0 gap-6">
      <Tabs.List
        aria-label="Help topics"
        className="flex gap-3 border-b sm:gap-7"
      >
        {topics.map(({ value, label, icon: Icon }) => (
          <Tabs.Trigger
            key={value}
            value={value}
            className="-mb-px flex items-center justify-center gap-2 border-b-2 border-transparent py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-ring data-[state=active]:border-accent-foreground data-[state=active]:text-accent-foreground sm:px-2 sm:text-base"
          >
            <Icon aria-hidden className="hidden size-4 sm:block" />
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
        {topics.map(({ value, label }) => (
          <Tabs.Content
            key={value}
            value={value}
            className="rounded-3xl border bg-card p-5 data-[state=inactive]:hidden sm:p-7"
          >
            <h2 className="text-xl tracking-tight sm:text-2xl">
              {value === "faq" ? "Frequently asked questions" : label}
            </h2>
            {value === "faq" ? (
              <div className="mt-4 -mb-3">
                <Question
                  question="How do I match with someone?"
                  action={{ href: "/discover", label: "Discover people" }}
                >
                  Tap the heart on a profile. If they like you back, you can
                  start a conversation from Matches.
                </Question>
                <Question question="How do I report someone?">
                  Open the three-dot menu on their profile or in your chat.
                  Choose Report, add details and submit. Blocking someone also
                  ends the match.
                </Question>
                <Question
                  question="Can I take a break from discovery?"
                  action={{
                    href: "/settings/security#privacy",
                    label: "Open privacy and safety",
                  }}
                >
                  Turn on Pause discovery in Security. You can still chat with
                  your existing matches.
                </Question>
                <Question
                  question="Where can I see my purchases?"
                  action={{
                    href: "/subscription/history",
                    label: "View billing history",
                  }}
                >
                  Open Subscription and select Billing history. Your plan
                  updates once your payment is verified.
                </Question>
              </div>
            ) : (
              <>
                <p className="mt-2 text-muted-foreground">{legal[value][2]}</p>
                <div className="mt-5 divide-y">
                  {legal[value][4].map(([title, text]) => (
                    <section key={title} className="py-5 first:pt-0 last:pb-0">
                      <h3 className="text-base tracking-normal">{title}</h3>
                      <p className="mt-2 leading-relaxed text-muted-foreground">
                        {text}
                      </p>
                    </section>
                  ))}
                </div>
              </>
            )}
          </Tabs.Content>
        ))}
        <aside className="flex flex-col items-center rounded-3xl border bg-card bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-accent-foreground/10 to-transparent p-6 text-center">
          <img
            src="/assets/mascots/echo.webp"
            alt=""
            width={112}
            height={112}
          />
          <h2 className="mt-3 text-xl tracking-tight">Still need help?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Send a message to the VYBE support team.
          </p>
          <Button asChild className="mt-5 w-full">
            <Link href="/contact">
              <Mail aria-hidden />
              Contact support
            </Link>
          </Button>
        </aside>
      </div>
    </Tabs.Root>
  );
}

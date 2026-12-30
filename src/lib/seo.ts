import type { Metadata } from "next";

export const siteUrl = new URL(process.env.APP_URL || "http://localhost:3000");

export const publicPages = {
  "/": {
    title: "VYBE Dating | Meet People Who Share Your Interests",
    description:
      "Find people nearby who share your interests. Create a free VYBE profile, match when you both like each other and start chatting.",
  },
  "/about": {
    title: "About VYBE",
    description:
      "Learn why VYBE puts shared interests and mutual likes at the heart of online dating.",
  },
  "/how": {
    title: "How VYBE Dating Works",
    description:
      "Get started with VYBE in three steps. Build your profile, discover people nearby and send your first message after a mutual match.",
  },
  "/features": {
    title: "Dating Features | VYBE",
    description:
      "Explore VYBE’s dating features, from finding people by city and shared interests to matching and starting a conversation.",
  },
  "/pricing": {
    title: "Free, Plus and Pro Plans | VYBE Pricing",
    description:
      "Compare VYBE’s Free, Plus and Pro dating plans. See monthly and annual prices, like limits, search filters and profile boosts.",
  },
  "/crew": {
    title: "Meet the VYBE Crew",
    description:
      "Meet Pip, Duo, Echo and the rest of the mascots who guide you through VYBE, from creating a profile to your first match.",
  },
  "/contact": {
    title: "Contact VYBE Support",
    description:
      "Send a question, report a problem or share feedback with the VYBE team.",
  },
  "/policy": {
    title: "Privacy Policy | VYBE",
    description:
      "Read how VYBE collects and uses personal information and learn about your privacy choices.",
  },
  "/terms": {
    title: "Terms of Use | VYBE",
    description:
      "Review the terms for using VYBE, including account eligibility, community rules and subscriptions.",
  },
};

export function pageMetadata(path: keyof typeof publicPages): Metadata {
  const page = publicPages[path];
  const images = [
    {
      url: "/vybe-share.png",
      width: 1200,
      height: 630,
      alt: "VYBE mascot Duo alongside the words Less swiping. More connecting.",
    },
  ];
  return {
    ...page,
    robots: { index: true, follow: true },
    alternates: { canonical: path },
    openGraph: {
      ...page,
      siteName: "VYBE",
      type: "website",
      url: path,
      images,
    },
    twitter: { ...page, card: "summary_large_image", images },
  };
}

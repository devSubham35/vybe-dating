import type { Metadata } from "next";
import { siteUrl } from "@/lib/seo";
import "./globals.css";
import { QueryProvider } from "@/providers/query-provider";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "VYBE",
  robots: { index: false, follow: false },
  title: "VYBE · Less swiping. More connecting.",
  description: "Meet people who match your energy, interests and vibe.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("vybe-theme")==="light")document.documentElement.className="light"}catch{}`,
          }}
        />
      </head>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}

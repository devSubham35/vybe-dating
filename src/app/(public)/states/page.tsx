import { states } from "@/components/shared/Feedback";
import Link from "next/link";
export default function States() {
  return (
    <main className="narrow py-10 px-4">
      <h1>Feedback & recovery</h1>
      {Object.entries(states)
        .slice(0, 7)
        .map(([slug, [, title]]) => (
          <Link key={slug} className="menu-link" href={"/states/" + slug}>
            {title} →
          </Link>
        ))}
    </main>
  );
}

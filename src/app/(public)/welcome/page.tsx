import { Theme } from "@/components/shared/Theme";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/shared/Screen";
import { Button } from "@/components/ui/button";
export default function Welcome() {
  return (
    <main className="welcome">
      <header className="row justify-between">
        <Logo />
        <nav className="row text-sm">
          <Link href="/home">Explore VYBE</Link>

          <Theme />
        </nav>
      </header>
      <section className="stack max-w-[410px]">
        <h1>
          Less
          <br />
          Swiping.
          <br />
          More
          <br />
          <span className="text-primary">Connecting.</span>
        </h1>
        <p>Meet people who match your energy, interests and vibe.</p>
        <Button asChild>
          <Link href="/register">
            <ArrowRight />
            Get started
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/login">Log in</Link>
        </Button>
      </section>
    </main>
  );
}

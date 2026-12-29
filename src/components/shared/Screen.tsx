import Link from "next/link";
export function Logo() {
  return (
    <Link className="logo" href="/home">
      VYBE
    </Link>
  );
}
export function Screen({
  title,
  mascot,
  children,
}: {
  title: string;
  mascot: string;
  children: React.ReactNode;
}) {
  return (
    <section className="stack">
      <header className="flex items-center justify-between mb-3">
        <h1>{title}</h1>
        <img
          alt=""
          src={`/assets/mascots/${mascot}.webp`}
          className="w-20 md:w-28"
        />
      </header>
      {children}
    </section>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel text-center">
      <img src="/assets/mascots/scout.webp" alt="" className="mx-auto w-32" />
      <p>{children}</p>
    </div>
  );
}

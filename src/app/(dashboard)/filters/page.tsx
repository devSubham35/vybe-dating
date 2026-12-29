"use client";
import { Filters } from "@/features/discover/components/Filters";
import { useRouter } from "next/navigation";
export default function Page() {
  const router = useRouter();
  return (
    <section className="narrow">
      <h1>Filters</h1>
      <Filters
        params={new URLSearchParams()}
        apply={(v) => router.push("/explore?" + v)}
      />
    </section>
  );
}

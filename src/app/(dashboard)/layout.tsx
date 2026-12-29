import { redirect } from "next/navigation";
import { identity } from "@/lib/auth/server";
import { AuthProvider } from "@/providers/auth-provider";
import { Nav } from "@/components/layout/Nav";
export default async function Dashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await identity();
  if (!user) redirect("/login");
  if (user.banned) return <p>Account suspended.</p>;
  return (
    <AuthProvider value={user}>
      <div className="lg:grid lg:grid-cols-[245px_minmax(0,1fr)]">
        <Nav />
        <main className="p-5 md:p-10 w-full max-w-6xl mx-auto">{children}</main>
      </div>
    </AuthProvider>
  );
}

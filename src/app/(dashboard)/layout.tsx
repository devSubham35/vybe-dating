import { redirect } from "next/navigation";
import { dashboardViewer } from "@/lib/demo/viewer";
import { demoViewer } from "@/lib/demo/mode";
import { AuthProvider } from "@/providers/auth-provider";
import { Nav } from "@/components/layout/Nav";
export default async function Dashboard({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await dashboardViewer();
  if (!user) redirect("/login");
  if (user.banned) return <p>Account suspended.</p>;
  return (
    <AuthProvider value={user}>
      <div className="lg:grid lg:grid-cols-[245px_minmax(0,1fr)]">
        <Nav />
        <main className="p-5 md:p-10 w-full max-w-6xl mx-auto">
          {user === demoViewer && (
            <div className="row mb-5 rounded-xl bg-secondary px-4 py-3 text-sm">
              <strong className="mr-auto">Demo · Sample data</strong>
              <a className="underline" href="/demo">
                Reset
              </a>
              <a className="underline" href="/demo?exit">
                Exit demo
              </a>
            </div>
          )}
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}

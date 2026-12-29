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
      <div className="lg:grid lg:grid-cols-[245px_minmax(0,1fr)] max-lg:has-[[data-inbox]]:grid max-lg:has-[[data-inbox]]:h-dvh max-lg:has-[[data-inbox]]:grid-rows-[auto_minmax(0,1fr)]">
        <Nav />
        <main className="p-5 md:p-10 w-full max-w-6xl mx-auto has-[[data-inbox]]:max-w-none max-lg:has-[[data-inbox]]:flex max-lg:has-[[data-inbox]]:flex-col max-lg:has-[[data-inbox]]:p-3">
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

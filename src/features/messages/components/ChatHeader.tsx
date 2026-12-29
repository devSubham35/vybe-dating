import { useMatch } from "@/features/matches/hooks/useMatches";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Safety } from "@/features/matches/components/Safety";
import { ProfileDrawer } from "@/features/discover/components/ProfileDrawer";
import { Pending } from "@/components/shared/Pending";
export function ChatHeader({ matchId }: { matchId: string }) {
  const match = useMatch(matchId);
  if (match.isPending) return <Pending layout="contact" />;
  const member = match.data?.[0]?.person;
  return (
    member && (
      <div className="flex min-h-17 shrink-0 items-center gap-1 border-b bg-card px-2 sm:min-h-20 sm:px-6">
        <Link
          className="grid size-9 shrink-0 place-items-center lg:hidden"
          href="/messages"
          aria-label="Back to conversations"
        >
          <ArrowLeft size={18} />
        </Link>
        <ProfileDrawer person={member}>
          <span className="flex items-center gap-3">
            <img
              className="size-11 shrink-0 rounded-full object-cover"
              alt=""
              src={member.images[0]}
            />
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {member.name}
              </span>
              <small className="mt-0.5 flex items-center gap-1.5 text-xs font-normal">
                {member.online && (
                  <>
                    <span className="size-2 shrink-0 rounded-full bg-primary" />
                    <span className="max-sm:sr-only">Online ·</span>
                  </>
                )}
                View profile <ArrowUpRight size={13} />
              </small>
            </span>
          </span>
        </ProfileDrawer>
        <div className="ml-auto shrink-0 [&_button]:!rounded-full [&_button]:bg-foreground/5 [&_button]:hover:bg-foreground/10">
          <Safety person={member} matchId={matchId} />
        </div>
      </div>
    )
  );
}

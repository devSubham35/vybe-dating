import { useMatch } from "@/features/matches/hooks/useMatches";
import { Safety } from "@/features/matches/components/Safety";
import { ProfileDialog } from "@/features/discover/components/ProfileDialog";
import { Pending } from "@/components/shared/Pending";
export function ChatHeader({ matchId }: { matchId: string }) {
  const match = useMatch(matchId);
  if (match.isPending) return <Pending layout="contact" />;
  const member = match.data?.[0]?.person;
  return (
    member && (
      <div className="row">
        <ProfileDialog person={member}>
          <span className="row">
            <img
              className="size-12 rounded-full object-cover"
              alt=""
              src={member.images[0]}
            />
            <span className="font-bold">{member.name}</span>
            {member.online && <small>Online</small>}
          </span>
          <small>View profile</small>
        </ProfileDialog>
        <div className="ml-auto">
          <Safety id={member.id} name={member.name} matchId={matchId} />
        </div>
      </div>
    )
  );
}

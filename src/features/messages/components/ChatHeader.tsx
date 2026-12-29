import { useMatch } from "@/features/matches/hooks/useMatches";
import { Safety } from "@/features/matches/components/Safety";
export function ChatHeader({ matchId }: { matchId: string }) {
  const member = useMatch(matchId).data?.[0]?.person;
  return (
    member && (
      <div className="row">
        <img
          className="size-12 rounded-full object-cover"
          alt=""
          src={member.images[0]}
        />
        <h2>{member.name}</h2>
        {member.online && <small>Online</small>}
        <div className="ml-auto">
          <Safety id={member.id} name={member.name} matchId={matchId} />
        </div>
      </div>
    )
  );
}

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Person } from "@/features/profile/types";
export function ProfileDialog({
  person: p,
  children,
}: {
  person: Person;
  children?: React.ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger className="text-left px-1 font-semibold hover:text-primary">
        {children ?? "View profile →"}
      </DialogTrigger>
      <DialogContent className="max-h-[85svh] overflow-auto">
        <DialogTitle>
          {p.name}, {p.age}
        </DialogTitle>
        <DialogDescription>
          {p.city} · {p.profession} · {p.goal}
        </DialogDescription>
        <p>{p.bio}</p>
        {p.prompt && <div>My ideal Sunday · {p.prompt}</div>}
        <div className="grid grid-cols-2 gap-2">
          {p.images.map((src) => (
            <img
              alt={p.name}
              key={src}
              src={src}
              className="aspect-[4/5] object-cover rounded-xl"
            />
          ))}
        </div>
        {p.interests.join(" · ")}
      </DialogContent>
    </Dialog>
  );
}

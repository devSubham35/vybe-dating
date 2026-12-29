import { SubmitForm } from "@/components/shared/SubmitForm";
import { useTransition } from "react";
import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { searchForm } from "@/features/discover/schemas/controls";
import type { SearchParams } from "../types";

export function Search({ query, onSearch, loading }: SearchParams) {
  const [navigating, startTransition] = useTransition();
  const { field, handleSubmit, error } = useValidatedForm(searchForm, {
    values: { q: query },
  });
  return (
    <SubmitForm
      pending={navigating || loading}
      className="gap-1"
      onSubmit={handleSubmit(({ q }) => startTransition(() => onSearch(q)))}
    >
      <div className="relative">
        <Input
          {...field("q")}
          className="rounded-xl pr-12"
          type="search"
          aria-label="Search profiles"
          placeholder="Search people, interests or cities"
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-label="Search"
        >
          <SearchIcon />
        </Button>
      </div>
      {error("q")}
    </SubmitForm>
  );
}

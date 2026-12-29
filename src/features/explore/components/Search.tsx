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
      <div className="flex gap-1">
        <Input
          {...field("q")}
          type="search"
          aria-label="Search profiles"
          placeholder="Search people, interests or cities"
        />
        <Button variant="secondary" aria-label="Search">
          <SearchIcon />
        </Button>
      </div>
      {error("q")}
    </SubmitForm>
  );
}

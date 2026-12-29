import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
} from "@/components/ui/command";

type City = {
  id: number;
  name: string;
  state: string;
  lat: number;
  lng: number;
};
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

async function loadCities() {
  const response = await fetch("/cities.json");
  if (!response.ok) throw new Error("City list unavailable");
  const cities: City[] = await response.json();
  return cities.map((city) => ({
    city,
    key: normalize(city.name),
    state: normalize(city.state),
  }));
}

export function CityPicker({
  value,
  onSelect,
  ...validation
}: {
  value?: string;
  onSelect: (name: string, lat: number, lng: number) => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(40);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["cities"],
    queryFn: loadCities,
    enabled: open,
    staleTime: Infinity,
  });
  const term = normalize(search.trim());
  const results = useMemo(() => {
    if (!data || !term) return data ?? [];
    const exact = [],
      prefix = [],
      other = [];
    for (const entry of data) {
      if (entry.key === term) exact.push(entry);
      else if (entry.key.startsWith(term)) prefix.push(entry);
      else if (entry.key.includes(term) || entry.state.includes(term))
        other.push(entry);
    }
    return [...exact, ...prefix, ...other];
  }, [data, term]);
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setSearch("");
        setLimit(40);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id="profile-city"
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          {...validation}
          className="min-h-[46px] w-full min-w-0 justify-start focus-visible:ring-0 focus-visible:border-ring"
        >
          <MapPin aria-hidden className="text-muted-foreground" />
          <span className="truncate">{value || "Select your city"}</span>
          <ChevronsUpDown
            aria-hidden
            className="ml-auto text-muted-foreground"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        className="w-[var(--radix-popover-trigger-width)] rounded-xl p-0"
      >
        <Command label="Search cities" shouldFilter={false}>
          <CommandInput
            placeholder="Search cities"
            value={search}
            onValueChange={(text) => {
              setSearch(text);
              setLimit(40);
            }}
          />
          <CommandList
            key={term}
            className="max-h-[min(18rem,calc(var(--radix-popover-content-available-height)-3rem))] overflow-y-auto overscroll-contain p-1"
            onScroll={(e) => {
              const el = e.currentTarget;
              if (
                el.scrollHeight - el.scrollTop - el.clientHeight < 80 &&
                limit < results.length
              )
                setLimit(limit + 40);
            }}
          >
            {isPending ? (
              <p className="p-4 text-sm">Loading cities…</p>
            ) : isError ? (
              <Button type="button" variant="ghost" onClick={() => refetch()}>
                Retry loading cities
              </Button>
            ) : !results.length ? (
              <p className="p-4 text-sm">No cities found. Try a nearby town.</p>
            ) : (
              results.slice(0, limit).map(({ city }) => (
                <CommandItem
                  key={city.id}
                  value={String(city.id)}
                  onSelect={() => {
                    onSelect(city.name, city.lat, city.lng);
                    setOpen(false);
                  }}
                  className="min-h-11 cursor-pointer justify-between gap-3 rounded-lg px-3"
                >
                  <span>{city.name}</span>
                  <span className="text-right text-xs text-muted-foreground">
                    {city.state}
                  </span>
                </CommandItem>
              ))
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

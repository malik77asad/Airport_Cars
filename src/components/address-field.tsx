"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { LoaderCircle, MapPin, Plane, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type PlaceSuggestion = {
  id: string;
  label: string;
  /** Where the route starts or ends, as the maps provider knows it. */
  ref: string;
  /** Signed by /api/places; the quote is only worked out for a place it signed. */
  token: string;
};

const ADDRESS_SEARCH_DOWN =
  "Address search is not available right now. Check your connection, or call or WhatsApp us.";

/** Shortcuts under an empty field: one tap fills the search with the place. */
const QUICK_PICKS = ["Manchester Airport"];
// The start of a UK postcode, too short to find one address: "SK1", "SK1 3".
const PART_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?(?:\s*\d[A-Z]?)?$/i;

export const fieldClass =
  "min-h-13 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base transition-[border-color,box-shadow] duration-200 outline-hidden can-hover:hover:border-foreground/50 focus:border-primary focus:ring-4 focus:ring-primary/15 motion-reduce:transition-none [&>option]:text-foreground aria-invalid:border-destructive";

function newSessionToken() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

type AddressFieldProps = {
  id: string;
  label: string;
  placeholder: string;
  place?: PlaceSuggestion;
  onChange: (place: PlaceSuggestion | undefined) => void;
  invalid?: boolean;
  disabled?: boolean;
};

/**
 * A UK address or postcode search. Typing three letters lists matches from /api/places; only a
 * chosen match counts, because the fare is worked out from its location. Arrow keys, Enter and
 * Escape work as in any combobox.
 */
export function AddressField({
  id,
  label,
  placeholder,
  place,
  onChange,
  invalid,
  disabled,
}: AddressFieldProps) {
  const [query, setQuery] = useState(place?.label ?? "");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [active, setActive] = useState(-1);
  const [placement, setPlacement] = useState<{ side: "above" | "below"; maxHeight: number }>({
    side: "below",
    maxHeight: 280,
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionRef = useRef("");
  // Set by a quick pick: its first result is taken at once, so one tap fills the field.
  const quickPickRef = useRef("");
  const listId = `${id}-list`;

  // The latest onChange, read by the search without restarting it when the parent re-renders.
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // A place set from outside (the swap button) shows its label. Clearing comes from typing here.
  useEffect(() => {
    if (place) setQuery(place.label);
  }, [place]);

  useEffect(() => {
    const text = query.trim();
    if (place || text.length < 3) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    if (!sessionRef.current) sessionRef.current = newSessionToken();

    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      setSearchError("");
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(text)}&s=${sessionRef.current}`,
          { signal: controller.signal },
        );
        // A proxy or platform error page is not JSON; it then gets the general message below.
        const data = (await response.json().catch(() => ({}))) as {
          suggestions?: PlaceSuggestion[];
          error?: string;
        };
        if (!response.ok) {
          setSuggestions([]);
          setSearchError(data.error || ADDRESS_SEARCH_DOWN);
          return;
        }
        const found = data.suggestions || [];
        const quickPick = quickPickRef.current;
        quickPickRef.current = "";
        if (quickPick === text && found[0]?.label.startsWith(quickPick)) {
          const [first] = found;
          setQuery(first.label);
          setOpen(false);
          setActive(-1);
          sessionRef.current = "";
          setSuggestions([]);
          onChangeRef.current(first);
          return;
        }
        setSuggestions(found);
        setActive(-1);
      } catch {
        // Offline or no answer. The browser's own text ("Failed to fetch") means nothing here.
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setSearchError(ADDRESS_SEARCH_DOWN);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, place]);

  // The list opens above the field when there is more room there (phone keyboards).
  useEffect(() => {
    if (!open || suggestions.length === 0) return;
    const input = inputRef.current;
    if (!input) return;

    const update = () => {
      const rect = input.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      const above = Math.max(0, rect.top - top - 8);
      const below = Math.max(0, bottom - rect.bottom - 8);
      const side = below < Math.min(200, above) ? "above" : "below";
      const maxHeight = Math.max(48, Math.min(280, Math.floor(side === "above" ? above : below)));
      setPlacement((current) =>
        current.side === side && current.maxHeight === maxHeight ? current : { side, maxHeight },
      );
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [open, suggestions.length]);

  function choose(next: PlaceSuggestion) {
    setQuery(next.label);
    setSuggestions([]);
    setOpen(false);
    setSearchError("");
    setActive(-1);
    // A new typing session starts after each choice.
    sessionRef.current = "";
    onChange(next);
  }

  function type(text: string) {
    setQuery(text);
    setOpen(true);
    setSearchError("");
    if (place) onChange(undefined);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Enter" && open && suggestions.length > 0) {
      event.preventDefault();
      choose(suggestions[Math.max(active, 0)]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const listOpen = open && suggestions.length > 0;
  const noMatches =
    open &&
    !loading &&
    !searchError &&
    !place &&
    query.trim().length >= 3 &&
    suggestions.length === 0;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <MapPin
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2",
            place ? "text-primary" : "text-muted-foreground",
          )}
        />
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
          aria-invalid={invalid || undefined}
          value={query}
          onChange={(event) => type(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          autoComplete="off"
          spellCheck={false}
          maxLength={200}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(fieldClass, "pr-11 pl-11", place && "font-semibold")}
        />
        {loading ? (
          <LoaderCircle
            aria-hidden
            className="absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-muted-foreground motion-safe:animate-spin"
          />
        ) : (
          query && (
            <button
              type="button"
              aria-label={`Clear ${label.toLowerCase()}`}
              onClick={() => {
                type("");
                inputRef.current?.focus();
              }}
              className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <X aria-hidden className="size-4" />
            </button>
          )
        )}
        {listOpen && (
          <div
            id={listId}
            role="listbox"
            aria-label={`${label} suggestions`}
            className={cn(
              "absolute inset-x-0 z-50 overflow-auto rounded-md border bg-background p-1 shadow-heavy",
              placement.side === "above" ? "bottom-full mb-1" : "top-full mt-1",
            )}
            style={{ maxHeight: placement.maxHeight }}
          >
            {suggestions.map((suggestion, index) => {
              const isAirport = /airport/i.test(suggestion.label);
              const Icon = isAirport ? Plane : MapPin;
              return (
                <div
                  key={suggestion.id}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={active === index}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-start gap-2.5 rounded px-3 py-2.5 text-sm hover:bg-muted",
                    active === index && "bg-muted",
                  )}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(suggestion)}
                >
                  <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  {suggestion.label}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!query && !disabled && (
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_PICKS.map((pick) => (
            <button
              key={pick}
              type="button"
              onClick={() => {
                quickPickRef.current = pick;
                type(pick);
                inputRef.current?.focus();
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-background px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Plane aria-hidden className="size-3.5" />
              {pick}
            </button>
          ))}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {loading
          ? "Searching addresses"
          : searchError ||
            (noMatches
              ? PART_POSTCODE.test(query.trim())
                ? "Keep typing the whole postcode"
                : "No addresses found"
              : listOpen
                ? `${suggestions.length} addresses found`
                : "")}
      </p>
      {searchError && <p className="mt-2 text-sm text-destructive">{searchError}</p>}
      {noMatches && (
        <p className="mt-2 text-sm text-muted-foreground">
          {PART_POSTCODE.test(query.trim())
            ? "Keep typing the whole postcode, for example SK1 3UA."
            : "No matching UK address found. Check the spelling or try a postcode."}
        </p>
      )}
      {!place &&
        !listOpen &&
        !noMatches &&
        !searchError &&
        query.trim().length >= 3 &&
        !loading && (
          <p className="mt-2 text-sm text-muted-foreground">Choose an address from the list.</p>
        )}
    </div>
  );
}

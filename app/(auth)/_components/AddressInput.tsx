"use client";

/**
 * Street address field with Google address suggestions.
 *
 * Typing shows matching US addresses; picking one fills street, city, state and ZIP.
 * Needs NEXT_PUBLIC_GOOGLE_MAPS_KEY (a browser key with "Places API (New)" enabled). Without a key
 * the field is a plain input in live mode, and shows a few sample suggestions in prototype mode so
 * the interaction can be demoed. The person can always ignore the list and type the address by hand.
 */
import { useEffect, useId, useRef, useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import s from "./auth.module.css";

export type PickedAddress = { street: string; city: string; state: string; zip: string };
type Suggestion = { id: string; main: string; secondary: string; resolve: () => Promise<PickedAddress | null> };

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";
const LIVE = process.env.NEXT_PUBLIC_DATA_MODE === "live";

/* ---------- Google Places (New) ---------- */

type AddressComponent = { longText: string | null; shortText: string | null; types: string[] };
type Prediction = {
  placeId: string;
  mainText: { text: string } | null;
  secondaryText: { text: string } | null;
  text: { text: string };
  toPlace: () => { fetchFields: (o: { fields: string[] }) => Promise<unknown>; addressComponents?: AddressComponent[] };
};
type PlacesLib = {
  AutocompleteSessionToken: new () => object;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (req: Record<string, unknown>) => Promise<{ suggestions: { placePrediction: Prediction | null }[] }>;
  };
};
type MapsWindow = Window & { google?: { maps?: { importLibrary?: (name: string) => Promise<unknown> } }; __fthMapsReady?: () => void };

let placesPromise: Promise<PlacesLib> | null = null;
function loadPlaces(): Promise<PlacesLib> {
  if (placesPromise) return placesPromise;
  placesPromise = new Promise<PlacesLib>((resolve, reject) => {
    const w = window as MapsWindow;
    const ready = () => {
      const imp = w.google?.maps?.importLibrary;
      if (!imp) return reject(new Error("Google Maps did not load"));
      imp("places").then((lib) => resolve(lib as PlacesLib), reject);
    };
    if (w.google?.maps?.importLibrary) return ready();
    w.__fthMapsReady = ready;
    const el = document.createElement("script");
    el.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&loading=async&libraries=places&callback=__fthMapsReady`;
    el.async = true;
    el.onerror = () => reject(new Error("Google Maps did not load"));
    document.head.appendChild(el);
  });
  // let a later keystroke retry after a failed load
  placesPromise.catch(() => {
    placesPromise = null;
  });
  return placesPromise;
}

function fromComponents(parts: AddressComponent[]): PickedAddress {
  const get = (type: string, short = false) => {
    const c = parts.find((p) => p.types.includes(type));
    return (short ? c?.shortText : c?.longText) ?? "";
  };
  const zip5 = get("postal_code");
  return {
    street: [get("street_number"), get("route", true) || get("route")].filter(Boolean).join(" "),
    city: get("locality") || get("sublocality_level_1") || get("postal_town") || get("administrative_area_level_3") || get("neighborhood"),
    state: get("administrative_area_level_1", true),
    zip: zip5,
  };
}

async function googleSuggest(input: string, token: object): Promise<Suggestion[]> {
  const lib = await loadPlaces();
  const { suggestions } = await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input,
    sessionToken: token,
    includedRegionCodes: ["us"],
    includedPrimaryTypes: ["street_address", "premise", "subpremise"],
    language: "en-US",
  });
  return suggestions
    .map((x) => x.placePrediction)
    .filter((p): p is Prediction => !!p)
    .slice(0, 5)
    .map((p) => ({
      id: p.placeId,
      main: p.mainText?.text ?? p.text.text,
      secondary: (p.secondaryText?.text ?? "").replace(/, USA$/, ""),
      resolve: async () => {
        const place = p.toPlace();
        await place.fetchFields({ fields: ["addressComponents"] });
        return place.addressComponents ? fromComponents(place.addressComponents) : null;
      },
    }));
}

/* ---------- prototype-only samples (no key) ---------- */

const SAMPLES: PickedAddress[] = [
  { street: "4108 Larkspur Ln", city: "Austin", state: "TX", zip: "78745" },
  { street: "4108 Larkspur Dr", city: "Plano", state: "TX", zip: "75024" },
  { street: "410 Lark St", city: "Albany", state: "NY", zip: "12210" },
  { street: "3200 Wilshire Blvd", city: "Los Angeles", state: "CA", zip: "90010" },
  { street: "1200 Peachtree St NE", city: "Atlanta", state: "GA", zip: "30309" },
  { street: "725 Maple Ave", city: "Columbus", state: "OH", zip: "43215" },
];
function sampleSuggest(input: string): Suggestion[] {
  const q = input.toLowerCase().replace(/[^a-z0-9]/g, "");
  return SAMPLES.filter((a) => a.street.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(q.slice(0, 3)))
    .slice(0, 4)
    .map((a) => ({ id: a.street + a.zip, main: a.street, secondary: `${a.city}, ${a.state} ${a.zip}`, resolve: async () => a }));
}

/* ---------- component ---------- */

export default function AddressInput({
  reg,
  onPick,
  ...rest
}: {
  reg: UseFormRegisterReturn;
  onPick: (a: PickedAddress) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "onBlur" | "name" | "ref">) {
  const source: "google" | "sample" | "off" = KEY ? "google" : LIVE ? "off" : "sample";
  const listId = useId();
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const token = useRef<object | null>(null);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const lookup = (value: string) => {
    if (source === "off") return;
    if (timer.current) clearTimeout(timer.current);
    const q = value.trim();
    if (q.length < 3) {
      seq.current++;
      setItems([]);
      return close();
    }
    const mine = ++seq.current;
    timer.current = setTimeout(async () => {
      try {
        let next: Suggestion[];
        if (source === "google") {
          if (!token.current) token.current = new (await loadPlaces()).AutocompleteSessionToken();
          next = await googleSuggest(q, token.current);
        } else {
          next = sampleSuggest(q);
        }
        if (mine !== seq.current) return;
        setItems(next);
        setOpen(next.length > 0);
        setActive(-1);
      } catch {
        // suggestions are a convenience: on any failure the field stays a plain input
        if (mine === seq.current) close();
      }
    }, 180);
  };

  const pick = async (it: Suggestion) => {
    seq.current++;
    close();
    setItems([]);
    try {
      const a = await it.resolve();
      if (a?.street) onPick(a);
    } catch {
      /* leave what they typed */
    }
    token.current = null; // a session ends when a place is picked
  };

  return (
    <div className={s.addr}>
      <input
        {...rest}
        {...reg}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          void reg.onChange(e);
          lookup(e.target.value);
        }}
        onBlur={(e) => {
          void reg.onBlur(e);
          close();
        }}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => (i + 1) % items.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
          } else if (e.key === "Enter" && active >= 0) {
            e.preventDefault();
            void pick(items[active]);
          } else if (e.key === "Escape") {
            close();
          }
        }}
      />
      {open && (
        <div className={s.addrPop}>
          <ul id={listId} role="listbox" aria-label="Suggested addresses">
            {items.map((it, i) => (
              <li
                key={it.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={i === active ? s.addrOn : undefined}
                // mousedown, not click: keeps the input from blurring (and closing the list) first
                onMouseDown={(e) => {
                  e.preventDefault();
                  void pick(it);
                }}
                onMouseEnter={() => setActive(i)}
              >
                <b>{it.main}</b>
                <span>{it.secondary}</span>
              </li>
            ))}
          </ul>
          <div className={s.addrBy}>{source === "google" ? "Powered by Google" : "Sample suggestions · prototype"}</div>
        </div>
      )}
    </div>
  );
}

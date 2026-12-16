"use client";

/**
 * useFth() — the one data hook every page uses.
 *
 * Two implementations behind the same interface, chosen at build time by NEXT_PUBLIC_DATA_MODE:
 * - `prototype` (default): wraps the localStorage store in app/lib/proto.tsx. No network, no route
 *   handlers — this is what the static GitHub Pages demo (STATIC_EXPORT=1) runs.
 * - `live`: calls the BFF at /api/v2/* (app/api/v2), which talks to Resolve Core.
 */
import { useContext } from "react";
import DemoControls from "@/app/ui/DemoControls";
import { ProtoProvider } from "@/app/lib/proto";
import { IS_LIVE } from "./types";
import { FthContext, type Fth } from "./context";
import { ProtoFth } from "./proto-impl";
import { LiveFth } from "./live-impl";

export * from "./types";
export type { Fth } from "./context";

export function FthProvider({ children }: { children: React.ReactNode }) {
  if (IS_LIVE) return <LiveFth>{children}</LiveFth>;
  return (
    <ProtoProvider>
      <ProtoFth>
        {children}
        <DemoControls />
      </ProtoFth>
    </ProtoProvider>
  );
}

export function useFth(): Fth {
  const ctx = useContext(FthContext);
  if (!ctx) throw new Error("useFth must be used inside <FthProvider>");
  return ctx;
}

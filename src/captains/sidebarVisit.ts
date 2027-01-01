import {
  scopedThreadKey,
  scopeThreadRef,
} from "@t3tools/client-runtime/environment";
import type { EnvironmentThreadShell } from "@t3tools/client-runtime/state/models";
import { useLocation } from "@tanstack/react-router";

type Row = Pick<EnvironmentThreadShell, "environmentId" | "id" | "handoff">;
declare module "@tanstack/react-router" {
  interface HistoryState {
    captainsHistory?: { key: string; handoff: string } | undefined;
  }
}

// Only a deliberate visit to this exact departed copy stays here. Ordinary links,
// subsequent transfers, and a move that starts while reading all follow the move.
export function historyVisit(row: Row | undefined) {
  if (row?.handoff?.state !== "departed") return undefined;
  return {
    key: scopedThreadKey(scopeThreadRef(row.environmentId, row.id)),
    handoff: row.handoff.handoffId,
  };
}

export function useHistoryVisit(row: Row | undefined | null) {
  const visit = useLocation({
    select: (location) => location.state.captainsHistory,
  });
  const here = historyVisit(row ?? undefined);
  return !!here && visit?.key === here.key && visit.handoff === here.handoff;
}

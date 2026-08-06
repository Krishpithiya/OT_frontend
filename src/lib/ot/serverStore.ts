import casesSeed from "@mock/ot/ot-cases.json";
import roomsSeed from "@mock/ot/ot-rooms.json";
import surgeryRequestsSeed from "@mock/ot/ot-surgery-requests.json";
import roomBlocksSeed from "@mock/ot/ot-room-blocks.json";
import type { OtCase, SurgeryRequest, OtRoomBlock, OtAnalytics } from "@/types/ot";

interface ServerOtState {
  cases: OtCase[];
  rooms: typeof roomsSeed;
  surgeryRequests: SurgeryRequest[];
  roomBlocks: OtRoomBlock[];
}

declare global {
  // eslint-disable-next-line no-var
  var __otServerStore: ServerOtState | undefined;
}

function initState(): ServerOtState {
  return {
    cases: casesSeed as OtCase[],
    rooms: roomsSeed,
    surgeryRequests: surgeryRequestsSeed as SurgeryRequest[],
    roomBlocks: roomBlocksSeed as OtRoomBlock[],
  };
}

export function getServerOtState(): ServerOtState {
  if (!global.__otServerStore) global.__otServerStore = initState();
  return global.__otServerStore;
}

export function getServerDayBoard(date: string) {
  const s = getServerOtState();
  return s.cases.filter((c) => c.surgeryDate === date && !c.isWaitlist);
}

export function getServerSurgeryRequests() {
  return getServerOtState().surgeryRequests;
}

export function getServerRoomBlocks() {
  return getServerOtState().roomBlocks;
}

export function addServerSurgeryRequest(req: SurgeryRequest) {
  getServerOtState().surgeryRequests.push(req);
  return req;
}
export function getServerAnalytics(): Partial<OtAnalytics> {
  const s = getServerOtState();
  const specMap: Record<string, number> = {};
  s.cases.forEach((c) => { specMap[c.specialty] = (specMap[c.specialty] ?? 0) + 1; });
  return {
    casesBySpecialty: Object.entries(specMap).map(([specialty, count]) => ({ specialty, count })),
    cancellationRate: Math.round((s.cases.filter((c) => c.status === "Cancelled").length / Math.max(1, s.cases.length)) * 100),
  };
}

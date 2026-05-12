import "server-only";

import { buildBoardroomBriefingPayload } from "@/services/boardroom-reporting/build-boardroom-briefing-payload";
import { buildBoardroomMarkdownReport } from "@/services/boardroom-reporting/boardroom-markdown";

import type { BoardroomBriefingPayload, BoardroomReportDocument } from "@/types/boardroom-reporting";

export async function buildBoardroomReport(input: {
  organizationId: string;
  organizationName: string;
}): Promise<{ payload: BoardroomBriefingPayload; document: BoardroomReportDocument } | null> {
  const payload = await buildBoardroomBriefingPayload(input);
  if (!payload) return null;
  return { payload, document: buildBoardroomMarkdownReport(payload) };
}

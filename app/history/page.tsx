import { prisma } from "@/infrastructure/db/client";
import HistoryView from "./HistoryView";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { VoiceSessionStore } from "@/infrastructure/db/voiceSessionStore";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const identity = await resolveCanonicalUser();

  let serializedSessions: any[] = [];
  let videos: any[] = [];
  let books: any[] = [];

  try {
    if (identity.userId) {
      serializedSessions = await VoiceSessionStore.getSessionsByVisitor(
        identity.userId
      );
    }

    try {
      videos = await prisma.resource.findMany({
        where: { type: "VIDEO" },
        take: 6,
      });

      books = await prisma.resource.findMany({
        where: { type: "BOOK" },
        take: 6,
      });
    } catch {
      // Ignore if resources table is empty in dev
    }
  } catch (err) {
    console.warn("[HISTORY] Database query error:", err);
  }

  return (
    <HistoryView videos={videos} books={books} sessions={serializedSessions} />
  );
}

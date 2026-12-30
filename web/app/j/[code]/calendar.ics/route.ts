import { getDb } from "@/lib/db";
import { getEventByCode } from "@/lib/events";
import { buildCalendar } from "@/lib/format";

export async function GET(_request: Request, { params }: RouteContext<"/j/[code]/calendar.ics">) {
  const event = await getEventByCode(await getDb(), (await params).code);
  if (!event) return new Response("Session not found", { status: 404 });

  return new Response(buildCalendar(event, new Date()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="badminton-session.ics"',
    },
  });
}

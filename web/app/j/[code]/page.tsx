import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Lineup } from "@/components/lineup";
import { MySignup } from "@/components/my-signup";
import { SignupForm } from "@/components/signup-form";
import { getDb } from "@/lib/db";
import { getEventByCode } from "@/lib/events";
import { formatDate, splitCourts, splitLinks } from "@/lib/format";
import { getSignupToken } from "@/lib/session";
import { findSignup, listPlayers } from "@/lib/signups";

// The title and the page both need the event. cache() loads it once per request.
const loadEvent = cache(async (code: string) => getEventByCode(await getDb(), code));

export async function generateMetadata({ params }: PageProps<"/j/[code]">): Promise<Metadata> {
  const event = await loadEvent((await params).code);
  return { title: event?.title ?? "Session not found" };
}

export default async function EventPage({ params }: PageProps<"/j/[code]">) {
  const event = await loadEvent((await params).code);
  if (!event) notFound();

  const db = await getDb();
  const token = await getSignupToken(event.publicCode);
  const [everyone, mySignup] = await Promise.all([
    listPlayers(db, event.id),
    token ? findSignup(db, event.publicCode, token) : null,
  ]);
  const players = everyone.filter((player) => !player.waitlisted);
  const waitlist = everyone.filter((player) => player.waitlisted);

  const courts = splitCourts(event.courtNumbers);
  const date = formatDate(event.eventDate);
  const time = `${event.startTime}–${event.endTime}`;
  const mapQuery = encodeURIComponent(`${event.venueName}, ${event.venueAddress}`);

  return (
    <div className="event-page">
      <section className="event-hero">
        <div className="event-kicker"><span className="event-kicker-mark" />{event.groupName}</div>
        <h1>{event.title}</h1>
        <div className="event-meta">
          <div className="meta-item">
            <span className="meta-label">WHEN</span>
            <strong>{date}</strong>
            <span>{time} PT</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">WHERE</span>
            <strong>{event.venueName}</strong>
            <span>{event.venueAddress}</span>
            <span className="map-links">
              <a href={`https://maps.apple.com/?address=${mapQuery}`} target="_blank" rel="noopener">Apple Maps ↗</a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener">Google Maps ↗</a>
            </span>
          </div>
        </div>
        <div className="event-hero-footer">
          <div className="capacity-badge">
            <strong>{players.length}</strong>
            <span>of {event.maxPlayers} spots filled</span>
          </div>
          <div className="calendar-actions">
            <a className="button secondary" href={`/j/${event.publicCode}/calendar.ics`}>Add to calendar</a>
          </div>
        </div>
      </section>

      <div className="event-layout">
        <div className="event-main-column">
          <section id="signup" className="panel">
            <div className="section-heading">
              <div><span className="section-label">JOIN THE SESSION</span><h2>Save your spot</h2></div>
              <span className="step-number">01</span>
            </div>
            {mySignup ? (
              <MySignup
                publicCode={event.publicCode}
                name={mySignup.name}
                waitlisted={mySignup.waitlisted}
              />
            ) : (
              <SignupForm publicCode={event.publicCode} />
            )}
          </section>

          <section className="panel">
            <div className="section-heading">
              <div><span className="section-label">LINEUP</span><h2>Players</h2></div>
              <span className="roster-count">{players.length}/{event.maxPlayers}</span>
            </div>
            {players.length > 0 ? (
              <Lineup players={players} />
            ) : (
              <div className="empty-state">
                <span className="empty-state-mark">＋</span>
                <p>No players yet. Be the first to join.</p>
              </div>
            )}
            <div className="waitlist-block">
              <div className="waitlist-heading">
                <h3>Waitlist</h3>
                <span className="roster-count">{waitlist.length}</span>
              </div>
              {waitlist.length > 0 ? (
                <Lineup players={waitlist} className="waitlist-lineup" />
              ) : (
                <p className="muted">The waitlist is empty.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="event-sidebar">
          <section className="panel details-panel">
            <span className="section-label">SESSION DETAILS</span>
            <div className="detail-list">
              <div className="detail-row"><div><span>Date</span><small>Local time</small></div><strong>{date}</strong></div>
              <div className="detail-row"><div><span>Time</span><small>PT</small></div><strong>{time}</strong></div>
              <div className="detail-row"><div><span>Venue</span><small>Open in Maps above</small></div><strong>{event.venueName}</strong></div>
            </div>
            {event.notes && (
              <div className="event-note">
                <span className="meta-label">NOTE</span>
                <p className="event-note-text">
                  {splitLinks(event.notes).map((part, index) =>
                    part.type === "link" ? (
                      <a key={index} href={part.value} target="_blank" rel="noopener noreferrer">{part.value}</a>
                    ) : (
                      part.value
                    ),
                  )}
                </p>
              </div>
            )}
          </section>

          <section className="panel courts-panel">
            <span className="section-label">COURTS</span>
            <div className="court-list">
              {courts.length > 0 ? (
                courts.map((court, index) => (
                  <div key={index} className="court"><strong>Court {court}</strong><span>{time}</span></div>
                ))
              ) : (
                <p className="muted">Court details have not been added yet.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

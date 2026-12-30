import Link from "next/link";

export default function NotFound() {
  return (
    <section className="auth-card panel">
      <p className="eyebrow">NOT FOUND</p>
      <h2>This page doesn’t exist</h2>
      <p className="muted">The session may have been deleted, or the link may be incomplete.</p>
      <Link className="button" href="/">See all sessions</Link>
    </section>
  );
}

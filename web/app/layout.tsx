import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Badminton Signup", template: "%s · Badminton Signup" },
  description: "Shareable signup pages for badminton sessions, with automatic waitlists.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link className="brand" href="/">🏸 Badminton Signup</Link>
          <Link className="admin-link" href="/admin">Organizer</Link>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}

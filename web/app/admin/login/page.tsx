import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Organizer login" };

export default function LoginPage() {
  return (
    <section className="auth-card panel">
      <p className="eyebrow">ORGANIZER AREA</p>
      <h1>Sign in</h1>
      <LoginForm />
    </section>
  );
}

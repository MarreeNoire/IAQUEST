"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutPanel() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/account/logout", { method: "POST" });
      if (!response.ok) throw new Error("La déconnexion n’a pas pu être confirmée.");
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "La déconnexion n’a pas pu être confirmée.");
      setBusy(false);
    }
  }

  return <div className="auth-actions">
    <button className="game-button game-button-gold" type="button" onClick={logout} disabled={busy} aria-busy={busy}>
      {busy ? "Déconnexion…" : "Confirmer la déconnexion"}
    </button>
    {error && <p className="auth-error" role="alert">{error}</p>}
  </div>;
}

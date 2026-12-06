"use client";

import { useState } from "react";

export function DuelInviteButton() {
  const [message, setMessage] = useState("");

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(new URL("/app/arena", window.location.href).toString());
      setMessage("Le lien est copié. Envoie-le à ton adversaire.");
    } catch {
      setMessage("Impossible de copier le lien ici. Ouvre l’arène et partage son adresse.");
    }
  }

  return <div className="duel-invite-action"><button type="button" className="landing-button landing-button-wood" onClick={copyInvite}>Inviter un adversaire</button><p className="duel-invite-message" aria-live="polite">{message}</p></div>;
}

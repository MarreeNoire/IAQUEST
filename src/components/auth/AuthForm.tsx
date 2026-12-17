"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type AuthFormProps = {
  mode: "login" | "register";
  next: string;
};

export function AuthForm({ mode, next }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";
  const hintId = `${mode}-password-hint`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (isRegister && password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(isRegister ? "/api/account/register" : "/api/account/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Le serveur n’a pas répondu.");
      router.replace(next);
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Le serveur n’a pas répondu.");
      setBusy(false);
    }
  }

  return <form className="auth-form" onSubmit={submit} noValidate>
    <label htmlFor={`${mode}-email`}>Adresse e-mail</label>
    <input
      id={`${mode}-email`}
      type="email"
      autoComplete="email"
      required
      maxLength={254}
      value={email}
      onChange={(event) => setEmail(event.target.value)}
      placeholder="prenom@domaine.fr"
      aria-invalid={error ? true : undefined}
    />

    <label htmlFor={`${mode}-password`}>Mot de passe</label>
    <input
      id={`${mode}-password`}
      type="password"
      autoComplete={isRegister ? "new-password" : "current-password"}
      required
      minLength={isRegister ? 10 : undefined}
      maxLength={200}
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      aria-describedby={hintId}
    />
    <p className="auth-hint" id={hintId}>{isRegister ? "Au moins 10 caractères." : "Le mot de passe de ton compte."}</p>

    {isRegister && <>
      <label htmlFor="register-confirmation">Confirmer le mot de passe</label>
      <input
        id="register-confirmation"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={200}
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
      />
    </>}

    {error && <p className="auth-error" role="alert">{error}</p>}

    <button className="game-button game-button-gold auth-submit" type="submit" disabled={busy} aria-busy={busy}>
      {busy ? (isRegister ? "Création du compte…" : "Connexion…") : (isRegister ? "Créer mon compte" : "Se connecter")}
    </button>
  </form>;
}

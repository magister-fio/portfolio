"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function BidLoginPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bid-auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });

      const responseText = await response.text();

      let result: {
        success?: boolean;
        error?: string;
      } = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `API returned ${response.status}: ${responseText.slice(0, 150)}`,
        );
      }

      if (!response.ok) {
        setError(
          result.error ?? `Login failed with status ${response.status}.`,
        );
        return;
      }

      window.location.replace("/bid");
    } catch (error) {
      console.error("Login request failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          maxWidth: "380px",
          display: "grid",
          gap: "16px",
          padding: "28px",
          border: "1px solid #d8d8d8",
          borderRadius: "12px",
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Bid access</h1>
          <p>Enter the password to open the bid page.</p>
        </div>

        <label style={{ display: "grid", gap: "8px" }}>
          <span>Password</span>

          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            autoFocus
            style={{
              padding: "12px",
              border: "1px solid #aaa",
              borderRadius: "6px",
            }}
          />
        </label>

        {error && (
          <p role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: "12px",
            border: 0,
            borderRadius: "6px",
            color: "black",
            cursor: isSubmitting ? "not-allowed" : "pointer",
          }}
        >
          {isSubmitting ? "Checking..." : "Open bid page"}
        </button>
      </form>
    </main>
  );
}
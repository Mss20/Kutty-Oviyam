"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid username or password");
        setLoading(false);
        return;
      }

      setMessage("Login successful! Welcome to Kutty Oviyam 🎉");

      setTimeout(() => {
        window.location.replace("/");
      }, 400);
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to connect to the server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.card}>
        <div className={styles.brandHeader}>
          <div className={styles.logoEmoji}>🎨</div>
          <h1 className={styles.title}>Welcome Back!</h1>
          <p className={styles.subtitle}>Login to your Kutty Oviyam account</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="username">
              <span>👤</span> Username
            </label>
            <input
              id="username"
              type="text"
              className={styles.input}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="password">
              <span>🔒</span> Password
            </label>
            <input
              id="password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className={styles.forgotLinkRow}>
            <button
              type="button"
              className={styles.forgotLink}
              onClick={() => router.push("/forgot-password")}
            >
              Forgot Password?
            </button>
          </div>

          {error && (
            <div className={styles.errorMessage}>
              <span>⚠️</span> {error}
            </div>
          )}

          {message && (
            <div className={styles.successMessage}>
              <span>✅</span> {message}
            </div>
          )}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login to Learn & Draw 🚀"}
          </button>
        </form>

        <div className={styles.footer}>
          Don&apos;t have an account?
          <button
            type="button"
            className={styles.registerLink}
            onClick={() => router.push("/register")}
          >
            Register Here
          </button>
        </div>
      </div>
    </main>
  );
}
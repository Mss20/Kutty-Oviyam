"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./reset-password.module.css";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialToken = searchParams.get("token") || "";
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!token) {
      setError("Reset token is missing. Please check your reset link.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to reset password.");
        return;
      }

      setMessage(
        "Password changed successfully! Redirecting to login page..."
      );

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err) {
      console.error("Reset password error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.brandHeader}>
        <div className={styles.logoEmoji}>✨</div>
        <h1 className={styles.title}>Create New Password</h1>
        <p className={styles.subtitle}>
          Enter a new, strong password to secure your child&apos;s learning
          journey
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {!searchParams.get("token") && (
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="token">
              <span>🔑</span> Reset Token
            </label>
            <input
              id="token"
              type="text"
              className={styles.input}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your reset token here"
              required
            />
          </div>
        )}

        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="newPassword">
            <span>🔒</span> New Password
          </label>
          <input
            id="newPassword"
            type="password"
            className={styles.input}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="confirmPassword">
            <span>🛡️</span> Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            className={styles.input}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>

        {error && (
          <div className={styles.errorMessage}>
            <span>⚠️</span> {error}
          </div>
        )}

        {message && (
          <div className={styles.successMessage}>
            <span>🎉</span> {message}
          </div>
        )}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={loading}
        >
          {loading ? "Updating Password..." : "Update Password & Log In 🚀"}
        </button>
      </form>

      <div className={styles.backToLogin}>
        Remember your old password?
        <button
          type="button"
          className={styles.loginLink}
          onClick={() => router.push("/login")}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />
      <Suspense fallback={<div>Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}

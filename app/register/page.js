"use client";

import { useState } from "react";
import Link from "next/link";

import styles from "./register.module.css";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    parentEmail: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || message) return;

    setMessage("");
    setError("");

    // Check username
    if (formData.username && formData.username.trim().length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }

    // Check passwords
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          username: formData.username,
          parentEmail: formData.parentEmail,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      setMessage(
        "Account created successfully! Redirecting to login..."
      );

      setFormData({
        firstName: "",
        lastName: "",
        username: "",
        parentEmail: "",
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        window.location.replace("/login");
      }, 1200);
    } catch (error) {
      console.error("Registration error:", error);
      setError(
        "Unable to connect to the server. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>🎨</div>

        <h1>Create Account</h1>

        <p className={styles.subtitle}>
          Create a Kutty Oviyam account for your child
        </p>

        <form onSubmit={handleSubmit}>
          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label htmlFor="firstName">
                Child First Name
              </label>

              <input
                id="firstName"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="lastName">
                Child Last Name
              </label>

              <input
                id="lastName"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter username"
              autoComplete="username"
              minLength={3}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="parentEmail">
              Parent Email ID
            </label>

            <input
              id="parentEmail"
              name="parentEmail"
              type="email"
              value={formData.parentEmail}
              onChange={handleChange}
              placeholder="parent@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>
          </div>

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          {message && (
            <div className={styles.success}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className={styles.button}
            disabled={loading || Boolean(message)}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className={styles.loginText}>
          Already have an account?
          <Link href="/login" className={styles.link}>
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
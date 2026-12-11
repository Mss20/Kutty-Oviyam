"use client";

import Link from "next/link";
import styles from "./Header.module.css";

export default function Header({ userName, showBack = false, backUrl = "/", compact = false }) {
  async function handleLogout() {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
      });
      if (res.ok) {
        window.location.replace("/login");
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  }

  return (
    <header className={`${styles.header} ${compact ? styles.compactHeader : ""}`}>
      <div className={styles.brandContainer}>
        {showBack && (
          <Link
            href={backUrl}
            className={styles.backButton}
            aria-label={backUrl === "/" ? "Back to Home" : "Go Back"}
          >
            <span className={styles.backIcon}>{backUrl === "/" ? "🏠" : "🔙"}</span>
            <span className={styles.backText}>{backUrl === "/" ? "Home" : "Back"}</span>
          </Link>
        )}
        <Link
          href="/"
          className={styles.logoBadge}
        >
          <span className={styles.logoIcon}>🎨</span>
          <div className={styles.brandText}>
            <h1 className={styles.title}>Kutty Oviyam</h1>
            <span className={styles.tagline}>Little Art World</span>
          </div>
        </Link>
      </div>

      <div className={styles.userSection}>
        {userName && (
          <div className={styles.greeting}>
            <span className={styles.avatar}>⭐</span>
            <span className={styles.name}>{userName}</span>
          </div>
        )}
        <button
          type="button"
          className={styles.logoutButton}
          onClick={handleLogout}
          id="header-logout-button"
        >
          <span className={styles.logoutIcon}>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

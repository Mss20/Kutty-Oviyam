"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./ProtectedRoute.module.css";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && isMounted) {
            setAuthenticated(true);
            setLoading(false);
            return;
          }
        }
        if (isMounted) {
          router.replace("/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        if (isMounted) {
          router.replace("/login");
        }
      }
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingCard}>
          <div className={styles.loadingEmoji}>🎨</div>
          <h2 className={styles.loadingText}>Loading Kutty Oviyam...</h2>
          <div className={styles.spinner} />
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return null;
  }

  return children;
}

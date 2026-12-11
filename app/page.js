"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./home.module.css";

const modules = [
  {
    id: "tracing",
    title: "Tracing Line",
    description: "Practice lines, shapes and pictures",
    icon: "✏️",
    color: "orange",
    path: "/tracing-line",
    tag: "Trace ✏️",
    buttonText: "Start Tracing ✏️",
  },
  {
    id: "drawing-practice",
    title: "Drawing Practice",
    description: "Practice with 25 activities across 5 categories",
    icon: "🎨",
    color: "blue",
    path: "/drawing-practice",
    tag: "Draw 🎨",
    buttonText: "Start Drawing 🎨",
  },
  {
    id: "coloring",
    title: "Coloring Practice",
    description: "Color beautiful pictures",
    icon: "🖍️",
    color: "pink",
    path: "/coloring",
    tag: "Color 🖍️",
    buttonText: "Start Coloring 🖍️",
  },
  {
    id: "quiz",
    title: "Quiz",
    description: "Test your drawing knowledge",
    icon: "🧩",
    color: "purple",
    path: "/quiz",
    tag: "Quiz 🧩",
    buttonText: "Start Quiz 🧩",
  },
  {
    id: "rewards",
    title: "Rewards",
    description: "Collect stars and badges",
    icon: "🏆",
    color: "yellow",
    path: "/rewards",
    tag: "Trophies 🏆",
    buttonText: "View Rewards 🏆",
  },
  {
    id: "progress",
    title: "Progress",
    description: "Track your learning",
    icon: "📊",
    color: "green",
    path: "/progress",
    tag: "Progress 📊",
    buttonText: "Check Progress 📊",
  },
];

export default function HomePage() {
  const [childName, setChildName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchUserData() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && isMounted) {
            setChildName(data.user.firstName);
            setLoading(false);
            return;
          }
        }
        if (isMounted) {
          window.location.replace("/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        if (isMounted) {
          window.location.replace("/login");
        }
      }
    }

    fetchUserData();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        window.location.replace("/login");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  }


  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.container} style={{ textAlign: "center", paddingTop: "100px" }}>
          <div style={{ fontSize: "56px", animation: "bounceSmall 1.2s infinite" }}>🎨</div>
          <h2 style={{ fontSize: "28px", marginTop: "16px", color: "#263238" }}>
            Loading Kutty Oviyam...
          </h2>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      {/* Decorative background shapes */}
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />
      <div className={`${styles.decorCircle} ${styles.decorThree}`} />

      <div className={styles.container}>
        {/* Header with Kutty Oviyam on left and rounded Logout button on right */}
        <header className={styles.header}>
          <div className={styles.brand}>
            <div className={styles.brandIcon}>🎨</div>
            <div className={styles.brandText}>
              <h1>Kutty Oviyam</h1>
              <p>Little Art World</p>
            </div>
          </div>

          <div className={styles.headerRight}>
            <button
              type="button"
              className={styles.logoutButton}
              onClick={handleLogout}
              id="home-logout-button"
              aria-label="Logout"
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Welcome Section */}
        <section className={styles.welcome}>
          <div className={styles.welcomeText}>
            <div className={styles.helloBadge}>🌟 Let&apos;s Create!</div>

            <h2>
              Welcome,
              <br />
              {childName ? `${childName}!` : "Little Artist! 👋"}
            </h2>

            <p>
              Pick an activity and have fun learning, drawing and creating!
            </p>
          </div>

          <div className={styles.welcomeCharacter}>
            <div className={styles.sun}>☀️</div>
            <div className={styles.artist}>👩‍🎨</div>
            <div className={styles.paintSplash}>🎨</div>
          </div>
        </section>

        {/* Activity Heading */}
        <section className={styles.activityHeader}>
          <div>
            <h2>Choose an Activity 🚀</h2>
            <p>What would you like to do today?</p>
          </div>
        </section>

        {/* Exactly Six Module Cards */}
        <section className={styles.moduleGrid}>
          {modules.map((module) => (
            <Link
              key={module.id}
              href={module.path}
              className={`${styles.moduleCard} ${styles[module.color]}`}
              id={`module-card-${module.id}`}
            >
              <div className={styles.cardTop}>
                <div className={styles.moduleIcon}>{module.icon}</div>
                <div className={styles.gameTag}>{module.tag}</div>
              </div>

              <div className={styles.cardContent}>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </div>

              <div className={styles.cardButton}>
                {module.buttonText}
              </div>
            </Link>
          ))}
        </section>

        {/* Bottom Fun Encouragement Message */}
        <section className={styles.funMessage}>
          <span>🌈</span>
          <div>
            <strong>Every picture tells a story!</strong>
            <p>Keep drawing and have fun! 🎉</p>
          </div>
          <span>⭐</span>
        </section>
      </div>
    </main>
  );
}
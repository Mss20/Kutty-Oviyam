"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header/Header";
import styles from "./tracing-line.module.css";

const tracingCategories = [
  {
    id: "shape",
    title: "Shape Tracing",
    description: "Trace simple shapes",
    level: "Level 1",
    theme: "shapeTheme",
    icon: "🟡",
    previewImage: "/images/tracing/shape/circle.svg",
    emojiSet: ["⚪", "⏹️", "🔺", "▭", "⭐"],
    path: "/tracing-line/shape",
    activityCount: "5 Activities",
    actionText: "Trace Shapes ✏️",
  },
  {
    id: "half",
    title: "Half Tracing",
    description: "Complete the missing half",
    level: "Level 2",
    theme: "halfTheme",
    icon: "🟢",
    previewImage: "/images/tracing/half/butterfly.svg",
    emojiSet: ["🦋", "🌸", "🍃", "🏠", "😀"],
    path: "/tracing-line/half",
    activityCount: "5 Activities",
    actionText: "Trace Half ✏️",
  },
  {
    id: "full",
    title: "Full Tracing",
    description: "Trace the whole picture",
    level: "Level 3",
    theme: "fullTheme",
    icon: "🟣",
    previewImage: "/images/tracing/full/apple.svg",
    emojiSet: ["🍎", "🐟", "🐱", "🚗", "🐘"],
    path: "/tracing-line/full",
    activityCount: "5 Activities",
    actionText: "Trace Pictures ✏️",
  },
];

export default function TracingLinePage() {
  const [userName, setUserName] = useState("");
  const [completedCounts, setCompletedCounts] = useState({
    shape: 0,
    half: 0,
    full: 0,
  });

  useEffect(() => {
    // Check logged-in child and optionally fetch progress
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          setUserName(data.user.firstName);
        } else {
          window.location.replace("/login");
        }
      })
      .catch(() => window.location.replace("/login"));

    // Fetch progress if available
    fetch("/api/tracing/progress")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success && data.progress) {
          const counts = { shape: 0, half: 0, full: 0 };
          data.progress.forEach((item) => {
            if (item.completed && item.progress >= 100 && counts[item.module] !== undefined) {
              counts[item.module]++;
            }
          });
          setCompletedCounts(counts);
        }
      })
      .catch(() => {
        // Fallback gracefully if route not ready yet
      });
  }, []);

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        <Header userName={userName} showBack={true} backUrl="/" />

        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <span>✏️</span> Tracing Line Practice
          </div>
          <h1 className={styles.title}>✏️ Tracing Line</h1>
          <p className={styles.subtitle}>Choose a tracing activity</p>
        </div>

        {/* Exactly Three Cards */}
        <div className={styles.cardsGrid}>
          {tracingCategories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.path}
              className={`${styles.moduleCard} ${styles[cat.theme]}`}
              id={`tracing-module-${cat.id}`}
            >
              <div className={styles.cardHeader}>
                <span className={styles.cardEmoji}>{cat.icon}</span>
                <span className={styles.levelTag}>{cat.level}</span>
              </div>

              <div className={styles.previewBox}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.previewImage}
                  alt={cat.title}
                  className={styles.previewImg}
                />
              </div>

              <div className={styles.cardBody}>
                <h2 className={styles.cardTitle}>{cat.title}</h2>
                <p className={styles.cardDesc}>{cat.description}</p>
              </div>

              <div className={styles.cardFooter}>
                <span className={styles.activityTally}>
                  {completedCounts[cat.id] > 0
                    ? `${completedCounts[cat.id]} / 5 Done ⭐`
                    : cat.activityCount}
                </span>
                <span className={styles.cardAction}>
                  {cat.actionText || "Start Tracing ✏️"}
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className={styles.backHomeRow}>
          <Link
            href="/"
            className={styles.backHomeBtn}
          >
            <span>🏠</span> Home Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

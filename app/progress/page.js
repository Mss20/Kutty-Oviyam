"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header/Header";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import { tracingModules } from "@/lib/tracing-data";
import styles from "./progress.module.css";

export default function ProgressPage() {
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [progressMap, setProgressMap] = useState({});

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        // 1. Check Auth
        const meRes = await fetch("/api/auth/me");
        if (!meRes.ok) {
          window.location.replace("/login");
          return;
        }
        const meData = await meRes.json();
        if (!meData.authenticated || !meData.user) {
          window.location.replace("/login");
          return;
        }

        if (isMounted) {
          setUserName(meData.user.firstName);
        }

        // 2. Fetch Tracing Progress
        const progRes = await fetch("/api/tracing/progress");
        if (progRes.ok) {
          const progData = await progRes.json();
          if (progData.success && progData.progress) {
            const map = {};
            progData.progress.forEach((item) => {
              map[item.activityId] = item;
            });
            if (isMounted) {
              setProgressMap(map);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load progress:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute tallies
  const modulesList = Object.values(tracingModules);
  const totalActivities = 15;

  let totalCompleted = 0;
  modulesList.forEach((mod) => {
    mod.activities.forEach((act) => {
      const p = progressMap[act.id];
      if (p && p.completed && p.progress >= 100) {
        totalCompleted++;
      }
    });
  });

  const overallPercentage = Math.round((totalCompleted / totalActivities) * 100);

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.container} style={{ textAlign: "center", paddingTop: "80px" }}>
          <div style={{ fontSize: "52px", animation: "bounceSmall 1.2s infinite" }}>📊</div>
          <h2 style={{ color: "#1e293b", marginTop: "16px" }}>Loading Your Progress...</h2>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        <Header userName={userName} showBack={true} backUrl="/" />

        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <span>📊</span> Learning Progress Tracker
          </div>
          <h1 className={styles.title}>
            {userName ? `${userName}'s Progress` : "Learning Progress"}
          </h1>
          <p className={styles.subtitle}>
            Track all completed drawings, stars earned, and skill progression!
          </p>
        </div>

        {/* Global Overview Card */}
        <div className={styles.overviewCard}>
          <div className={styles.overviewHeader}>
            <div>
              <span className={styles.overviewLabel}>Overall Completion</span>
              <h2 className={styles.overviewTally}>
                {totalCompleted} / {totalActivities} Tracing Activities Done
              </h2>
            </div>
            <span className={styles.overviewPercent}>{overallPercentage}%</span>
          </div>
          <ProgressBar
            percentage={overallPercentage}
            showLabel={false}
            color="green"
          />
        </div>

        {/* Module Breakdown List */}
        <div className={styles.modulesList}>
          {modulesList.map((mod) => {
            const completedCount = mod.activities.filter((act) => {
              const p = progressMap[act.id];
              return p && p.completed && p.progress >= 100;
            }).length;

            const badgeColorClass =
              mod.id === "shape"
                ? styles.badgeOrange
                : mod.id === "half"
                  ? styles.badgeGreen
                  : styles.badgePurple;

            return (
              <div key={mod.id} className={styles.moduleSection}>
                <div className={styles.moduleHeader}>
                  <div className={styles.moduleTitleRow}>
                    <span className={styles.moduleIcon}>
                      {mod.id === "shape" ? "🟡" : mod.id === "half" ? "🟢" : "🟣"}
                    </span>
                    <h2 className={styles.moduleName}>{mod.title}</h2>
                  </div>
                  <div className={`${styles.moduleBadge} ${badgeColorClass}`}>
                    {mod.title}: {completedCount} / {mod.activities.length} completed
                  </div>
                </div>

                {/* List of 5 activities with exact required status format */}
                <div className={styles.activitiesList}>
                  {mod.activities.map((act) => {
                    const record = progressMap[act.id];
                    const actProgress = Number(record?.progress) || 0;
                    const isDone = Boolean(record?.completed && actProgress >= 100);

                    return (
                      <Link
                        key={act.id}
                        href={`/tracing-line/activity/${act.id}`}
                        className={`${styles.activityItem} ${isDone ? styles.activityItemCompleted : ""
                          }`}
                      >
                        <span className={styles.activityName}>
                          <span>{act.icon}</span> {act.title}
                        </span>

                        <div>
                          {isDone ? (
                            <span className={styles.statusCheck}>✓ {act.title}</span>
                          ) : actProgress > 0 ? (
                            <span className={styles.statusPercent}>
                              {actProgress}% {act.title}
                            </span>
                          ) : (
                            <span className={styles.statusNotStarted}>
                              Not Started {act.title}
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.actionRow}>
          <Link
            href="/tracing-line"
            className={styles.primaryAction}
          >
            Continue Tracing ✏️
          </Link>
          <Link
            href="/rewards"
            className={styles.secondaryAction}
          >
            View Badges & Rewards 🏆
          </Link>
        </div>
      </div>
    </main>
  );
}

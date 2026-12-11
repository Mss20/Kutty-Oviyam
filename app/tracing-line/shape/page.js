"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import ActivityCard from "@/components/ActivityCard/ActivityCard";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import { getTracingModule } from "@/lib/tracing-data";
import styles from "./shape.module.css";

export default function ShapeTracingPage() {
  const router = useRouter();
  const shapeModule = getTracingModule("shape");

  const [userName, setUserName] = useState("");
  const [activityProgress, setActivityProgress] = useState({});

  useEffect(() => {
    // Verify user authentication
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

    // Fetch user progress for activities
    fetch("/api/tracing/progress")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success && data.progress) {
          const map = {};
          data.progress.forEach((item) => {
            map[item.activityId] = item;
          });
          setActivityProgress(map);
        }
      })
      .catch(() => {});
  }, [router]);

  const completedCount = shapeModule.activities.filter((act) => {
    const prog = activityProgress[act.id];
    return prog && prog.progress >= 100 && prog.completed;
  }).length;

  const totalActivities = shapeModule.activities.length;
  const progressPercent = Math.round(
    (completedCount / totalActivities) * 100
  );

  function handleStartActivity(activityId) {
    router.push(`/tracing-line/activity/${activityId}`);
  }

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        <Header
          userName={userName}
          showBack={true}
          backUrl="/tracing-line"
        />

        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <span>🟡</span> Level 1 • Beginner
          </div>
          <h1 className={styles.title}>Shape Tracing</h1>
          <p className={styles.subtitle}>
            Trace lines and curves to master fundamental shapes!
          </p>

          <div className={styles.progressSection}>
            <ProgressBar
              percentage={progressPercent}
              label={`Shapes Completed (${completedCount} / ${totalActivities})`}
              color="orange"
            />
          </div>
        </div>

        {/* Exactly Five Activity Cards */}
        <div className={styles.cardsGrid}>
          {shapeModule.activities.map((activity) => {
            const prog = activityProgress[activity.id];
            const p = prog?.progress || 0;
            const isActCompleted = Boolean(prog?.completed && p >= 100);
            return (
              <ActivityCard
                key={activity.id}
                activity={activity}
                isCompleted={isActCompleted}
                progress={p}
                stars={prog?.stars || 0}
                onClick={() => handleStartActivity(activity.id)}
              />
            );
          })}
        </div>

        <div className={styles.backRow}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => router.push("/tracing-line")}
          >
            <span>🎨</span> Tracing Activities
          </button>
        </div>
      </div>
    </main>
  );
}

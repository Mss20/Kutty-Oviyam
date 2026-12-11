"use client";

import { calculateTracingStarsAndCompletion } from "@/lib/tracing-data";
import styles from "./ActivityCard.module.css";

export default function ActivityCard({
  activity,
  isCompleted = false,
  progress = 0,
  stars = 0,
  onClick,
}) {
  const numericProgress = Math.max(
    0,
    Math.min(100, Math.round(typeof progress === "number" ? progress : Number(progress) || 0))
  );

  const calculated = calculateTracingStarsAndCompletion(numericProgress);
  const effectiveCompleted = Boolean(numericProgress >= 100 && (isCompleted || calculated.completed));
  const effectiveStars = calculated.stars;

  return (
    <div
      className={`${styles.card} ${effectiveCompleted ? styles.completedCard : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onClick?.();
        }
      }}
    >
      <div className={styles.imageContainer}>
        {activity.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activity.image}
            alt={activity.title}
            className={styles.image}
          />
        ) : (
          <span className={styles.fallbackIcon}>{activity.icon || "✏️"}</span>
        )}
        {effectiveCompleted && (
          <div className={styles.completedBadge} title="Activity Completed!">
            ✓
          </div>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{activity.title}</h3>
          <span className={styles.icon}>{activity.icon}</span>
        </div>
        <p className={styles.description}>{activity.description}</p>

        <div className={styles.progressRow}>
          {effectiveCompleted ? (
            <div className={styles.starsRow}>
              {"⭐".repeat(effectiveStars)}
              <span className={styles.doneText}>Completed!</span>
            </div>
          ) : numericProgress > 0 ? (
            <div className={styles.inProgressRow}>
              <div className={styles.miniBar}>
                <div
                  className={styles.miniFill}
                  style={{ width: `${numericProgress}%` }}
                />
              </div>
              <span className={styles.progressPercent}>{numericProgress}%</span>
              {effectiveStars > 0 && (
                <span
                  style={{ fontSize: "14px", display: "flex", alignItems: "center" }}
                  title={`${effectiveStars} Star${effectiveStars > 1 ? "s" : ""}`}
                >
                  {"⭐".repeat(effectiveStars)}
                </span>
              )}
            </div>
          ) : (
            <span className={styles.notStartedBadge}>Not Started</span>
          )}
        </div>

        <button
          type="button"
          className={styles.startButton}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
        >
          {effectiveCompleted ? "Practice Again 🎨" : "Start Tracing ✏️"}
        </button>
      </div>
    </div>
  );
}

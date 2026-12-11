"use client";

import styles from "./ModuleCard.module.css";

export default function ModuleCard({
  icon,
  title,
  description,
  level,
  color = "orange",
  onClick,
  progressText,
  buttonText = "Start 🎨",
}) {
  return (
    <button
      type="button"
      className={`${styles.card} ${styles[color] || styles.orange}`}
      onClick={onClick}
    >
      <div className={styles.cardHeader}>
        <span className={styles.icon}>{icon}</span>
        {level && <span className={styles.levelBadge}>{level}</span>}
      </div>

      <div className={styles.cardBody}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
      </div>

      <div className={styles.cardFooter}>
        {progressText ? (
          <span className={styles.progressBadge}>{progressText}</span>
        ) : (
          <span className={styles.actionText}>
            Let&apos;s Draw! <span>✨</span>
          </span>
        )}
        <span className={styles.playBtn}>{buttonText}</span>
      </div>
    </button>
  );
}

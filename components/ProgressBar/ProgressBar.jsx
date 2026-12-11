"use client";

import styles from "./ProgressBar.module.css";

export default function ProgressBar({
  percentage = 0,
  label = "Progress",
  showLabel = true,
  color = "orange",
}) {
  const safePercentage = Math.min(100, Math.max(0, Math.round(percentage)));

  return (
    <div className={styles.container}>
      {showLabel && (
        <div className={styles.labelRow}>
          <span className={styles.label}>{label}</span>
          <span className={styles.percentText}>{safePercentage}% Complete</span>
        </div>
      )}
      <div className={styles.track}>
        <div
          className={`${styles.fill} ${styles[color] || styles.orange}`}
          style={{ width: `${safePercentage}%` }}
        >
          {safePercentage >= 15 && (
            <span className={styles.starIndicator}>⭐</span>
          )}
        </div>
      </div>
    </div>
  );
}

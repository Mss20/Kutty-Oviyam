"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header/Header";
import styles from "./rewards.module.css";

export default function RewardsPage() {
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [rewardsData, setRewardsData] = useState({
    stats: {
      totalMasterUnlocked: 0,
      totalMasterRewards: 3,
      tracing: { completed: 0, total: 15, percentage: 0 },
      drawing: { completed: 0, total: 25, percentage: 0 },
      coloring: { completed: 0, total: 10, percentage: 0 },
    },
    masterRewards: [],
  });

  useEffect(() => {
    let isMounted = true;

    async function loadRewards() {
      try {
        // 1. Verify User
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

        // 2. Fetch Master Artist Rewards
        const rewRes = await fetch("/api/rewards");
        if (rewRes.ok) {
          const data = await rewRes.json();
          if (data.success && isMounted) {
            setRewardsData({
              stats: data.stats,
              masterRewards: data.masterRewards || [],
            });
          }
        }
      } catch (err) {
        console.error("Failed to load rewards:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadRewards();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.container} style={{ textAlign: "center", paddingTop: "80px" }}>
          <div style={{ fontSize: "56px", animation: "bounceSmall 1.2s infinite" }}>🏆</div>
          <h2 style={{ color: "#1e293b", marginTop: "16px", fontSize: "24px" }}>
            Loading Your Master Rewards...
          </h2>
        </div>
      </main>
    );
  }

  const { stats, masterRewards } = rewardsData;

  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />
      <div className={`${styles.decorCircle} ${styles.decorThree}`} />

      <div className={styles.container}>
        <Header userName={userName} showBack={true} backUrl="/" />

        {/* Hero Section */}
        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <span>🏆</span> Master Artist Rewards
          </div>
          <h1 className={styles.title}>
            {userName ? `${userName}'s Master Rewards` : "Master Artist Rewards"}
          </h1>
          <p className={styles.subtitle}>
            Complete all learning activities in each module to unlock famous artist titles!
          </p>
        </div>

        {/* Top Statistics: Master Rewards Summary + Module Breakdown */}
        <div className={styles.statsGrid}>
          {/* Main Master Rewards Summary */}
          <div className={`${styles.statCard} ${styles.statCardMain}`}>
            <div className={styles.statIcon}>🏆</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>Master Rewards</div>
              <div className={styles.statValue}>
                {stats.totalMasterUnlocked} / 3 Unlocked
              </div>
            </div>
          </div>

          {/* Module 1: Tracing */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🎨</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>Tracing Line</div>
              <div className={styles.statValue}>
                {stats.tracing.completed} / 15 Activities
              </div>
              <div className={styles.miniProgressBar}>
                <div
                  className={styles.miniProgressFill}
                  style={{
                    width: `${Math.min(100, Math.round((stats.tracing.completed / 15) * 100))}%`,
                    backgroundColor: "#f59e0b",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Module 2: Drawing */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🖌️</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>Drawing Practice</div>
              <div className={styles.statValue}>
                {stats.drawing.completed} / 25 Activities
              </div>
              <div className={styles.miniProgressBar}>
                <div
                  className={styles.miniProgressFill}
                  style={{
                    width: `${Math.min(100, Math.round((stats.drawing.completed / 25) * 100))}%`,
                    backgroundColor: "#3b82f6",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Module 3: Coloring */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🖍️</div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>Coloring Practice</div>
              <div className={styles.statValue}>
                {stats.coloring.completed} / 10 Activities
              </div>
              <div className={styles.miniProgressBar}>
                <div
                  className={styles.miniProgressFill}
                  style={{
                    width: `${Math.min(100, Math.round((stats.coloring.completed / 10) * 100))}%`,
                    backgroundColor: "#ec4899",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Master Artist Rewards Section: Exactly 3 Cards */}
        <div className={styles.masterSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <span>🏆</span> Master Artist Rewards
            </h2>
            <p className={styles.sectionSubtitle}>
              Three prestigious honors inspired by legendary masters of art
            </p>
          </div>

          <div className={styles.cardsGrid}>
            {masterRewards.map((reward) => {
              const pct = Math.min(
                100,
                Math.round((reward.progressCurrent / reward.progressTotal) * 100)
              );

              return (
                <div
                  key={reward.id}
                  className={`${styles.rewardCard} ${
                    reward.unlocked ? styles.rewardCardUnlocked : styles.rewardCardLocked
                  }`}
                >
                  {reward.unlocked && <div className={styles.unlockedRibbon}>UNLOCKED!</div>}

                  {/* Big Artist Icon */}
                  <div className={styles.cardIconWrapper}>
                    <span className={styles.cardBigIcon}>{reward.icon}</span>
                  </div>

                  {/* Card Titles */}
                  <div className={styles.cardContent}>
                    <div className={styles.artistName}>{reward.artist}</div>
                    <h3 className={styles.roleTitle}>{reward.role}</h3>
                    <div className={styles.categoryBadge}>{reward.categoryLabel}</div>

                    <p className={styles.requirementText}>{reward.description}</p>

                    {/* Progress Bar & Text */}
                    <div className={styles.progressContainer}>
                      <div className={styles.progressLabelRow}>
                        <span className={styles.progressLabel}>Progress:</span>
                        <span className={styles.progressNumbers}>
                          {reward.progressText}
                        </span>
                      </div>
                      <div className={styles.progressBarTrack}>
                        <div
                          className={styles.progressBarFill}
                          style={{
                            width: `${pct}%`,
                            background: reward.unlocked
                              ? "linear-gradient(90deg, #10b981, #059669)"
                              : "linear-gradient(90deg, #f59e0b, #ef4444)",
                          }}
                        />
                      </div>
                    </div>

                    {/* Status Display */}
                    <div className={styles.statusBox}>
                      {reward.unlocked ? (
                        <div className={styles.statusUnlockedContent}>
                          <span className={styles.unlockedCheck}>✓ Unlocked!</span>
                          <span className={styles.unlockedTrophyTitle}>
                            {reward.badgeTitle}
                          </span>
                        </div>
                      ) : (
                        <div className={styles.statusLockedContent}>
                          <span className={styles.lockedPill}>
                            <span>🔒</span> Locked
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <Link
                      href={reward.actionUrl}
                      className={`${styles.cardActionBtn} ${
                        reward.unlocked ? styles.cardActionBtnUnlocked : styles.cardActionBtnLocked
                      }`}
                    >
                      <span>{reward.actionText}</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}

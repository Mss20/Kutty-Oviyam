"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header/Header";
import styles from "./gallery.module.css";

export default function GalleryPage() {
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(true);
  const [drawings, setDrawings] = useState([]);
  const [selectedDrawing, setSelectedDrawing] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadGalleryData() {
      try {
        // 1. Verify Authentication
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

        // 2. Fetch Drawings from MongoDB
        const gallRes = await fetch("/api/gallery");
        if (gallRes.ok) {
          const gallData = await gallRes.json();
          if (gallData.success && isMounted) {
            setDrawings(gallData.drawings || []);
          }
        }
      } catch (err) {
        console.error("Error loading gallery:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadGalleryData();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleDownload(imageData, title) {
    const link = document.createElement("a");
    link.href = imageData;
    link.download = `kutty-oviyam-${title.toLowerCase().replace(/\s+/g, "-")}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function formatDate(dateStr) {
    if (!dateStr) return "Recently";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Recently";
    }
  }

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.container} style={{ textAlign: "center", paddingTop: "80px" }}>
          <div style={{ fontSize: "52px", animation: "bounceSmall 1.2s infinite" }}>🖼️</div>
          <h2 style={{ color: "#1e293b", marginTop: "16px" }}>Loading Your Art Gallery...</h2>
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
            <span>🖼️</span> My Little Masterpieces
          </div>
          <h1 className={styles.title}>
            {userName ? `${userName}'s Drawing Gallery` : "Drawing Gallery"}
          </h1>
          <p className={styles.subtitle}>
            View and download all the wonderful pictures you have traced and drawn!
          </p>
        </div>

        {/* If no drawings exist, show exact required message */}
        {drawings.length === 0 ? (
          <div className={styles.emptyCard}>
            <div className={styles.emptyEmoji}>🎨</div>
            <h2 className={styles.emptyTitle}>No drawings yet!</h2>
            <p className={styles.emptyText}>
              Complete a drawing activity to see it here.
            </p>
            <Link
              href="/tracing-line"
              className={styles.startTracingBtn}
            >
              Start Tracing Activity ✏️
            </Link>
          </div>
        ) : (
          <div className={styles.galleryGrid}>
            {drawings.map((drawing) => (
              <div key={drawing._id} className={styles.galleryCard}>
                <div
                  className={styles.imageArea}
                  onClick={() => setSelectedDrawing(drawing)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setSelectedDrawing(drawing);
                    }
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={drawing.imageData}
                    alt={drawing.title}
                    className={styles.previewImage}
                  />
                  <div className={styles.hoverOverlay}>
                    <span className={styles.zoomBadge}>🔍 View Full Size</span>
                  </div>
                </div>

                <div className={styles.cardDetails}>
                  <h3 className={styles.activityName}>{drawing.title}</h3>
                  <div className={styles.dateRow}>
                    <span>📅</span>
                    <span>{formatDate(drawing.createdAt)}</span>
                  </div>

                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      className={styles.downloadBtn}
                      onClick={() =>
                        handleDownload(drawing.imageData, drawing.title)
                      }
                      title="Download drawings"
                    >
                      <span>📥</span> Download drawings
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Fullscreen Artwork Lightbox Modal */}
        {selectedDrawing && (
          <div
            className={styles.modalBackdrop}
            onClick={() => setSelectedDrawing(null)}
          >
            <div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setSelectedDrawing(null)}
                aria-label="Close"
              >
                ✕
              </button>

              <h2 className={styles.modalTitle}>{selectedDrawing.title}</h2>
              <p className={styles.modalDate}>
                Created on {formatDate(selectedDrawing.createdAt)}
              </p>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedDrawing.imageData}
                alt={selectedDrawing.title}
                className={styles.modalImage}
              />

              <button
                type="button"
                className={styles.startTracingBtn}
                onClick={() =>
                  handleDownload(
                    selectedDrawing.imageData,
                    selectedDrawing.title
                  )
                }
                title="Download drawings"
              >
                <span>📥</span> Download drawings
              </button>
            </div>
          </div>
        )}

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

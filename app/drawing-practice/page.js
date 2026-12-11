"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import {
  DRAWING_CATEGORIES,
  drawingPracticeCards,
  getDrawingCategory,
} from "@/lib/drawing-practice-data";
import styles from "./drawing-practice.module.css";

const CRAYON_PALETTE = [
  { name: "Rainbow", hex: "rainbow" },
  { name: "Crimson", hex: "#ef4444" },
  { name: "Orange", hex: "#f97316" },
  { name: "Sunny Yellow", hex: "#eab308" },
  { name: "Lime Green", hex: "#22c55e" },
  { name: "Sky Blue", hex: "#0ea5e9" },
  { name: "Royal Blue", hex: "#2563eb" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Bubblegum Pink", hex: "#ec4899" },
  { name: "Brown", hex: "#854d0e" },
  { name: "Black", hex: "#1e293b" },
  { name: "White", hex: "#ffffff" },
];

const BRUSH_SIZES = [
  { label: "Fine", size: 4, dot: 6 },
  { label: "Medium", size: 10, dot: 12 },
  { label: "Thick", size: 18, dot: 18 },
  { label: "Chunky", size: 28, dot: 26 },
];

// Fixed logical canvas dimensions for consistent coordinate system
const CANVAS_LOGICAL_WIDTH = 640;
const CANVAS_LOGICAL_HEIGHT = 480;

export default function DrawingPracticePage() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  // Selected category: null shows the 5 category overview cards, or 'animals', 'everyday-objects', etc.
  const [selectedCategoryId, setSelectedCategoryId] = useState("animals");
  const [selectedCard, setSelectedCard] = useState(null);

  // Studio drawing tool state
  const [activeColor, setActiveColor] = useState("#f97316");
  const [customColor, setCustomColor] = useState("#9333ea");
  const [isCustomColorSelected, setIsCustomColorSelected] = useState(false);
  const [brushSize, setBrushSize] = useState(10);
  const [isEraser, setIsEraser] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const rainbowHueRef = useRef(0);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  // Verify authentication on mount
  useEffect(() => {
    let isMounted = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted) {
          if (data.authenticated && data.user) {
            setUserName(data.user.firstName);
          } else {
            window.location.replace("/login");
          }
        }
      })
      .catch(() => {
        if (isMounted) window.location.replace("/login");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Save canvas snapshot for Undo / Redo
  const saveStateToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      if (newHistory.length >= 30) {
        newHistory.shift();
      }
      newHistory.push(snapshot);
      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
      setCanUndo(historyIndexRef.current > 0);
      setCanRedo(false);
    } catch (err) {
      console.warn("Could not save history state:", err);
    }
  }, []);

  // Undo last stroke
  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const targetSnapshot = historyRef.current[historyIndexRef.current];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && targetSnapshot) {
      ctx.putImageData(targetSnapshot, 0, 0);
    }
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  // Redo stroke
  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const targetSnapshot = historyRef.current[historyIndexRef.current];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && targetSnapshot) {
      ctx.putImageData(targetSnapshot, 0, 0);
    }
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  // Initialize canvas with fixed logical dimensions & clean white surface
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = CANVAS_LOGICAL_WIDTH;
    canvas.height = CANVAS_LOGICAL_HEIGHT;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_LOGICAL_WIDTH, CANVAS_LOGICAL_HEIGHT);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    try {
      const initialSnapshot = ctx.getImageData(0, 0, CANVAS_LOGICAL_WIDTH, CANVAS_LOGICAL_HEIGHT);
      historyRef.current = [initialSnapshot];
      historyIndexRef.current = 0;
    } catch (err) {
      console.warn("Could not capture initial canvas state:", err);
      historyRef.current = [];
      historyIndexRef.current = -1;
    }
    setCanUndo(false);
    setCanRedo(false);
  }, []);

  // Keyboard shortcut listener for Ctrl+Z and Ctrl+Y / Ctrl+Shift+Z
  useEffect(() => {
    if (!selectedCard) return;

    function handleKeyDown(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      const isMac =
        typeof navigator !== "undefined" &&
        /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if (modifier && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        handleRedo();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCard, handleUndo, handleRedo]);

  // Color picker handlers
  function handleCustomColorChange(e) {
    const newColor = e.target.value;
    setCustomColor(newColor);
    setActiveColor(newColor);
    setIsCustomColorSelected(true);
    setIsEraser(false);
  }

  function handleSelectCustomColor() {
    setActiveColor(customColor);
    setIsCustomColorSelected(true);
    setIsEraser(false);
  }

  useEffect(() => {
    if (selectedCard) {
      const timer = setTimeout(() => {
        initCanvas();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedCard, initCanvas]);

  // Translate pointer client coordinates to fixed canvas logical coordinates
  function getCanvasCoords(event) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e) {
    e.target.setPointerCapture?.(e.pointerId);

    isDrawingRef.current = true;
    const coords = getCanvasCoords(e);
    lastPointRef.current = coords;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    let strokeColor = activeColor;
    if (activeColor === "rainbow") {
      rainbowHueRef.current = (rainbowHueRef.current + 12) % 360;
      strokeColor = `hsl(${rainbowHueRef.current}, 95%, 55%)`;
    }

    ctx.beginPath();
    ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
    if (isEraser) {
      ctx.fillStyle = "#ffffff";
    } else {
      ctx.fillStyle = strokeColor;
    }
    ctx.fill();
  }

  function handlePointerMove(e) {
    if (!isDrawingRef.current) return;
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    let strokeColor = activeColor;
    if (activeColor === "rainbow") {
      rainbowHueRef.current = (rainbowHueRef.current + 4) % 360;
      strokeColor = `hsl(${rainbowHueRef.current}, 95%, 55%)`;
    }

    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isEraser) {
      ctx.strokeStyle = "#ffffff";
    } else {
      ctx.strokeStyle = strokeColor;
    }

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    lastPointRef.current = coords;
  }

  function handlePointerUp(e) {
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      saveStateToHistory();
    }
    try {
      e.target.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignored if pointer capture was already released
    }
  }

  function handleClearCanvas() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveStateToHistory();
  }

  // Purely local browser file download - NO MongoDB, NO server upload
  function handleDownloadDrawing() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    const safeSlug = selectedCard?.slug || "drawing";
    link.download = `kutty-oviyam-${safeSlug}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  }

  const activeCategory = getDrawingCategory(selectedCategoryId);

  return (
    <main className={`${styles.page} ${selectedCard ? styles.studioMode : ""}`}>
      {/* Decorative background blur accents */}
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        {/* Child Header */}
        <Header
          userName={userName}
          showBack={true}
          backUrl="/"
          compact={!!selectedCard}
        />

        {/* ---------------- DRAWING WORKSPACE (When a card is opened) ---------------- */}
        {selectedCard ? (
          <div className={styles.workspaceSection}>
            {/* Top Workspace Action Bar */}
            <div className={styles.workspaceTopBar}>
              <button
                type="button"
                className={styles.backToCardsBtn}
                onClick={() => setSelectedCard(null)}
                id="back-to-activities-button"
              >
                <span>🔙</span> Back to Activities
              </button>

              <div className={styles.workspaceTitleArea}>
                <span className={styles.workspaceCategoryBadge}>
                  {selectedCard.category}
                </span>
                <h2 className={styles.workspaceTitle}>
                  {selectedCard.title} {selectedCard.icon}
                </h2>
              </div>

              <div className={styles.workspaceActions}>
                <button
                  type="button"
                  className={styles.undoTopBtn}
                  onClick={handleUndo}
                  disabled={!canUndo}
                  id="undo-canvas-top-button"
                  title="Undo previous stroke (Ctrl+Z)"
                >
                  <span>↩️</span> Undo
                </button>
                <button
                  type="button"
                  className={styles.redoTopBtn}
                  onClick={handleRedo}
                  disabled={!canRedo}
                  id="redo-canvas-top-button"
                  title="Redo stroke (Ctrl+Y)"
                >
                  <span>↪️</span> Redo
                </button>
                <button
                  type="button"
                  className={styles.clearTopBtn}
                  onClick={handleClearCanvas}
                  id="clear-canvas-top-button"
                  title="Clear drawing canvas"
                >
                  <span>🔄</span> Clear
                </button>
                <button
                  type="button"
                  className={styles.downloadBtn}
                  onClick={handleDownloadDrawing}
                  id="download-drawing-button"
                  title="Download your drawing locally to your device"
                >
                  <span>📥</span> Download Drawing
                </button>
              </div>
            </div>

            {/* Download Celebration Toast */}
            {downloadSuccess && (
              <div className={styles.toastSuccess} role="status">
                🎉 Wonderful drawing! Saved locally as{" "}
                <strong>{`kutty-oviyam-${selectedCard.slug}.png`}</strong>!
              </div>
            )}

            {/* Split Workspace Stage: LEFT = Step-by-step Reference Image, RIGHT = Drawing Canvas */}
            <div className={styles.workspaceStage}>
              {/* LEFT SIDE: Step-by-step Reference Image */}
              <div className={styles.referenceContainer}>
                <div className={styles.stageLabel}>
                  <span>👀</span> Step-by-Step Reference
                </div>
                <div className={styles.referenceImageWrapper}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedCard.stepImage}
                    alt={`${selectedCard.title} Step-by-Step Reference`}
                    className={styles.referenceImage}
                  />
                </div>
              </div>

              {/* RIGHT SIDE: Drawing Canvas */}
              <div className={styles.canvasContainer}>
                <div className={styles.stageLabel}>
                  <span>✏️</span> Drawing Canvas
                </div>
                <div className={styles.canvasWrapper}>
                  <canvas
                    ref={canvasRef}
                    className={styles.drawingCanvas}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    id="drawing-practice-canvas"
                    style={{ touchAction: "none" }}
                  />
                </div>
              </div>
            </div>

            {/* Drawing Tools Palette */}
            <div className={styles.toolbar}>
              {/* Crayon Color Selector */}
              <div className={styles.colorPalette} aria-label="Color Palette">
                {CRAYON_PALETTE.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`${styles.colorSwatch} ${
                      !isCustomColorSelected && activeColor === c.hex && !isEraser
                        ? styles.colorSwatchActive
                        : ""
                    }`}
                    style={{
                      background:
                        c.hex === "rainbow"
                          ? "linear-gradient(135deg, #ef4444, #eab308, #22c55e, #0ea5e9, #a855f7)"
                          : c.hex,
                      border: c.hex === "#ffffff" ? "2px solid #cbd5e1" : "none",
                    }}
                    onClick={() => {
                      setActiveColor(c.hex);
                      setIsCustomColorSelected(false);
                      setIsEraser(false);
                    }}
                    title={c.name}
                  />
                ))}

                {/* Divider between presets and custom color picker */}
                <div className={styles.paletteDivider} />

                {/* Custom Color Picker */}
                <div className={styles.colorPickerWrapper}>
                  <label
                    htmlFor="drawing-custom-color-picker"
                    className={`${styles.colorPickerBtn} ${
                      isCustomColorSelected && !isEraser
                        ? styles.colorPickerBtnActive
                        : ""
                    }`}
                    title={`Custom Color Picker: ${customColor} (Click to choose any color)`}
                  >
                    <span
                      className={styles.colorPickerPreview}
                      style={{ backgroundColor: customColor }}
                    />
                    <span className={styles.colorPickerIcon} aria-hidden="true">
                      🎨
                    </span>
                    <span className={styles.colorPickerLabel}>Pick Color</span>
                    <input
                      id="drawing-custom-color-picker"
                      type="color"
                      value={customColor}
                      onChange={handleCustomColorChange}
                      onInput={handleCustomColorChange}
                      onClick={handleSelectCustomColor}
                      className={styles.hiddenColorInput}
                      aria-label="Pick custom drawing color"
                    />
                  </label>
                </div>
              </div>

              {/* Brush Sizes */}
              <div className={styles.brushGroup} aria-label="Brush Sizes">
                {BRUSH_SIZES.map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    className={`${styles.brushBtn} ${
                      brushSize === b.size && !isEraser
                        ? styles.brushBtnActive
                        : ""
                    }`}
                    onClick={() => {
                      setBrushSize(b.size);
                      setIsEraser(false);
                    }}
                    title={`Brush: ${b.label}`}
                  >
                    <span
                      className={styles.brushDot}
                      style={{ width: b.dot, height: b.dot }}
                    />
                  </button>
                ))}
              </div>

              {/* Canvas Controls */}
              <div className={styles.toolControls}>
                <button
                  type="button"
                  className={`${styles.toolBtn} ${
                    isEraser ? styles.toolBtnActive : ""
                  }`}
                  onClick={() => setIsEraser(!isEraser)}
                  title="Eraser"
                  id="eraser-button"
                >
                  <span>🧹</span> Eraser
                </button>

                <button
                  type="button"
                  className={styles.toolBtn}
                  onClick={handleUndo}
                  disabled={!canUndo}
                  id="undo-canvas-button"
                  title="Undo previous stroke (Ctrl+Z)"
                >
                  <span>↩️</span> Undo
                </button>

                <button
                  type="button"
                  className={styles.toolBtn}
                  onClick={handleRedo}
                  disabled={!canRedo}
                  id="redo-canvas-button"
                  title="Redo stroke (Ctrl+Y or Ctrl+Shift+Z)"
                >
                  <span>↪️</span> Redo
                </button>

                <button
                  type="button"
                  className={`${styles.toolBtn} ${styles.clearBtn}`}
                  onClick={handleClearCanvas}
                  id="clear-canvas-button"
                  title="Clear drawing canvas"
                >
                  <span>🔄</span> Clear
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ---------------- HOME / CATEGORIES & ACTIVITIES VIEW ---------------- */
          <>
            {/* Studio Hero Banner */}
            <section className={styles.heroSection}>
              <span className={styles.heroTag}>🎨 Creative Art Studio</span>
              <h2 className={styles.heroTitle}>Drawing Practice</h2>
              <p className={styles.heroSubtitle}>
                Look at the reference picture on the left and draw your masterpiece on the right!
                Choose any category to begin.
              </p>
              <div className={styles.tallyBadge}>
                <span>✨</span> 5 Categories • 25 Drawing Activities
              </div>
            </section>

            {/* 5 Category Selector Tabs / Pills */}
            <nav className={styles.categoryNav} aria-label="Drawing Categories">
              <button
                type="button"
                className={`${styles.categoryTab} ${
                  selectedCategoryId === null ? styles.categoryTabActive : ""
                }`}
                onClick={() => setSelectedCategoryId(null)}
              >
                <span>⭐</span> All Categories
              </button>

              {DRAWING_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`${styles.categoryTab} ${
                    selectedCategoryId === cat.id ? styles.categoryTabActive : ""
                  }`}
                  style={{
                    "--tab-color": cat.color,
                  }}
                  onClick={() => setSelectedCategoryId(cat.id)}
                >
                  <span>{cat.icon}</span> {cat.title}
                </button>
              ))}
            </nav>

            {/* ---------------- VIEW 1: All 5 Category Overview Cards ---------------- */}
            {selectedCategoryId === null ? (
              <div className={styles.categoriesOverviewGrid}>
                {DRAWING_CATEGORIES.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className={styles.categoryOverviewCard}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedCategoryId(cat.id);
                      }
                    }}
                  >
                    <div className={styles.categoryCardHeader}>
                      <span className={styles.categoryNumber}>
                        Category {idx + 1}
                      </span>
                      <span
                        className={styles.categoryCardBadge}
                        style={{ background: cat.badgeBg, color: cat.color }}
                      >
                        {cat.icon} {cat.title}
                      </span>
                    </div>

                    {/* Preview thumbs collage from category's images */}
                    <div className={styles.categoryThumbnailRow}>
                      {cat.activities.slice(0, 3).map((act) => (
                        <div key={act.id} className={styles.miniThumbWrapper}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={act.originalImage || act.image}
                            alt={act.title}
                            className={styles.miniThumbImage}
                          />
                        </div>
                      ))}
                    </div>

                    <div className={styles.categoryCardBody}>
                      <h3 className={styles.categoryCardTitle}>{cat.title}</h3>
                      <p className={styles.categoryCardDesc}>
                        Practice drawing 5 fun {cat.title.toLowerCase()} step by step!
                      </p>
                    </div>

                    <button
                      type="button"
                      className={styles.exploreCategoryBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCategoryId(cat.id);
                      }}
                    >
                      <span>Explore 5 Activities</span>
                      <span>👉</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              /* ---------------- VIEW 2: Selected Category - Exactly 5 Activity Cards ---------------- */
              activeCategory && (
                <section className={styles.activeCategorySection}>
                  {/* Category Header Row */}
                  <div className={styles.categorySectionHeader}>
                    <div className={styles.categoryTitleGroup}>
                      <span
                        className={styles.categoryBadge}
                        style={{
                          background: activeCategory.badgeBg,
                          color: activeCategory.color,
                        }}
                      >
                        <span>{activeCategory.icon}</span> {activeCategory.title}
                      </span>
                      <span className={styles.categoryCountBadge}>
                        5 Drawing Activities
                      </span>
                    </div>

                    <button
                      type="button"
                      className={styles.backAllCategoriesBtn}
                      onClick={() => setSelectedCategoryId(null)}
                    >
                      <span>📂</span> View All Categories
                    </button>
                  </div>

                  {/* Exactly 5 Activity Cards Grid */}
                  <div className={styles.activityCardsGrid}>
                    {activeCategory.activities.map((card) => (
                      <div
                        key={card.id}
                        className={styles.activityCard}
                        onClick={() => setSelectedCard(card)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            setSelectedCard(card);
                          }
                        }}
                      >
                        {/* Card Header Badge */}
                        <div className={styles.cardHeader}>
                          <span className={styles.cardNumberBadge}>
                            #{card.cardNumber}
                          </span>
                          <span className={styles.cardIcon}>{card.icon}</span>
                        </div>

                        {/* Card Original JPG Image Preview */}
                        <div className={styles.cardImageStage}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={card.originalImage || card.image}
                            alt={card.title}
                            className={styles.cardImage}
                          />
                        </div>

                        {/* Card Details */}
                        <div className={styles.cardDetails}>
                          <h3 className={styles.cardTitle}>{card.title}</h3>
                          <p className={styles.cardDesc}>{card.description}</p>
                        </div>

                        {/* Practice Button */}
                        <button
                          type="button"
                          className={styles.practiceBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCard(card);
                          }}
                          id={`practice-button-${card.id}`}
                        >
                          <span>Practice</span>
                          <span>🎨</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )
            )}

            {/* Back to Home Navigation */}
            <div className={styles.backHomeRow}>
              <button
                type="button"
                className={styles.backHomeBtn}
                onClick={() => router.push("/")}
              >
                <span>🏠</span> Home Dashboard
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

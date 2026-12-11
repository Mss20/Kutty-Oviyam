"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import styles from "./coloring.module.css";

import { coloringCards } from "@/lib/coloring-data";

const COLOR_PALETTE = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899",
  "#a855f7", "#78716c", "#1e293b", "#ffffff"
];

const BRUSH_SIZES = [
  { label: "Fine", size: 6, dot: 6 },
  { label: "Medium", size: 14, dot: 12 },
  { label: "Thick", size: 24, dot: 18 },
  { label: "Jumbo", size: 38, dot: 24 },
];

export default function ColoringPage() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [activeColor, setActiveColor] = useState("#f97316");
  const [brushSize, setBrushSize] = useState(14);
  const [isEraser, setIsEraser] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const [isEyedropper, setIsEyedropper] = useState(false);
  const [hoveredColor, setHoveredColor] = useState(null);
  const [customColors, setCustomColors] = useState([]);
  const [pickedMessage, setPickedMessage] = useState("");

  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const offscreenCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const [completedCards, setCompletedCards] = useState(new Set());
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  useEffect(() => {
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

    fetch("/api/coloring/progress")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.completedIds)) {
          setCompletedCards(new Set(data.completedIds));
        }
      })
      .catch((err) => console.error("Could not load coloring progress:", err));
  }, [router]);

  // Setup canvas
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Initial blank canvas state
    ctx.clearRect(0, 0, rect.width, rect.height);
    const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = [initialData];
    historyIndexRef.current = 0;
    setCanUndo(false);
    setCanRedo(false);
  }, []);

  useEffect(() => {
    if (selectedActivity) {
      setupCanvas();
      setIsEyedropper(false);
      setHoveredColor(null);
      setPickedMessage("");
      if (selectedActivity.characterColors && selectedActivity.characterColors.length > 0) {
        setActiveColor(selectedActivity.characterColors[0]);
      }
    }
  }, [selectedActivity, setupCanvas]);

  // Load the original reference image into an offscreen canvas for pixel-accurate color picking
  useEffect(() => {
    if (!selectedActivity?.image) {
      offscreenCanvasRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = selectedActivity.image;
    img.onload = () => {
      const oc = document.createElement("canvas");
      oc.width = img.naturalWidth;
      oc.height = img.naturalHeight;
      const ctx = oc.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      offscreenCanvasRef.current = {
        canvas: oc,
        ctx,
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
    };
  }, [selectedActivity]);

  const saveStateToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      const currentState = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      if (newHistory.length >= 30) {
        newHistory.shift();
      }
      newHistory.push(currentState);
      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
      setCanUndo(newHistory.length > 1);
      setCanRedo(false);
    } catch (err) {
      console.error("Error saving history:", err);
    }
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const targetState = historyRef.current[historyIndexRef.current];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && targetState) {
      ctx.putImageData(targetState, 0, 0);
    }
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const targetState = historyRef.current[historyIndexRef.current];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && targetState) {
      ctx.putImageData(targetState, 0, 0);
    }
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  // Keyboard shortcut support: Ctrl+Z (Undo) and Ctrl+Y (Redo)
  useEffect(() => {
    function handleKeyDown(e) {
      if (!selectedActivity) return;
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "y" || (e.key === "z" && e.shiftKey) || (e.key === "Z" && e.shiftKey))
      ) {
        e.preventDefault();
        handleRedo();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedActivity, handleUndo, handleRedo]);

  const sampleColorAtPoint = useCallback((clientX, clientY) => {
    const stage = stageRef.current;
    if (!stage) return null;

    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const clickX = clientX - rect.left;
    const clickY = clientY - rect.top;

    // 1. Sample from original reference image
    const offscreen = offscreenCanvasRef.current;
    if (offscreen) {
      const stageW = rect.width;
      const stageH = rect.height;
      const imgW = offscreen.width;
      const imgH = offscreen.height;

      const scale = Math.min(stageW / imgW, stageH / imgH);
      const renderedW = imgW * scale;
      const renderedH = imgH * scale;
      const offsetX = (stageW - renderedW) / 2;
      const offsetY = (stageH - renderedH) / 2;

      const imgX = (clickX - offsetX) / scale;
      const imgY = (clickY - offsetY) / scale;

      if (imgX >= 0 && imgX < imgW && imgY >= 0 && imgY < imgH) {
        try {
          const pixel = offscreen.ctx.getImageData(
            Math.floor(imgX),
            Math.floor(imgY),
            1,
            1
          ).data;
          // Ignore fully transparent pixels
          if (pixel[3] > 10) {
            return (
              "#" +
              [pixel[0], pixel[1], pixel[2]]
                .map((b) => b.toString(16).padStart(2, "0"))
                .join("")
            );
          }
        } catch (e) {
          console.warn("Could not sample image pixel:", e);
        }
      }
    }

    // 2. Fallback: sample from user's paint canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const canvasRect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const canX = (clientX - canvasRect.left) * dpr;
      const canY = (clientY - canvasRect.top) * dpr;
      if (canX >= 0 && canX < canvas.width && canY >= 0 && canY < canvas.height) {
        try {
          const cCtx = canvas.getContext("2d", { willReadFrequently: true });
          const cPixel = cCtx.getImageData(Math.floor(canX), Math.floor(canY), 1, 1).data;
          if (cPixel[3] > 10) {
            return (
              "#" +
              [cPixel[0], cPixel[1], cPixel[2]]
                .map((b) => b.toString(16).padStart(2, "0"))
                .join("")
            );
          }
        } catch (_) {}
      }
    }

    return "#ffffff";
  }, []);

  const applyPickedColor = useCallback((hex) => {
    if (!hex) return;
    setActiveColor(hex);
    setIsEraser(false);
    setIsEyedropper(false);
    setHoveredColor(null);
    setCustomColors((prev) => {
      if (prev.includes(hex)) return prev;
      return [hex, ...prev.slice(0, 7)];
    });
    setPickedMessage(`Picked color ${hex.toUpperCase()}! 🎨`);
    setTimeout(() => setPickedMessage(""), 2500);
  }, []);

  const handleToggleEyedropper = useCallback(async () => {
    setIsEraser(false);

    // If native EyeDropper API is supported (e.g. Chrome, Edge), offer screen loupe
    if (typeof window !== "undefined" && "EyeDropper" in window) {
      try {
        const eyeDropper = new window.EyeDropper();
        const result = await eyeDropper.open();
        if (result?.sRGBHex) {
          applyPickedColor(result.sRGBHex);
          return;
        }
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
      }
    }

    // Otherwise toggle in-canvas interactive eyedropper
    setIsEyedropper((prev) => !prev);
    setHoveredColor(null);
  }, [applyPickedColor]);

  function getCanvasCoords(event) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function handlePointerDown(e) {
    if (isEyedropper) {
      e.preventDefault();
      const sampled = sampleColorAtPoint(e.clientX, e.clientY);
      if (sampled) {
        applyPickedColor(sampled);
      }
      return;
    }

    e.target.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    const coords = getCanvasCoords(e);
    lastPointRef.current = coords;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = activeColor;
    }
    ctx.fill();
  }

  function handlePointerMove(e) {
    if (isEyedropper) {
      const stage = stageRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        const sampled = sampleColorAtPoint(e.clientX, e.clientY);
        setHoveredColor({
          color: sampled || "#ffffff",
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
      return;
    }

    if (!isDrawingRef.current) return;
    const coords = getCanvasCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = activeColor;
    }

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    lastPointRef.current = coords;
  }

  function handlePointerUp(e) {
    if (isEyedropper) return;
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      saveStateToHistory();
    }
    e.target.releasePointerCapture?.(e.pointerId);
  }

  function handleClear() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveStateToHistory();
  }

  // Composite child's coloring with outline image for export
  async function getCompositedImageData() {
    const canvas = canvasRef.current;
    if (!canvas || !selectedActivity) return null;

    if (!selectedActivity.image) {
      return canvas.toDataURL("image/png");
    }

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exportCtx = exportCanvas.getContext("2d");

    // 1. Crisp white background
    exportCtx.fillStyle = "#ffffff";
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    // 2. Child's coloring paint layer
    exportCtx.drawImage(canvas, 0, 0);

    // 3. Multiply blend with outline character image
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = selectedActivity.image;
      });

      exportCtx.globalCompositeOperation = "multiply";
      const hRatio = exportCanvas.width / img.width;
      const vRatio = exportCanvas.height / img.height;
      const ratio = Math.min(hRatio, vRatio);
      const centerShiftX = (exportCanvas.width - img.width * ratio) / 2;
      const centerShiftY = (exportCanvas.height - img.height * ratio) / 2;
      exportCtx.drawImage(
        img,
        0,
        0,
        img.width,
        img.height,
        centerShiftX,
        centerShiftY,
        img.width * ratio,
        img.height * ratio
      );
    } catch (e) {
      console.warn("Could not composite outline image:", e);
    }

    return exportCanvas.toDataURL("image/png");
  }

  async function markColoringCompleted(cardId) {
    if (!cardId) return;
    try {
      const res = await fetch("/api/coloring/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityId: cardId }),
      });
      if (res.ok) {
        setCompletedCards((prev) => new Set([...prev, cardId]));
      }
    } catch (err) {
      console.error("Failed to mark coloring card completed:", err);
    }
  }

  async function handleDownload() {
    if (!selectedActivity) return;
    const imageData = await getCompositedImageData();
    if (!imageData) return;

    const link = document.createElement("a");
    link.href = imageData;
    link.download = `kutty-oviyam-${selectedActivity.id}-coloring.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (selectedActivity?.id) {
      await markColoringCompleted(selectedActivity.id);

      // Save to Gallery collection
      fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: selectedActivity.title || `Coloring #${selectedActivity.cardNumber || 1}`,
          imageData,
          activityId: selectedActivity.id,
          category: "coloring",
        }),
      }).catch((err) => console.warn("Failed to save coloring to gallery:", err));
    }
  }



  return (
    <main className={styles.page}>
      <div className={`${styles.decorCircle} ${styles.decorOne}`} />
      <div className={`${styles.decorCircle} ${styles.decorTwo}`} />

      <div className={styles.container}>
        <Header
          userName={userName}
          showBack={true}
          backUrl="/"
          compact={!!selectedActivity}
        />

        <div className={styles.hero}>
          <div className={styles.heroBadge}>
            <span>🎨</span> Creative Studio
          </div>
          <h1 className={styles.title}>Coloring Practice</h1>
          <p className={styles.subtitle}>
            Color lovely pictures with your favorite bright crayons and paints! ({completedCards.size} / 10 Completed)
          </p>
        </div>

        {/* Studio View or Cards Selection */}
        {selectedActivity ? (
          <div className={styles.workspaceView}>
            <div className={styles.studioTopBar}>
              <h2 className={styles.studioTitle}>
                <span>{selectedActivity.icon}</span> {selectedActivity.title}
              </h2>
              <button
                type="button"
                className={styles.exitBtn}
                onClick={() => setSelectedActivity(null)}
              >
                <span>🎨</span> Coloring Pages
              </button>
            </div>

            {/* Canvas Stage */}
            <div
              ref={stageRef}
              className={`${styles.canvasStage} ${
                isEyedropper ? styles.canvasStageEyedropper : ""
              }`}
              onPointerLeave={() => {
                if (isEyedropper) setHoveredColor(null);
              }}
            >
              {/* Eyedropper Banner */}
              {isEyedropper && (
                <div className={styles.eyedropperBanner}>
                  <span>💧</span> Click anywhere on the reference picture to pick that exact color!
                  <button
                    type="button"
                    className={styles.cancelEyedropperBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsEyedropper(false);
                      setHoveredColor(null);
                    }}
                  >
                    Cancel ✕
                  </button>
                </div>
              )}

              {/* Color Picked Toast */}
              {pickedMessage && (
                <div className={styles.pickedMessageToast}>
                  <span
                    className={styles.pickedSwatchDot}
                    style={{ background: activeColor }}
                  />
                  <span>{pickedMessage}</span>
                </div>
              )}

              {/* Floating Loupe / Color Preview Magnifier */}
              {isEyedropper && hoveredColor && (
                <div
                  className={styles.eyedropperLoupe}
                  style={{
                    left: `${hoveredColor.x}px`,
                    top: `${hoveredColor.y}px`,
                  }}
                >
                  <div
                    className={styles.loupeSwatch}
                    style={{ backgroundColor: hoveredColor.color }}
                  />
                  <span className={styles.loupeHex}>
                    {hoveredColor.color.toUpperCase()}
                  </span>
                </div>
              )}

              {selectedActivity.image ? (
                <div className={styles.svgOutlineLayer}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedActivity.image}
                    alt={selectedActivity.title}
                    className={styles.cardImage}
                  />
                </div>
              ) : null}
              <canvas
                ref={canvasRef}
                className={styles.paintCanvasLayer}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              />
            </div>

            {/* Controls Palette */}
            <div className={styles.studioControls}>
              <div className={styles.paletteGroups}>
                {/* 1. Original Image Reference Colors */}
                {selectedActivity.characterColors && (
                  <div className={styles.paletteSection}>
                    <div className={styles.paletteLabel}>
                      <span>✨</span> Original Image Colors:
                    </div>
                    <div className={styles.colorRow}>
                      {selectedActivity.characterColors.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          className={`${styles.colorSwatch} ${styles.characterSwatch} ${
                            activeColor.toLowerCase() === hex.toLowerCase() && !isEraser
                              ? styles.colorSwatchActive
                              : ""
                          }`}
                          style={{ background: hex }}
                          onClick={() => {
                            setActiveColor(hex);
                            setIsEraser(false);
                            setIsEyedropper(false);
                          }}
                          title={`Original character color: ${hex}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Sampled / Picked Colors from Eyedropper */}
                {customColors.length > 0 && (
                  <div className={styles.paletteSection}>
                    <div className={styles.paletteLabel}>
                      <span>💧</span> Picked Colors:
                    </div>
                    <div className={styles.colorRow}>
                      {customColors.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          className={`${styles.colorSwatch} ${
                            activeColor.toLowerCase() === hex.toLowerCase() && !isEraser
                              ? styles.colorSwatchActive
                              : ""
                          }`}
                          style={{ background: hex }}
                          onClick={() => {
                            setActiveColor(hex);
                            setIsEraser(false);
                            setIsEyedropper(false);
                          }}
                          title={`Picked color: ${hex}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. General Crayon Palette & Custom Wheel */}
                <div className={styles.paletteSection}>
                  <div className={styles.paletteLabel}>
                    <span>🎨</span> Crayon Palette:
                  </div>
                  <div className={styles.colorRow}>
                    {COLOR_PALETTE.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        className={`${styles.colorSwatch} ${
                          activeColor === hex && !isEraser
                            ? styles.colorSwatchActive
                            : ""
                        }`}
                        style={{ background: hex }}
                        onClick={() => {
                          setActiveColor(hex);
                          setIsEraser(false);
                          setIsEyedropper(false);
                        }}
                        title={`Color: ${hex}`}
                      />
                    ))}

                    {/* Custom Color Wheel Spectrum Picker */}
                    <label
                      className={styles.colorWheelBtn}
                      title="Choose custom color from wheel"
                    >
                      <input
                        type="color"
                        value={activeColor}
                        onChange={(e) => {
                          applyPickedColor(e.target.value);
                        }}
                        className={styles.hiddenColorInput}
                      />
                      <span>🌈</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Adjustable Brush Size Bar */}
              <div className={styles.brushControlGroup} aria-label="Adjust Brush Size">
                <div className={styles.brushLabelGroup}>
                  <span className={styles.brushIcon}>🖌️</span>
                  <span className={styles.brushTitle}>Brush Size:</span>
                  <span className={styles.brushSizeValue}>{brushSize}px</span>
                </div>

                <div className={styles.brushPresetRow}>
                  {BRUSH_SIZES.map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      className={`${styles.brushPresetBtn} ${
                        brushSize === b.size ? styles.brushPresetBtnActive : ""
                      }`}
                      onClick={() => setBrushSize(b.size)}
                      title={`${b.label} size (${b.size}px)`}
                    >
                      <span
                        className={styles.brushDot}
                        style={{
                          width: `${b.dot}px`,
                          height: `${b.dot}px`,
                          backgroundColor: isEraser ? "#db2777" : activeColor,
                        }}
                      />
                      <span className={styles.brushPresetName}>{b.label}</span>
                    </button>
                  ))}
                </div>

                <div className={styles.brushSliderWrapper}>
                  <span className={styles.sliderMinText}>4px</span>
                  <input
                    type="range"
                    min="4"
                    max="50"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className={styles.brushSlider}
                    title={`Adjust size: ${brushSize}px`}
                    aria-label="Brush size slider"
                  />
                  <span className={styles.sliderMaxText}>50px</span>
                </div>
              </div>

              {/* Studio Actions */}
              <div className={styles.studioActions}>
                <button
                  type="button"
                  className={`${styles.toolBtn} ${
                    isEyedropper ? styles.toolBtnActive : ""
                  }`}
                  onClick={handleToggleEyedropper}
                  title="Color Picker: Pick exact color from the original image"
                  id="eyedropper-tool-btn"
                >
                  <span>💧</span> Color Picker
                </button>

                <button
                  type="button"
                  className={`${styles.toolBtn} ${canUndo ? "" : styles.disabledBtn}`}
                  onClick={handleUndo}
                  disabled={!canUndo}
                  title="Undo last stroke (Ctrl+Z)"
                >
                  <span>↩️</span> Undo
                </button>

                <button
                  type="button"
                  className={`${styles.toolBtn} ${canRedo ? "" : styles.disabledBtn}`}
                  onClick={handleRedo}
                  disabled={!canRedo}
                  title="Redo stroke (Ctrl+Y)"
                >
                  <span>↪️</span> Redo
                </button>

                <button
                  type="button"
                  className={`${styles.toolBtn} ${isEraser ? styles.toolBtnActive : ""}`}
                  onClick={() => {
                    setIsEraser(!isEraser);
                    setIsEyedropper(false);
                  }}
                >
                  <span>🧹</span> Eraser
                </button>

                <button
                  type="button"
                  className={styles.toolBtn}
                  onClick={handleClear}
                >
                  <span>🔄</span> Clear
                </button>

                <button
                  type="button"
                  className={styles.toolBtn}
                  onClick={handleDownload}
                  title="Download drawings"
                >
                  <span>📥</span> Download drawings
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.cardsGrid}>
            {coloringCards.map((page) => {
              const isDone = completedCards.has(page.id);
              return (
                <div key={page.id} className={styles.coloringCard}>
                  <div className={styles.cardTopHeader}>
                    <span className={styles.cardNumberBadge}>Card #{page.cardNumber}</span>
                    {isDone && (
                      <span className={styles.cardCompletedBadge}>
                        ✓ Done
                      </span>
                    )}
                    <span className={styles.cardIcon}>{page.icon}</span>
                  </div>

                <div className={styles.imageBox}>
                  {page.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.image}
                      alt={page.title}
                      className={styles.cardImage}
                    />
                  ) : (
                    <div className={styles.cardEaselHolder}>
                      <span className={styles.easelIcon}>🖍️</span>
                      <span className={styles.easelText}>Ready to Color!</span>
                    </div>
                  )}
                </div>

                <div className={styles.cardInfo}>
                  <div>
                    <h3 className={styles.cardTitle}>{page.title}</h3>
                    <p className={styles.cardDesc}>{page.description}</p>
                  </div>

                  <button
                    type="button"
                    className={styles.startBtn}
                    onClick={() => setSelectedActivity(page)}
                  >
                    <span>Color</span>
                    <span>🖍️</span>
                  </button>
                  </div>
                </div>
              );
            })}


          </div>
        )}

        <div className={styles.backHomeRow}>
          <button
            type="button"
            className={styles.backHomeBtn}
            onClick={() => router.push("/")}
          >
            <span>🏠</span> Home Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}

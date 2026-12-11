"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ProgressBar from "@/components/ProgressBar/ProgressBar";
import {
  getNextActivity,
  getNextModule,
  tracingModules,
  calculateTracingStarsAndCompletion,
} from "@/lib/tracing-data";
import styles from "./TracingWorkspace.module.css";

const CRAYON_COLORS = [
  { name: "Orange", hex: "#f97316" },
  { name: "Sky Blue", hex: "#0ea5e9" },
  { name: "Leaf Green", hex: "#22c55e" },
  { name: "Ruby Red", hex: "#ef4444" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Sunshine", hex: "#eab308" },
  { name: "Rainbow", hex: "rainbow" },
];

const BRUSH_SIZES = [
  { label: "S", size: 8, dot: 8 },
  { label: "M", size: 14, dot: 14 },
  { label: "L", size: 22, dot: 20 },
];

// Split compound SVG path string into individual subpaths on M/m commands
function splitSvgSubpaths(pathStr) {
  if (!pathStr) return [];
  const rawChunks = pathStr.trim().split(/(?=[Mm])/);
  return rawChunks.map((c) => c.trim()).filter((c) => c.length > 0);
}

// Play celebratory victory fanfare using Web Audio API
function playVictorySound() {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
      gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.4);
    });
  } catch (err) {
    console.warn("Audio playback not supported:", err);
  }
}

export default function TracingWorkspace({ activity }) {
  const router = useRouter();

  const canvasRef = useRef(null);
  const pathRef = useRef(null);
  const confettiCanvasRef = useRef(null);

  // Drawing state
  const isDrawingRef = useRef(false);
  const activePointerIdRef = useRef(null);
  const lastPointRef = useRef({ x: 0, y: 0 });
  const [brushColor, setBrushColor] = useState("#f97316");
  const [brushSize, setBrushSize] = useState(14);
  const [isEraser, setIsEraser] = useState(false);
  const rainbowHueRef = useRef(0);

  // Geometric Checkpoints and Live Accuracy Evaluation
  const targetCheckpointsRef = useRef([]);
  const coveredCheckpointsRef = useRef(new Set());
  const validStrokeSamplesRef = useRef(0);
  const strayStrokeSamplesRef = useRef(0);
  const totalStrokeSamplesRef = useRef(0);
  const progressRef = useRef(0);
  const isCompletedRef = useRef(false);
  const isFullyTracedRef = useRef(false);

  // Component UI State
  const [progress, setProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isModuleCompleted, setIsModuleCompleted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintMarkerPos, setHintMarkerPos] = useState(null);

  // Module info & Navigation
  const moduleData = tracingModules[activity.module];
  const nextActivity = getNextActivity(activity.id);
  const nextModuleId = getNextModule(activity.module);

  // Visual dashed guide stroke geometry (matches CSS .guidePath stroke-width: 6)
  const GUIDE_STROKE_WIDTH = 6;


  // Persist progress to MongoDB server
  const persistProgress = useCallback(
    async (score, completedStatus) => {
      try {
        const clampedScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
        const canvas = canvasRef.current;
        const imageData = canvas ? canvas.toDataURL("image/png") : null;
        const { stars: calculatedStars, completed: isActuallyCompleted } =
          calculateTracingStarsAndCompletion(clampedScore);

        await fetch("/api/tracing/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            activityId: activity.id,
            module: activity.module,
            completed: Boolean(completedStatus && isActuallyCompleted),
            progress: clampedScore,
            accuracy: clampedScore,
            stars: calculatedStars,
            title: activity.title,
            imageData,
          }),
        });
      } catch (err) {
        console.warn("Failed to persist tracing progress:", err);
      }
    },
    [activity]
  );

  // Setup fixed high-resolution canvas bitmap (800x800 with 2x scale)
  // This guarantees window resize / mobile rotation does NOT erase drawing or offset coordinates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 800;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(2, 0, 0, 2, 0, 0); // 1 SVG unit = 1 ctx unit
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
  }, [activity]);

  // Parse and sample target checkpoints across all subpaths of activity's SVG guide
  useEffect(() => {
    if (typeof document === "undefined") return;

    try {
      const chunks = splitSvgSubpaths(activity.tracingPath);
      const sampled = [];

      // Create a temporary SVG element in document.body to ensure getPointAtLength and getTotalLength work reliably in all browser engines
      const tempSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      tempSvg.setAttribute("viewBox", "0 0 400 400");
      tempSvg.setAttribute("width", "400");
      tempSvg.setAttribute("height", "400");
      tempSvg.style.position = "fixed";
      tempSvg.style.left = "-9999px";
      tempSvg.style.top = "-9999px";
      tempSvg.style.visibility = "hidden";
      tempSvg.style.pointerEvents = "none";
      document.body.appendChild(tempSvg);

      chunks.forEach((chunk, subIdx) => {
        const testPath = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path"
        );
        testPath.setAttribute("d", chunk);
        tempSvg.appendChild(testPath);
        const len = testPath.getTotalLength ? testPath.getTotalLength() : 0;
        if (len > 0) {
          // Densely sample checkpoints every ~2.0 SVG units along the subpath
          const count = Math.max(10, Math.round(len / 2.0));
          for (let i = 0; i <= count; i++) {
            const pt = testPath.getPointAtLength((i / count) * len);
            // For Half Tracing activities, evaluate only the intended half of the supplied guide (x >= 195)
            if (activity.module === "half" && pt.x < 195) {
              continue;
            }
            sampled.push({
              x: pt.x,
              y: pt.y,
              subIdx,
              id: sampled.length,
            });
          }
        }
      });

      document.body.removeChild(tempSvg);

      targetCheckpointsRef.current = sampled;
      coveredCheckpointsRef.current = new Set();
      validStrokeSamplesRef.current = 0;
      strayStrokeSamplesRef.current = 0;
      totalStrokeSamplesRef.current = 0;
      progressRef.current = 0;
      isCompletedRef.current = false;
      isFullyTracedRef.current = false;
      setProgress(0);
      setIsCompleted(false);
      setIsModuleCompleted(false);
    } catch (err) {
      console.warn("SVG path sampling error:", err);
    }
  }, [activity]);

  // Convert pointer client coordinates into 0..400 SVG viewBox coordinate system
  function getCoordinates(event) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    const scaleX = 400 / rect.width;
    const scaleY = 400 / rect.height;
    return {
      x: Math.max(0, Math.min(400, (event.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(400, (event.clientY - rect.top) * scaleY)),
    };
  }

  // Draw start dot on canvas
  function drawDot(x, y) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle =
        brushColor === "rainbow"
          ? `hsl(${rainbowHueRef.current}, 100%, 50%)`
          : brushColor;
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw stroke segment on canvas
  function drawLine(x0, y0, x1, y1) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
    } else {
      ctx.globalCompositeOperation = "source-over";
      if (brushColor === "rainbow") {
        rainbowHueRef.current = (rainbowHueRef.current + 4) % 360;
        ctx.strokeStyle = `hsl(${rainbowHueRef.current}, 100%, 50%)`;
      } else {
        ctx.strokeStyle = brushColor;
      }
    }
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();
  }

  // Real geometric comparison between drawn strokes and SVG guide path
  // Counts only strokes that physically touch the dashed SVG guide
  const evaluateSegment = useCallback(
    (x0, y0, x1, y1) => {
      if (isEraser) return; // Erasing does not count as tracing strokes
      const checkpoints = targetCheckpointsRef.current;
      if (!checkpoints || checkpoints.length === 0) return;

      // Visual guide stroke geometry:
      // In CSS, .guidePath has stroke-width: 6, so guide half-width is 3.0 SVG units.
      // Child crayon has width = brushSize (8, 14, 22), so brush radius is brushSize / 2.
      // Densely sampled every 2.0 SVG units, so discretization margin is 1.0 SVG unit.
      const guideRadius = GUIDE_STROKE_WIDTH / 2; // 3.0 SVG units
      const brushRadius = (brushSize || 14) / 2;
      const samplingMargin = 1.0;
      const touchTolerance = guideRadius + brushRadius + samplingMargin;
      const offPathThreshold = touchTolerance + 5.0;

      const touchToleranceSq = touchTolerance * touchTolerance;
      const offPathThresholdSq = offPathThreshold * offPathThreshold;

      // Sample every 2.0 SVG units along the drawn stroke to ensure continuous detection
      const segDist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(segDist / 2));

      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t;

        // For Half Tracing activities, evaluate only the intended half (x >= 195)
        const isOutsidePermittedRegion = activity.module === "half" && px < 195;

        let minDistanceSq = Infinity;
        let hitGuide = false;

        if (!isOutsidePermittedRegion) {
          const cpLen = checkpoints.length;
          for (let i = 0; i < cpLen; i++) {
            const cp = checkpoints[i];
            const dx = cp.x - px;
            const dy = cp.y - py;
            const d2 = dx * dx + dy * dy;
            if (d2 < minDistanceSq) {
              minDistanceSq = d2;
            }
            if (d2 <= touchToleranceSq) {
              coveredCheckpointsRef.current.add(cp.id);
              hitGuide = true;
            }
          }
        }

        // Track valid on-guide drawing separately from off-path drawing
        if (hitGuide || minDistanceSq <= touchToleranceSq) {
          validStrokeSamplesRef.current += 1;
        } else if (isOutsidePermittedRegion || minDistanceSq > offPathThresholdSq) {
          strayStrokeSamplesRef.current += 1;
        }
      }

      // Calculate progress from unique guide-path coverage (repeated strokes don't inflate score)
      const totalCP = checkpoints.length;
      const coveredCount = coveredCheckpointsRef.current.size;
      const rawCoverage = totalCP > 0 ? (coveredCount / totalCP) * 100 : 0;

      // Verify that all subpaths of the activity guide have been touched
      const subpathCount = new Set(checkpoints.map((cp) => cp.subIdx)).size;
      const coveredSubpaths = new Set();
      for (const cpId of coveredCheckpointsRef.current) {
        const cp = checkpoints[cpId];
        if (cp) coveredSubpaths.add(cp.subIdx);
      }
      const allSubpathsTraced = coveredSubpaths.size >= subpathCount;

      // Calculate stray stroke ratio
      const validSamples = validStrokeSamplesRef.current;
      const straySamples = strayStrokeSamplesRef.current;
      const totalSamples = validSamples + straySamples;
      const strayRatio = totalSamples > 0 ? straySamples / totalSamples : 0;

      // Documented Accuracy Formula:
      // 1. Raw coverage: percentage of unique guide checkpoints covered (0% to 100%).
      // 2. Off-path deviation penalty:
      //    Small hand tremors/jitters (<= 12% stray strokes) are forgiven for young children.
      //    Off-path drawing beyond 12% is penalized proportionally.
      // 3. Drawing far away from the guide produces rawCoverage = 0, clamping live progress to 0%.
      // 4. Drawing beside the guide without touching it does not satisfy touchTolerance, so rawCoverage stays at 0%.
      // 5. Repeated strokes over the same guide section do not add new checkpoints, so rawCoverage does not increase.
      const strayExcess = Math.max(0, strayRatio - 0.12);
      const deviationPenalty = Math.min(50, Math.round(strayExcess * 60));

      // Required coverage for full completion: >= 98% of checkpoints covered, all subpaths traced, no excess deviation
      const isFullCoverageReached = totalCP > 0 && coveredCount >= Math.ceil(totalCP * 0.98);
      const isFullyTraced =
        isFullCoverageReached &&
        allSubpathsTraced &&
        deviationPenalty === 0;

      isFullyTracedRef.current = isFullyTraced;

      let liveAccuracy;
      if (rawCoverage === 0 || coveredCount === 0) {
        // Drawing entirely outside the guide or drawing beside the guide MUST produce 0%
        liveAccuracy = 0;
      } else if (isFullyTraced) {
        liveAccuracy = 100;
      } else {
        const netScore = rawCoverage - deviationPenalty;
        // Strictly capped between 0% and 99% (never 100%) until the entire guide is verified!
        liveAccuracy = Math.max(0, Math.min(99, Math.floor(netScore)));
      }

      progressRef.current = liveAccuracy;
      setProgress(liveAccuracy);
      // NOTE: Live accuracy updates MUST NEVER trigger completion by themselves.
      // The child stays on the workspace and continues drawing without interruption.
    },
    [isEraser, brushSize, GUIDE_STROKE_WIDTH, activity]
  );

  // Central geometric verification validator:
  // Requires all intended SVG guide sections to be covered with acceptable deviation
  const verifyTracingCompletion = useCallback(() => {
    const checkpoints = targetCheckpointsRef.current;
    if (!checkpoints || checkpoints.length === 0) {
      return { isComplete: false, accuracy: 0 };
    }

    const totalCP = checkpoints.length;
    const coveredCount = coveredCheckpointsRef.current.size;

    // 1. All checkpoints along the intended SVG guide must be covered (>= 98% coverage)
    if (coveredCount < Math.ceil(totalCP * 0.98)) {
      const partialAcc = Math.min(99, Math.floor((coveredCount / totalCP) * 100));
      return { isComplete: false, accuracy: partialAcc };
    }

    // 2. All intended subpaths of the guide must have been traced
    const subpathCount = new Set(checkpoints.map((cp) => cp.subIdx)).size;
    const coveredSubpaths = new Set();
    for (const cpId of coveredCheckpointsRef.current) {
      const cp = checkpoints[cpId];
      if (cp) coveredSubpaths.add(cp.subIdx);
    }
    if (coveredSubpaths.size < subpathCount) {
      return { isComplete: false, accuracy: 99 };
    }

    // 3. Acceptable off-path deviation
    const validSamples = validStrokeSamplesRef.current;
    const straySamples = strayStrokeSamplesRef.current;
    const totalSamples = validSamples + straySamples;
    const strayRatio = totalSamples > 0 ? straySamples / totalSamples : 0;
    const strayExcess = Math.max(0, strayRatio - 0.12);
    const deviationPenalty = Math.min(50, Math.round(strayExcess * 60));
    if (deviationPenalty > 0) {
      return { isComplete: false, accuracy: Math.max(0, 100 - deviationPenalty) };
    }

    // 4. Fully verified complete at 100% accuracy
    return { isComplete: true, accuracy: 100 };
  }, []);

  // Central completion handler:
  // Strictly requires verified completion before setting completed = true and opening Star screen
  const handleVerifiedCompletion = useCallback(() => {
    const verified = verifyTracingCompletion();
    if (!verified.isComplete || verified.accuracy < 100) {
      // Incomplete attempt! Must stay on workspace.
      return;
    }
    if (isCompletedRef.current) {
      return; // Already completed, avoid duplicate execution
    }

    isCompletedRef.current = true;
    setIsCompleted(true);
    setProgress(100);
    playVictorySound();
    persistProgress(100, true);
  }, [verifyTracingCompletion, persistProgress]);

  // Pointer Events for Mouse, Touch, Stylus with Pointer Capture
  function handlePointerDown(event) {
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch (_) {}
    isDrawingRef.current = true;
    activePointerIdRef.current = event.pointerId;
    const coords = getCoordinates(event);
    lastPointRef.current = coords;

    drawDot(coords.x, coords.y);
    evaluateSegment(coords.x, coords.y, coords.x, coords.y);
  }

  function handlePointerMove(event) {
    if (!isDrawingRef.current) return;
    if (
      activePointerIdRef.current !== null &&
      event.pointerId !== activePointerIdRef.current
    ) {
      return;
    }
    const coords = getCoordinates(event);
    const last = lastPointRef.current;

    drawLine(last.x, last.y, coords.x, coords.y);
    evaluateSegment(last.x, last.y, coords.x, coords.y);

    lastPointRef.current = coords;
  }

  function handlePointerUp(event) {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    activePointerIdRef.current = null;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch (_) {}

    // Verify completion status with central validator:
    // Finishing a single stroke or pointer up during partial tracing MUST NOT complete the activity.
    const verified = verifyTracingCompletion();
    if (verified.isComplete && verified.accuracy >= 100) {
      handleVerifiedCompletion();
    } else {
      // Incomplete: stay on workspace. Save intermediate progress securely if >= 40%.
      if (verified.accuracy >= 40 && !isCompletedRef.current) {
        persistProgress(verified.accuracy, false);
      }
    }
  }

  function handlePointerLeave(event) {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    activePointerIdRef.current = null;
    // Leaving the canvas during an incomplete attempt MUST NOT complete the activity
    const verified = verifyTracingCompletion();
    if (verified.isComplete && verified.accuracy >= 100) {
      handleVerifiedCompletion();
    }
  }

  // Clear control: erase canvas and reset live score to 0%
  function handleClear() {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 400, 400);
      }
    }
    coveredCheckpointsRef.current.clear();
    validStrokeSamplesRef.current = 0;
    strayStrokeSamplesRef.current = 0;
    totalStrokeSamplesRef.current = 0;
    progressRef.current = 0;
    isCompletedRef.current = false;
    isFullyTracedRef.current = false;
    setProgress(0);
    setIsCompleted(false);
    setIsModuleCompleted(false);
  }

  // Hint control: emphasizes SVG guide with glowing pulse and moving marker
  // Crucial: Hint NEVER changes the child's earned score or draws on their behalf
  function handleHint() {
    if (!pathRef.current) return;
    const pathEl = pathRef.current;
    const len = pathEl.getTotalLength ? pathEl.getTotalLength() : 800;

    setShowHint(true);
    const startTime = performance.now();
    const duration = 2400; // 2.4 seconds

    function animate(time) {
      const elapsed = time - startTime;
      const t = Math.min(1, elapsed / duration);
      try {
        const pt = pathEl.getPointAtLength(t * len);
        setHintMarkerPos({ x: pt.x, y: pt.y });
      } catch (_) {}

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        setTimeout(() => {
          setShowHint(false);
          setHintMarkerPos(null);
        }, 300);
      }
    }
    requestAnimationFrame(animate);
  }

  // Confetti particles for completion celebration
  useEffect(() => {
    if (!isCompleted || !confettiCanvasRef.current) return;
    const canvas = confettiCanvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const confettiCount = 50;
    const colors = [
      "#f97316",
      "#0ea5e9",
      "#22c55e",
      "#ef4444",
      "#a855f7",
      "#eab308",
    ];
    const particles = Array.from({ length: confettiCount }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.3,
      r: Math.random() * 6 + 4,
      d: Math.random() * confettiCount,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.floor(Math.random() * 10) - 10,
      tiltAngleIncremental: Math.random() * 0.07 + 0.05,
      tiltAngle: 0,
    }));

    let animId;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
        p.tilt = Math.sin(p.tiltAngle - p.d / 3) * 15;

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
        ctx.stroke();
      });
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => cancelAnimationFrame(animId);
  }, [isCompleted]);

  // Strict Tracing Star & Full Completion Rule:
  // Below 100% (including 40%, 75%, 90%): 0 stars, not completed. Stars page remains hidden.
  // 100% full tracing: exactly 3 stars, completed.
  const { stars: currentStars, completed: isCurrentCompleted } =
    calculateTracingStarsAndCompletion(progress);

  return (
    <div className={styles.workspaceContainer}>
      {/* Top Bar with Back button and Activity Title */}
      <div className={styles.topBar}>
        <Link
          href={`/tracing-line/${activity.module}`}
          className={styles.backBtn}
        >
          <span>🔙</span> Back
        </Link>

        <div className={styles.titleArea}>
          <span className={styles.activityIcon}>{activity.icon || "✏️"}</span>
          <h2 className={styles.activityTitle}>{activity.title}</h2>
          <span className={styles.moduleBadge}>
            {moduleData?.title || activity.module}
          </span>
        </div>

        <button
          type="button"
          className={`${styles.controlBtn} ${showHint ? styles.controlBtnActive : ""}`}
          onClick={handleHint}
          id="hint-button"
        >
          <span>💡</span> Hint
        </button>
      </div>

      {/* Live Tracing Progress Bar */}
      <div className={styles.progressCard}>
        <div className={styles.progressHeader}>
          <span className={styles.statusText}>
            {progress >= 100
              ? "🎉 Great Job! Traced successfully!"
              : progress >= 90
                ? "Almost there! Complete the full guide to finish!"
                : progress >= 75
                  ? "Great work! Keep tracing to reach 100%!"
                  : progress >= 40
                    ? "Nice start! Keep following the lines!"
                    : progress > 0
                      ? "Keep going! Follow the dashed guide!"
                      : "✏️ Trace along the dashed guide!"}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span className={styles.percentage}>
              {progress}% {isCurrentCompleted ? "• Completed" : ""}
            </span>
          </div>
        </div>
        <ProgressBar
          percentage={progress}
          showLabel={false}
          color={isCurrentCompleted ? "green" : "orange"}
        />
      </div>

      {/* Layered Tracing Area */}
      <div className={styles.canvasWrapper} id="tracing-canvas-area">
        {/* Layer 1: Reference Illustration */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activity.image}
          alt={activity.title}
          className={styles.layerReference}
        />

        {/* Layer 2: Tracing Guide SVG (dashed path) */}
        <svg
          viewBox="0 0 400 400"
          className={styles.layerGuide}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            ref={pathRef}
            d={activity.tracingPath}
            className={`${styles.guidePath} ${showHint ? styles.guidePathHint : ""}`}
          />
          {showHint && hintMarkerPos && (
            <g transform={`translate(${hintMarkerPos.x}, ${hintMarkerPos.y})`}>
              <circle
                r="14"
                fill="#fbbf24"
                opacity="0.6"
                className={styles.hintMarker}
              />
              <circle r="8" fill="#f59e0b" />
              <text y="5" textAnchor="middle" fontSize="12">
                ⭐
              </text>
            </g>
          )}
        </svg>

        {/* Layer 3: Transparent Drawing Canvas (Mouse, Touch, Stylus via Pointer Events) */}
        <canvas
          ref={canvasRef}
          className={styles.layerCanvas}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
        />
      </div>

      {/* Bottom Tool Palette */}
      <div className={styles.toolbar}>
        {/* Crayon Color Options */}
        <div className={styles.paletteGroup}>
          {CRAYON_COLORS.map((col) => (
            <button
              key={col.name}
              type="button"
              className={`${styles.colorBtn} ${
                brushColor === col.hex && !isEraser
                  ? styles.colorBtnActive
                  : ""
              }`}
              style={{
                background:
                  col.hex === "rainbow"
                    ? "linear-gradient(135deg, #ef4444, #eab308, #22c55e, #0ea5e9, #a855f7)"
                    : col.hex,
              }}
              title={col.name}
              onClick={() => {
                setBrushColor(col.hex);
                setIsEraser(false);
              }}
            />
          ))}
        </div>

        {/* Brush Sizes */}
        <div className={styles.brushSizes}>
          {BRUSH_SIZES.map((b) => (
            <button
              key={b.label}
              type="button"
              className={`${styles.sizeBtn} ${
                brushSize === b.size ? styles.sizeBtnActive : ""
              }`}
              onClick={() => setBrushSize(b.size)}
              title={`Brush Size ${b.label}`}
            >
              <span
                className={styles.sizeDot}
                style={{ width: b.dot, height: b.dot }}
              />
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className={styles.actionControls}>
          <button
            type="button"
            className={`${styles.controlBtn} ${
              isEraser ? styles.controlBtnActive : ""
            }`}
            onClick={() => setIsEraser(!isEraser)}
          >
            <span>🧹</span> Eraser
          </button>

          <button
            type="button"
            className={`${styles.controlBtn} ${styles.clearBtn}`}
            onClick={handleClear}
          >
            <span>🔄</span> Clear
          </button>
        </div>
      </div>

      {/* Completion Celebration Modal - Strictly ONLY when tracing is fully completed at 100% */}
      {isCompleted && progress >= 100 && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalCard}>
            <canvas ref={confettiCanvasRef} className={styles.confettiCanvas} />

            <div className={styles.celebrationIcon}>🎉</div>
            <h2 className={styles.modalTitle}>🎉 Great Job!</h2>
            <p className={styles.modalSubtitle}>
              You completed {activity.title}!
            </p>
            <div className={styles.starsRow}>⭐⭐⭐</div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.primaryModalBtn}
                onClick={() => {
                  if (nextActivity) {
                    router.push(`/tracing-line/activity/${nextActivity.id}`);
                  } else if (nextModuleId) {
                    router.push(`/tracing-line/${nextModuleId}`);
                  } else {
                    router.push("/rewards");
                  }
                }}
              >
                Next Activity 🚀
              </button>

              <button
                type="button"
                className={styles.secondaryModalBtn}
                onClick={handleClear}
              >
                Try Again 🔄
              </button>

              <button
                type="button"
                className={styles.secondaryModalBtn}
                onClick={() => router.push(`/tracing-line/${activity.module}`)}
              >
                Back to Activities 📚
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

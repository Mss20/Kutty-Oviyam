// Central Tracing Activities Data - Exactly 15 Activities
// 3 Modules x 5 Activities = 15 Activities

export const tracingModules = {
  shape: {
    id: "shape",
    title: "Shape Tracing",
    subtitle: "Trace simple shapes",
    description: "Learn basic shapes by following the friendly outlines!",
    level: "Level 1",
    badge: "🟡 Beginner",
    color: "#ff9800",
    lightColor: "#fff3e0",
    activities: [
      {
        id: "shape-circle",
        module: "shape",
        title: "Circle",
        icon: "⚪",
        description: "A smooth round shape like the sun or a ball!",
        image: "/images/tracing/shape/circle.svg",
        tracingPath: "M 200 60 C 277 60 340 123 340 200 C 340 277 277 340 200 340 C 123 340 60 277 60 200 C 60 123 123 60 200 60 Z",
        order: 1,
        difficulty: 1,
      },
      {
        id: "shape-square",
        module: "shape",
        title: "Square",
        icon: "⏹️",
        description: "Four equal sides and four neat corners!",
        image: "/images/tracing/shape/square.svg",
        tracingPath: "M 90 90 L 310 90 L 310 310 L 90 310 Z",
        order: 2,
        difficulty: 1,
      },
      {
        id: "shape-triangle",
        module: "shape",
        title: "Triangle",
        icon: "🔺",
        description: "Three straight sides with three pointy corners!",
        image: "/images/tracing/shape/triangle.svg",
        tracingPath: "M 200 70 L 330 320 L 70 320 Z",
        order: 3,
        difficulty: 1,
      },
      {
        id: "shape-rectangle",
        module: "shape",
        title: "Rectangle",
        icon: "▭",
        description: "Two long sides and two shorter sides!",
        image: "/images/tracing/shape/rectangle.svg",
        tracingPath: "M 60 120 L 340 120 L 340 280 L 60 280 Z",
        order: 4,
        difficulty: 1,
      },
      {
        id: "shape-star",
        module: "shape",
        title: "Star",
        icon: "⭐",
        description: "A bright five-pointed star shining in the sky!",
        image: "/images/tracing/shape/star.svg",
        tracingPath: "M 200 50 L 238 155 L 345 158 L 260 225 L 292 330 L 200 270 L 108 330 L 140 225 L 55 158 L 162 155 Z",
        order: 5,
        difficulty: 1,
      },
    ],
  },

  half: {
    id: "half",
    title: "Half Tracing",
    subtitle: "Complete the missing half",
    description: "Draw symmetry! Complete the second half to finish the picture.",
    level: "Level 2",
    badge: "🟢 Intermediate",
    color: "#4caf50",
    lightColor: "#e8f5e9",
    activities: [
      {
        id: "half-butterfly",
        module: "half",
        title: "Butterfly",
        icon: "🦋",
        description: "Trace the right wing to help the butterfly flutter!",
        image: "/images/tracing/half/butterfly.svg",
        tracingPath: "M 200 80 C 260 50 340 70 340 140 C 340 180 300 190 260 180 C 310 220 290 290 240 280 C 210 270 200 220 200 220",
        order: 1,
        difficulty: 2,
      },
      {
        id: "half-flower",
        module: "half",
        title: "Flower",
        icon: "🌸",
        description: "Complete the missing petals to bloom a lovely flower!",
        image: "/images/tracing/half/flower.svg",
        tracingPath: "M 200 120 C 230 70 280 80 270 120 C 310 120 320 170 290 190 C 320 220 290 260 260 240 C 250 270 210 270 200 240",
        order: 2,
        difficulty: 2,
      },
      {
        id: "half-leaf",
        module: "half",
        title: "Leaf",
        icon: "🍃",
        description: "Trace the curvy right side of the green leaf!",
        image: "/images/tracing/half/leaf.svg",
        tracingPath: "M 200 70 C 280 110 330 200 280 290 C 240 320 210 330 200 330 M 200 150 C 230 160 260 175 280 190 M 200 220 C 225 230 250 245 270 260",
        order: 3,
        difficulty: 2,
      },
      {
        id: "half-house",
        module: "half",
        title: "House",
        icon: "🏠",
        description: "Finish the right side of the roof, wall, and door!",
        image: "/images/tracing/half/house.svg",
        tracingPath: "M 200 70 L 330 170 L 310 170 L 310 330 L 200 330 M 200 240 L 240 240 L 240 330 M 240 190 L 280 190 L 280 230 L 240 230 Z",
        order: 4,
        difficulty: 2,
      },
      {
        id: "half-face",
        module: "half",
        title: "Face",
        icon: "😀",
        description: "Trace the right cheek, eye, ear, and happy smile!",
        image: "/images/tracing/half/face.svg",
        tracingPath: "M 200 70 C 280 70 330 120 330 200 C 330 280 280 330 200 330 M 240 160 C 255 160 265 170 265 185 M 200 270 C 240 270 265 245 265 245 M 330 180 C 350 180 355 210 330 220",
        order: 5,
        difficulty: 2,
      },
    ],
  },

  full: {
    id: "full",
    title: "Full Tracing",
    subtitle: "Trace the whole picture",
    description: "Draw entire animals and objects from scratch with guided lines!",
    level: "Level 3",
    badge: "🟣 Advanced",
    color: "#9c27b0",
    lightColor: "#f3e5f5",
    activities: [
      {
        id: "full-apple",
        module: "full",
        title: "Apple",
        icon: "🍎",
        description: "A juicy sweet apple with a cute leaf on top!",
        image: "/images/tracing/full/apple.svg",
        tracingPath: "M 200 110 C 160 70 90 90 90 170 C 90 250 150 330 200 310 C 250 330 310 250 310 170 C 310 90 240 70 200 110 Z M 200 110 C 200 70 215 50 230 45 M 205 85 C 230 75 255 80 265 95 C 255 110 230 105 205 85 Z",
        order: 1,
        difficulty: 3,
      },
      {
        id: "full-fish",
        module: "full",
        title: "Fish",
        icon: "🐟",
        description: "A cheerful little fish swimming in the deep blue sea!",
        image: "/images/tracing/full/fish.svg",
        tracingPath: "M 70 200 C 110 110 240 110 300 200 C 240 290 110 290 70 200 Z M 300 200 L 350 140 L 350 260 Z M 130 175 C 130 165 140 165 140 175 M 100 205 C 110 215 125 215 130 205 M 210 140 C 230 170 230 230 210 260",
        order: 2,
        difficulty: 3,
      },
      {
        id: "full-cat",
        module: "full",
        title: "Cat",
        icon: "🐱",
        description: "A cute smiling kitten with perky ears and long whiskers!",
        image: "/images/tracing/full/cat.svg",
        tracingPath: "M 110 130 L 120 60 L 165 95 C 185 85 215 85 235 95 L 280 60 L 290 130 C 320 180 300 270 200 270 C 100 270 80 180 110 130 Z M 145 160 C 145 150 155 150 155 160 M 245 160 C 245 150 255 150 255 160 M 190 185 L 210 185 L 200 195 Z M 180 215 C 190 225 210 225 220 215",
        order: 3,
        difficulty: 3,
      },
      {
        id: "full-car",
        module: "full",
        title: "Car",
        icon: "🚗",
        description: "A fast beep-beep car with round wheels and windows!",
        image: "/images/tracing/full/car.svg",
        tracingPath: "M 60 230 L 70 170 L 130 170 L 170 110 L 270 110 L 310 170 L 350 170 L 355 230 L 325 230 C 325 260 285 260 285 230 L 165 230 C 165 260 125 260 125 230 Z M 175 125 L 145 165 L 195 165 L 195 125 Z M 210 125 L 210 165 L 265 165 L 245 125 Z",
        order: 4,
        difficulty: 3,
      },
      {
        id: "full-elephant",
        module: "full",
        title: "Elephant",
        icon: "🐘",
        description: "A friendly baby elephant with huge ears and a curved trunk!",
        image: "/images/tracing/full/elephant.svg",
        tracingPath:
          "M 50 185 C 45 190 48 200 58 202 C 75 205 95 195 105 160 C 110 145 105 125 110 110 C 118 85 155 75 185 80 C 215 75 260 75 295 90 C 330 105 355 140 355 180 C 358 185 368 205 365 225 C 362 230 356 230 354 222 C 353 205 348 190 345 185 C 345 205 342 245 340 290 L 300 290 C 300 270 302 250 300 235 C 285 240 255 240 240 235 C 240 250 238 270 238 290 L 198 290 C 198 260 196 230 192 205 C 188 185 175 175 155 175 C 140 178 120 185 105 205 C 90 225 65 220 52 205 C 46 198 46 188 50 185 Z M 175 80 C 205 75 235 95 240 130 C 245 165 220 195 185 195 C 155 195 150 160 158 135 C 162 110 168 90 175 80 Z",
        order: 5,
        difficulty: 3,
      },
    ],
  },
};

// Helper: Get module data by id ('shape', 'half', 'full')
export function getTracingModule(moduleId) {
  return tracingModules[moduleId] || null;
}

// Helper: Get activity by id (e.g. 'shape-circle', 'half-butterfly', 'full-apple')
export function getTracingActivity(activityId) {
  for (const mod of Object.values(tracingModules)) {
    const activity = mod.activities.find((item) => item.id === activityId);
    if (activity) {
      return activity;
    }
  }
  return null;
}

// Helper: Get all 15 activities in a flat array
export function getAllTracingActivities() {
  return Object.values(tracingModules).flatMap((mod) => mod.activities);
}

// Helper: Get next activity within the same module, or null if it was the last activity
export function getNextActivity(activityId) {
  const currentActivity = getTracingActivity(activityId);
  if (!currentActivity) return null;

  const mod = tracingModules[currentActivity.module];
  if (!mod) return null;

  const currentIndex = mod.activities.findIndex((item) => item.id === activityId);
  if (currentIndex >= 0 && currentIndex < mod.activities.length - 1) {
    return mod.activities[currentIndex + 1];
  }

  return null;
}

// Helper: Get the next module id in sequence (shape -> half -> full)
export function getNextModule(currentModuleId) {
  if (currentModuleId === "shape") return "half";
  if (currentModuleId === "half") return "full";
  return null;
}

/**
 * Strict Tracing Star & Full Completion Rule:
 * Show Stars / Completion screen ONLY when tracing is fully completed (100%).
 * Progress < 100% (including 40%, 75%, 90%) -> 0 stars, Not Completed (no stars page/screen)
 * Progress >= 100%                          -> exactly 3 stars ⭐⭐⭐, Completed
 */
export function calculateTracingStarsAndCompletion(progress) {
  const raw = typeof progress === "number" ? progress : Number(progress) || 0;
  const p = Math.max(0, Math.min(100, Math.round(raw)));
  if (p >= 100) {
    return { stars: 3, completed: true };
  } else {
    return { stars: 0, completed: false };
  }
}


import { tracingModules as modulesMap, getAllTracingActivities, getTracingActivity } from "@/lib/tracing-data";

export const tracingModules = [
  {
    id: "shape",
    title: "Shape Tracing",
    description: "Trace simple shapes",
    level: 1,
    icon: "🟡",
  },
  {
    id: "half",
    title: "Half Tracing",
    description: "Complete the missing half",
    level: 2,
    icon: "🟢",
  },
  {
    id: "full",
    title: "Full Tracing",
    description: "Trace the whole picture",
    level: 3,
    icon: "🟣",
  },
];

export const tracingActivities = getAllTracingActivities();

export function getActivityById(id) {
  return getTracingActivity(id) || null;
}

export function getActivitiesByModule(moduleId) {
  const mod = modulesMap[moduleId];
  return mod ? [...mod.activities].sort((a, b) => a.order - b.order) : [];
}
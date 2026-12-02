// The planner, saved as one object under one key. It never expires: a
// multi-year plan is meant to be kept until the user changes it.
import { MAX_YEARS, QUARTERS, emptyPlan } from "../planner/plan";
import { readJSON, removeItem, writeJSON } from "./localStore";

// Bump the version when the saved shape changes, so old data is ignored
export const PLANNER_KEY = "antieligible.planner.v1";

function asText(value) {
  return typeof value === "string" ? value : "";
}

/**
 * Rebuilds a plan from saved data, keeping only what the planner can show:
 * years with a unique numeric id (at most MAX_YEARS), every quarter as an
 * array, and courses with a string id, each planned at most once.
 * @returns a valid plan, or an empty one when nothing usable is saved
 */
function sanitizePlan(saved) {
  if (!Array.isArray(saved?.years)) return emptyPlan();

  const yearIds = new Set();
  const courseIds = new Set();
  const years = [];

  for (const year of saved.years) {
    if (years.length >= MAX_YEARS) break;
    if (!Number.isFinite(year?.id) || yearIds.has(year.id)) continue;
    yearIds.add(year.id);

    const quarters = {};
    for (const quarter of QUARTERS) {
      const courses = Array.isArray(year.quarters?.[quarter])
        ? year.quarters[quarter]
        : [];
      quarters[quarter] = [];
      for (const course of courses) {
        if (typeof course?.id !== "string" || courseIds.has(course.id)) continue;
        courseIds.add(course.id);
        quarters[quarter].push({
          id: course.id,
          label: asText(course.label),
          title: asText(course.title),
          units: asText(course.units),
        });
      }
    }
    years.push({ id: year.id, quarters });
  }

  return years.length > 0 ? { years } : emptyPlan();
}

/** @returns the saved plan, or an empty one when nothing usable is saved */
export function loadSavedPlan() {
  return sanitizePlan(readJSON(PLANNER_KEY, null));
}

export function savePlan(plan) {
  writeJSON(PLANNER_KEY, plan);
}

export function clearSavedPlan() {
  removeItem(PLANNER_KEY);
}

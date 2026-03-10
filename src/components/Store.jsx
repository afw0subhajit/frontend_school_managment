import { create } from "zustand";
import {
  teacherApi, subjectApi, classApi,
  sectionApi, periodApi, routineApi,
  bootstrapData,
} from "./api";

// ============================================================
// ZUSTAND STORE  —  API-backed, integer IDs
// ============================================================
export const useStore = create((set, get) => ({

  // ── State ─────────────────────────────────────────────────
  teachers: [], subjects: [], classes: [],
  sections: [], periods:  [], routines: [],
  loading: false,
  error:   null,

  // ── Bootstrap ─────────────────────────────────────────────
  bootstrap: async () => {
    set({ loading: true, error: null });
    try {
      const data = await bootstrapData();
      set({ ...data, loading: false });
    } catch (e) {
      set({ loading: false, error: e.message });
    }
  },

  // ── TEACHERS ──────────────────────────────────────────────
  addTeacher: async (payload) => {
    const res = await teacherApi.create(payload);
    set(s => ({ teachers: [...s.teachers, res.data] }));
    return res.data;
  },
  updateTeacher: async (id, payload) => {
    const res = await teacherApi.update(Number(id), payload);
    set(s => ({ teachers: s.teachers.map(t => t.id === Number(id) ? res.data : t) }));
    return res.data;
  },
  deleteTeacher: async (id) => {
    await teacherApi.delete(Number(id));
    set(s => ({
      teachers: s.teachers.filter(t => t.id !== Number(id)),
      // soft delete — routines still exist in DB but teacher is gone locally
      routines: s.routines.filter(r => r.teacherId !== Number(id)),
    }));
  },
  restoreTeacher: async (id) => {
    const res = await teacherApi.restore(Number(id));
    set(s => ({ teachers: [...s.teachers, res.data] }));
    return res.data;
  },

  // ── SUBJECTS ──────────────────────────────────────────────
  addSubject: async (payload) => {
    const res = await subjectApi.create(payload);
    set(s => ({ subjects: [...s.subjects, res.data] }));
    return res.data;
  },
  updateSubject: async (id, payload) => {
    const res = await subjectApi.update(Number(id), payload);
    set(s => ({ subjects: s.subjects.map(sub => sub.id === Number(id) ? res.data : sub) }));
    return res.data;
  },
  deleteSubject: async (id) => {
    await subjectApi.delete(Number(id));
    set(s => ({
      subjects: s.subjects.filter(sub => sub.id !== Number(id)),
      routines: s.routines.filter(r => r.subjectId !== Number(id)),
    }));
  },
  restoreSubject: async (id) => {
    const res = await subjectApi.restore(Number(id));
    set(s => ({ subjects: [...s.subjects, res.data] }));
    return res.data;
  },

  // ── CLASSES ───────────────────────────────────────────────
  addClass: async (payload) => {
    const res = await classApi.create(payload);
    set(s => ({ classes: [...s.classes, res.data] }));
    return res.data;
  },
  updateClass: async (id, payload) => {
    const res = await classApi.update(Number(id), payload);
    set(s => ({ classes: s.classes.map(c => c.id === Number(id) ? res.data : c) }));
    return res.data;
  },
  deleteClass: async (id) => {
    await classApi.delete(Number(id));
    set(s => ({
      classes:  s.classes.filter(c => c.id !== Number(id)),
      sections: s.sections.filter(sec => sec.classId !== Number(id)),
      routines: s.routines.filter(r => r.classId !== Number(id)),
    }));
  },
  restoreClass: async (id) => {
    const res = await classApi.restore(Number(id));
    set(s => ({ classes: [...s.classes, res.data] }));
    return res.data;
  },

  // ── SECTIONS ──────────────────────────────────────────────
  addSection: async (payload) => {
    const res = await sectionApi.create(payload);
    set(s => ({ sections: [...s.sections, res.data] }));
    return res.data;
  },
  updateSection: async (id, payload) => {
    const res = await sectionApi.update(Number(id), payload);
    set(s => ({ sections: s.sections.map(sec => sec.id === Number(id) ? res.data : sec) }));
    return res.data;
  },
  deleteSection: async (id) => {
    await sectionApi.delete(Number(id));
    set(s => ({
      sections: s.sections.filter(sec => sec.id !== Number(id)),
      routines: s.routines.filter(r => r.sectionId !== Number(id)),
    }));
  },
  restoreSection: async (id) => {
    const res = await sectionApi.restore(Number(id));
    set(s => ({ sections: [...s.sections, res.data] }));
    return res.data;
  },

  // ── PERIODS ───────────────────────────────────────────────
  addPeriod: async (payload) => {
    const res = await periodApi.create(payload);
    set(s => ({
      periods: [...s.periods, res.data].sort((a, b) => a.number - b.number),
    }));
    return res.data;
  },
  updatePeriod: async (id, payload) => {
    const res = await periodApi.update(Number(id), payload);
    set(s => ({
      periods: s.periods
        .map(p => p.id === Number(id) ? res.data : p)
        .sort((a, b) => a.number - b.number),
    }));
    return res.data;
  },
  deletePeriod: async (id) => {
    await periodApi.delete(Number(id));
    set(s => ({
      periods:  s.periods.filter(p => p.id !== Number(id)),
      routines: s.routines.filter(r => r.periodId !== Number(id)),
    }));
  },
  restorePeriod: async (id) => {
    const res = await periodApi.restore(Number(id));
    set(s => ({
      periods: [...s.periods, res.data].sort((a, b) => a.number - b.number),
    }));
    return res.data;
  },

  // ── ROUTINES ──────────────────────────────────────────────
  addRoutine: async (payload) => {
    const res = await routineApi.create(payload);
    set(s => ({ routines: [...s.routines, res.data] }));
    return res.data;
  },
  updateRoutine: async (id, payload) => {
    const res = await routineApi.update(Number(id), payload);
    set(s => ({ routines: s.routines.map(r => r.id === Number(id) ? res.data : r) }));
    return res.data;
  },
  deleteRoutine: async (id) => {
    await routineApi.delete(Number(id));
    set(s => ({ routines: s.routines.filter(r => r.id !== Number(id)) }));
  },

  // Sync local state only — used during auto-schedule preview
  setRoutines: (routines) => set({ routines }),

  clearRoutines: async () => {
    await routineApi.clearAll();
    set({ routines: [] });
  },

  // Auto-Schedule "Apply" — bulk save then re-fetch to stay in sync
  // Returns { count, skipped } so the UI can warn about conflicts
  bulkSaveRoutines: async ({ routines, clearAll = false, clearSectionIds = [] }) => {
    const result = await routineApi.bulkStore({ routines, clearAll, clearSectionIds });
    const res = await routineApi.getAll();
    set({ routines: res.data });
    return result; // { count, skipped, message }
  },

  // Validation — stays local (instant, no round-trip needed)
  // Uses Number() coercion so "1" === 1 comparisons always work
  validateRoutine: (entry) => {
    const { routines } = get();
    const teacherId = Number(entry.teacherId);
    const classId   = Number(entry.classId);
    const sectionId = Number(entry.sectionId);
    const periodId  = Number(entry.periodId);
    const { day, id } = entry;
    const others = routines.filter(r => r.id !== Number(id));
    if (others.find(r => Number(r.teacherId) === teacherId && Number(r.periodId) === periodId && r.day === day))
      return "Teacher already assigned to another class at this period!";
    if (others.find(r => Number(r.classId) === classId && Number(r.sectionId) === sectionId && Number(r.periodId) === periodId && r.day === day))
      return "This class/section already has a subject at this period!";
    return null;
  },
}));

// ============================================================
// CONSTANTS
// ============================================================
export const DAYS      = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export const DAY_SHORT = ["Mon","Tue","Wed","Thu","Fri","Sat"];
export const COLORS    = ["#6366f1","#f43f5e","#10b981","#f59e0b","#0ea5e9","#8b5cf6","#14b8a6","#ec4899","#f97316","#06b6d4"];

// ============================================================
// UTILITIES
// ============================================================
export function fmt12(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export function dur(s, e) {
  const [sh, sm] = (s || "0:0").split(":").map(Number);
  const [eh, em] = (e || "0:0").split(":").map(Number);
  return (eh * 60 + em) - (sh * 60 + sm);
}
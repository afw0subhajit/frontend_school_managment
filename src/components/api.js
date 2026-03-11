import axios from "axios";

// ============================================================
// AXIOS INSTANCE
// Change baseURL here when deploying — nowhere else needed.
// ============================================================
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
    "Accept":       "application/json",
  },
});

// ── Request interceptor (attach auth token when ready) ─────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ss-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor ────────────────────────────────────
// Unwraps Laravel's { data: [...] } envelope automatically.
// All API functions below return the unwrapped value directly.
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.response?.data?.errors  ||
      err.message                 ||
      "Something went wrong";
    return Promise.reject(
      new Error(typeof message === "object" ? JSON.stringify(message) : message)
    );
  }
);

// ── Normalize IDs on INBOUND responses (server → frontend) ─
const normalizeIds = (obj) => {
  if (!obj) return obj;
  const intFields = ["id","teacherId","subjectId","classId","sectionId","periodId"];
  const result = { ...obj };
  for (const key of intFields) {
    if (result[key] !== undefined && result[key] !== null)
      result[key] = Number(result[key]);
  }
  if (Array.isArray(result.subjectIds))
    result.subjectIds = result.subjectIds.map(Number);
  return result;
};

// ── Sanitize IDs on OUTBOUND payloads (frontend → server) ──
// Ensures all ID fields are sent as integers, never strings.
const sanitizePayload = (payload) => {
  if (!payload || typeof payload !== "object") return payload;
  const intFields = ["id","teacherId","subjectId","classId","sectionId","periodId"];
  const result = Array.isArray(payload) ? [...payload] : { ...payload };
  for (const key of intFields) {
    if (result[key] !== undefined && result[key] !== null && result[key] !== "")
      result[key] = Number(result[key]);
  }
  if (Array.isArray(result.subjectIds))
    result.subjectIds = result.subjectIds.map(Number);
  // Recursively sanitize nested routines array (for bulkStore)
  if (Array.isArray(result.routines))
    result.routines = result.routines.map(r => sanitizePayload(r));
  if (Array.isArray(result.clearSectionIds))
    result.clearSectionIds = result.clearSectionIds.map(Number);
  return result;
};

const normalizeList = (res) => ({
  ...res,
  data: Array.isArray(res?.data) ? res.data.map(normalizeIds) : res?.data,
});

const normalizeSingle = (res) => ({
  ...res,
  data: normalizeIds(res?.data),
});

// ============================================================
// TEACHERS
// ============================================================
export const teacherApi = {
  getAll:   ()            => api.get("/teachers").then(normalizeList),
  getOne:   (id)          => api.get(`/teachers/${id}`).then(normalizeSingle),
  create:   (payload)     => api.post("/teachers", sanitizePayload(payload)).then(normalizeSingle),
  update:   (id, payload) => api.put(`/teachers/${id}`, sanitizePayload(payload)).then(normalizeSingle),
  delete:   (id)          => api.delete(`/teachers/${id}`),
  restore:  (id)          => api.post(`/teachers/${id}/restore`).then(normalizeSingle),
  forceDelete: (id)       => api.delete(`/teachers/${id}/force`),
};

// ============================================================
// SUBJECTS
// ============================================================
export const subjectApi = {
  getAll:   ()            => api.get("/subjects").then(normalizeList),
  getOne:   (id)          => api.get(`/subjects/${id}`).then(normalizeSingle),
  create:   (payload)     => api.post("/subjects", sanitizePayload(payload)).then(normalizeSingle),
  update:   (id, payload) => api.put(`/subjects/${id}`, sanitizePayload(payload)).then(normalizeSingle),
  delete:   (id)          => api.delete(`/subjects/${id}`),
  restore:  (id)          => api.post(`/subjects/${id}/restore`).then(normalizeSingle),
  forceDelete: (id)       => api.delete(`/subjects/${id}/force`),
};

// ============================================================
// CLASSES
// ============================================================
export const classApi = {
  getAll:   ()            => api.get("/classes").then(normalizeList),
  getOne:   (id)          => api.get(`/classes/${id}`).then(normalizeSingle),
  create:   (payload)     => api.post("/classes", sanitizePayload(payload)).then(normalizeSingle),
  update:   (id, payload) => api.put(`/classes/${id}`, sanitizePayload(payload)).then(normalizeSingle),
  delete:   (id)          => api.delete(`/classes/${id}`),
  restore:  (id)          => api.post(`/classes/${id}/restore`).then(normalizeSingle),
  forceDelete: (id)       => api.delete(`/classes/${id}/force`),
};

// ============================================================
// SECTIONS
// ============================================================
export const sectionApi = {
  getAll:   (classId)     => api.get("/sections", { params: classId ? { class_id: classId } : {} }).then(normalizeList),
  getOne:   (id)          => api.get(`/sections/${id}`).then(normalizeSingle),
  create:   (payload)     => api.post("/sections", sanitizePayload(payload)).then(normalizeSingle),
  update:   (id, payload) => api.put(`/sections/${id}`, sanitizePayload(payload)).then(normalizeSingle),
  delete:   (id)          => api.delete(`/sections/${id}`),
  restore:  (id)          => api.post(`/sections/${id}/restore`).then(normalizeSingle),
  forceDelete: (id)       => api.delete(`/sections/${id}/force`),
};

// ============================================================
// PERIODS
// ============================================================
export const periodApi = {
  getAll:   ()            => api.get("/periods").then(normalizeList),
  getOne:   (id)          => api.get(`/periods/${id}`).then(normalizeSingle),
  create:   (payload)     => api.post("/periods", sanitizePayload(payload)).then(normalizeSingle),
  update:   (id, payload) => api.put(`/periods/${id}`, sanitizePayload(payload)).then(normalizeSingle),
  delete:   (id)          => api.delete(`/periods/${id}`),
  restore:  (id)          => api.post(`/periods/${id}/restore`).then(normalizeSingle),
  forceDelete: (id)       => api.delete(`/periods/${id}/force`),
};

// ============================================================
// ROUTINES
// ============================================================
export const routineApi = {
  getAll:   (filters)     => api.get("/routines", { params: filters || {} }).then(normalizeList),
  getOne:   (id)          => api.get(`/routines/${id}`).then(normalizeSingle),
  create:   (payload)     => api.post("/routines", sanitizePayload(payload)).then(normalizeSingle),
  update:   (id, payload) => api.put(`/routines/${id}`, sanitizePayload(payload)).then(normalizeSingle),
  delete:   (id)          => api.delete(`/routines/${id}`),
  restore:  (id)          => api.post(`/routines/${id}/restore`).then(normalizeSingle),
  forceDelete: (id)       => api.delete(`/routines/${id}/force`),

  // Bulk operations
  bulkStore:    (payload)   => api.post("/routines/bulk-store", sanitizePayload(payload)),
  clearAll:     ()          => api.delete("/routines/clear"),
  clearSection: (sectionId) => api.delete(`/routines/clear-section/${sectionId}`),
};

// ============================================================
// BOOTSTRAP — load all data on app start
// ============================================================
export async function bootstrapData() {
  const [teachers, subjects, classes, sections, periods, routines] = await Promise.all([
    teacherApi.getAll(),
    subjectApi.getAll(),
    classApi.getAll(),
    sectionApi.getAll(),
    periodApi.getAll(),
    routineApi.getAll(),
  ]);
  return {
    teachers: teachers.data,
    subjects: subjects.data,
    classes:  classes.data,
    sections: sections.data,
    periods:  periods.data,
    routines: routines.data,
  };
}

// ============================================================
// AUTH API
// ============================================================
export const authApi = {
  login:  (payload) => api.post("/auth/login",  payload),
  logout: ()        => api.post("/auth/logout"),
  me:     ()        => api.get("/auth/me"),

  getPermissions:  ()        => api.get("/auth/permissions"),
  savePermissions: (payload) => api.post("/auth/permissions", { permissions: payload }),
  registerSchool:  (payload) => api.post("/auth/register-school", payload),
};

// ── Attach Bearer token if present ──────────────────────────
export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
}
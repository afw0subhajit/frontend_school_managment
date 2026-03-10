// ============================================================
// AUTO SCHEDULE ENGINE V2
// Pure function — no React, no store imports.
// Replace this file when upgrading the scheduling algorithm.
// ============================================================

export function autoScheduleEngine({
  teachers, subjects, classes, sections, periods,
  existingRoutines, config,
}) {
  const ALL_DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const usedDays = ALL_DAYS.slice(0, config.daysCount || 6);
  const generated = [];
  const log = [];

  const tiffinAfterPeriod = config.tiffinAfterPeriod || 0;
  const sortedPeriods = [...periods].sort((a, b) => a.number - b.number);
  const beforeTiffinPeriods = tiffinAfterPeriod > 0
    ? sortedPeriods.filter(p => p.number <= tiffinAfterPeriod)
    : sortedPeriods;
  const afterTiffinPeriods = tiffinAfterPeriod > 0
    ? sortedPeriods.filter(p => p.number > tiffinAfterPeriod)
    : [];

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Build slot list with zone tags
  const allSlots = [];
  for (const day of usedDays) {
    for (const p of beforeTiffinPeriods) allSlots.push({ day, periodId: p.id, zone: "before" });
    for (const p of afterTiffinPeriods)  allSlots.push({ day, periodId: p.id, zone: "after" });
  }

  // Busy tracking
  const teacherBusy  = {};
  const classBusy    = {};
  // subjectDayUsed[classId][sectionId][subjectId][day] = count
  const subjectDayUsed = {};

  // CRITICAL: Always seed teacher-busy state from routines that will REMAIN
  // after the operation — i.e. routines NOT in the sections being scheduled.
  // This prevents double-booking teachers who are already assigned elsewhere.
  //
  // If clearExisting=true for specific sections, those sections get wiped,
  // but ALL OTHER sections' routines still block teachers.
  // If clearAll=true (global wipe), only then is the slate truly empty.
  const targetSectionIds = new Set((config.sectionIds || []).map(Number));
  const seedRoutines = config.clearAll
    ? []
    : existingRoutines.filter(r => !targetSectionIds.has(Number(r.sectionId)));
  for (const r of seedRoutines) {
    // Normalize all IDs to integers for consistent map keys
    r.teacherId  = Number(r.teacherId);
    r.subjectId  = Number(r.subjectId);
    r.classId    = Number(r.classId);
    r.sectionId  = Number(r.sectionId);
    r.periodId   = Number(r.periodId);
    if (!teacherBusy[r.teacherId])                       teacherBusy[r.teacherId] = {};
    if (!teacherBusy[r.teacherId][r.day])               teacherBusy[r.teacherId][r.day] = {};
    teacherBusy[r.teacherId][r.day][r.periodId] = true;

    if (!classBusy[r.classId])                                       classBusy[r.classId] = {};
    if (!classBusy[r.classId][r.sectionId])                          classBusy[r.classId][r.sectionId] = {};
    if (!classBusy[r.classId][r.sectionId][r.day])                   classBusy[r.classId][r.sectionId][r.day] = {};
    classBusy[r.classId][r.sectionId][r.day][r.periodId] = true;

    if (!subjectDayUsed[r.classId])                                        subjectDayUsed[r.classId] = {};
    if (!subjectDayUsed[r.classId][r.sectionId])                           subjectDayUsed[r.classId][r.sectionId] = {};
    if (!subjectDayUsed[r.classId][r.sectionId][r.subjectId])              subjectDayUsed[r.classId][r.sectionId][r.subjectId] = {};
    const cur = subjectDayUsed[r.classId][r.sectionId][r.subjectId][r.day] || 0;
    subjectDayUsed[r.classId][r.sectionId][r.subjectId][r.day] = cur + 1;
  }

  const isFree = (teacherId, classId, sectionId, day, periodId) => {
    if (teacherBusy[teacherId]?.[day]?.[periodId]) return false;
    if (classBusy[classId]?.[sectionId]?.[day]?.[periodId]) return false;
    return true;
  };

  const markBusy = (teacherId, classId, sectionId, day, periodId, subjectId) => {
    if (!teacherBusy[teacherId])           teacherBusy[teacherId] = {};
    if (!teacherBusy[teacherId][day])      teacherBusy[teacherId][day] = {};
    teacherBusy[teacherId][day][periodId] = true;

    if (!classBusy[classId])                                  classBusy[classId] = {};
    if (!classBusy[classId][sectionId])                       classBusy[classId][sectionId] = {};
    if (!classBusy[classId][sectionId][day])                  classBusy[classId][sectionId][day] = {};
    classBusy[classId][sectionId][day][periodId] = true;

    if (!subjectDayUsed[classId])                                   subjectDayUsed[classId] = {};
    if (!subjectDayUsed[classId][sectionId])                        subjectDayUsed[classId][sectionId] = {};
    if (!subjectDayUsed[classId][sectionId][subjectId])             subjectDayUsed[classId][sectionId][subjectId] = {};
    const cur = subjectDayUsed[classId][sectionId][subjectId][day] || 0;
    subjectDayUsed[classId][sectionId][subjectId][day] = cur + 1;
  };

  const isSubjectUsedToday = (classId, sectionId, subjectId, day) =>
    (subjectDayUsed[classId]?.[sectionId]?.[subjectId]?.[day] || 0) > 0;

  const targetSections = config.sectionIds?.length
    ? sections.filter(s => config.sectionIds.includes(s.id))
    : sections;

  for (const section of targetSections) {
    const cls = classes.find(c => c.id === section.classId);
    if (!cls) continue;

    const subjectAssignments = config.subjectAssignments?.[section.id] || [];
    if (!subjectAssignments.length) {
      log.push({ type: "warn", msg: `No assignments for ${cls.name} - ${section.name}` });
      continue;
    }

    const tasks = [];

    for (const sa of subjectAssignments) {
      const subject = subjects.find(s => s.id === sa.subjectId);
      const teacher = teachers.find(t => t.id === sa.teacherId);
      if (!subject || !teacher) continue;

      const pd  = sa.periodsPerDay || 1;
      const dpw = sa.daysPerWeek != null ? Math.min(sa.daysPerWeek, usedDays.length) : usedDays.length;
      const hasTiff = tiffinAfterPeriod > 0;
      const bf = hasTiff && sa.beforeTiffin != null ? sa.beforeTiffin : (hasTiff ? Math.ceil(pd / 2) : pd);
      const af = hasTiff && sa.afterTiffin  != null ? sa.afterTiffin  : (hasTiff ? Math.floor(pd / 2) : 0);

      const chosenDays = shuffle([...usedDays]).slice(0, dpw);

      for (const day of chosenDays) {
        if (hasTiff) {
          for (let i = 0; i < bf; i++) tasks.push({ subjectId: sa.subjectId, teacherId: sa.teacherId, classId: cls.id, sectionId: section.id, preferZone: "before", preferDay: day });
          for (let i = 0; i < af; i++) tasks.push({ subjectId: sa.subjectId, teacherId: sa.teacherId, classId: cls.id, sectionId: section.id, preferZone: "after",  preferDay: day });
        } else {
          for (let i = 0; i < pd; i++) tasks.push({ subjectId: sa.subjectId, teacherId: sa.teacherId, classId: cls.id, sectionId: section.id, preferZone: null, preferDay: day });
        }
      }
    }

    for (const task of shuffle(tasks)) {
      const daySlots  = allSlots.filter(s => s.day === task.preferDay);
      const zoneFirst = task.preferZone
        ? [...daySlots.filter(s => s.zone === task.preferZone), ...daySlots.filter(s => s.zone !== task.preferZone)]
        : daySlots;

      let assigned = false;

      // Primary: try preferred day
      for (const slot of shuffle(zoneFirst)) {
        if (config.avoidSameDaySubject && isSubjectUsedToday(task.classId, task.sectionId, task.subjectId, slot.day)) continue;
        if (isFree(task.teacherId, task.classId, task.sectionId, slot.day, slot.periodId)) {
          generated.push({ ...task, day: slot.day, periodId: Number(slot.periodId), teacherId: Number(task.teacherId), subjectId: Number(task.subjectId), classId: Number(task.classId), sectionId: Number(task.sectionId) });
          markBusy(task.teacherId, task.classId, task.sectionId, slot.day, slot.periodId, task.subjectId);
          assigned = true;
          break;
        }
      }

      // Fallback: any day, still respecting avoidSameDaySubject
      if (!assigned) {
        const otherDaySlots = shuffle(allSlots.filter(s => s.day !== task.preferDay));
        const fallbackSlots = config.avoidSameDaySubject
          ? [
              ...otherDaySlots.filter(s => !isSubjectUsedToday(task.classId, task.sectionId, task.subjectId, s.day)),
              ...otherDaySlots.filter(s =>  isSubjectUsedToday(task.classId, task.sectionId, task.subjectId, s.day)),
            ]
          : otherDaySlots;

        for (const slot of fallbackSlots) {
          if (isFree(task.teacherId, task.classId, task.sectionId, slot.day, slot.periodId)) {
            generated.push({ ...task, day: slot.day, periodId: Number(slot.periodId), teacherId: Number(task.teacherId), subjectId: Number(task.subjectId), classId: Number(task.classId), sectionId: Number(task.sectionId) });
            markBusy(task.teacherId, task.classId, task.sectionId, slot.day, slot.periodId, task.subjectId);
            assigned = true;
            break;
          }
        }
      }

      if (!assigned) {
        const subject = subjects.find(s => s.id === task.subjectId);
        log.push({ type: "warn", msg: `Could not place "${subject?.name}" for ${cls.name}-${section.name} on ${task.preferDay || "any day"}` });
      }
    }
  }

  return { routines: generated, log, count: generated.length };
}
import { useState } from "react";
import { useStore, COLORS } from "./store";
import { Modal, Inp, Btn, PageHeader, Empty } from "./ui";

// ============================================================
// TEACHERS PAGE
// ============================================================
export function TeachersPage({ toast }) {
  const { teachers, subjects, addTeacher, updateTeacher, deleteTeacher } = useStore();
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [form,    setForm]    = useState({ name: "", email: "", subjectIds: [] });

  const openAdd  = () => { setEditing(null); setForm({ name: "", email: "", subjectIds: [] }); setModal(true); };
  const openEdit = (t) => { setEditing(Number(t.id)); setForm({ name: t.name, email: t.email || "", subjectIds: t.subjectIds || [] }); setModal(true); };

  const save = async () => {
    if (!form.name.trim()) { toast("Name required", "error"); return; }
    setSaving(true);
    try {
      editing ? await updateTeacher(editing, form) : await addTeacher(form);
      setModal(false);
      toast(editing ? "Teacher updated" : "Teacher added");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await deleteTeacher(id);
      toast("Deleted");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const toggleSubject = (id) => {
    const nid = Number(id);
    setForm(f => ({ ...f, subjectIds: f.subjectIds.map(Number).includes(nid) ? f.subjectIds.filter(s => Number(s) !== nid) : [...f.subjectIds, nid] }));
  };

  return (
    <div>
      <PageHeader title="Teachers" sub="Manage teaching staff" action={<Btn onClick={openAdd}>+ Add Teacher</Btn>} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.map(t => {
          const subs = subjects.filter(s => (t.subjectIds || []).map(Number).includes(Number(s.id)));
          return (
            <div key={t.id} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 font-bold">
                    {t.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{t.name}</div>
                    {t.email && <div className="text-xs text-gray-400">{t.email}</div>}
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(t)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-800 text-gray-400 hover:text-indigo-600 transition-all">✎</button>
                  <button onClick={() => remove(t.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-500 transition-all">✕</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {subs.length
                  ? subs.map(s => <span key={s.id} className="px-2 py-0.5 rounded-lg text-xs font-semibold text-white" style={{ background: s.color }}>{s.name}</span>)
                  : <span className="text-xs text-gray-400">No subjects assigned</span>}
              </div>
            </div>
          );
        })}
        {!teachers.length && <Empty icon="👤" msg="No teachers yet." />}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Edit Teacher" : "Add Teacher"}>
        <div className="flex flex-col gap-4">
          <Inp label="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="John Smith" />
          <Inp label="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@school.edu" type="email" />
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">Subjects</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map(s => (
                <button key={s.id} onClick={() => toggleSubject(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${form.subjectIds.map(Number).includes(Number(s.id)) ? "text-white shadow-md" : "bg-gray-100 dark:bg-gray-800 text-gray-600"}`}
                  style={form.subjectIds.map(Number).includes(Number(s.id)) ? { background: s.color } : {}}>
                  {s.name}
                </button>
              ))}
              {!subjects.length && <p className="text-sm text-gray-400">Add subjects first</p>}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============================================================
// SUBJECTS PAGE
// ============================================================
export function SubjectsPage({ toast }) {
  const { subjects, addSubject, updateSubject, deleteSubject } = useStore();
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [form,    setForm]    = useState({ name: "", color: COLORS[0], code: "" });

  const openAdd  = () => { setEditing(null); setForm({ name: "", color: COLORS[0], code: "" }); setModal(true); };
  const openEdit = (s) => { setEditing(Number(s.id)); setForm({ name: s.name, color: s.color, code: s.code || "" }); setModal(true); };

  const save = async () => {
    if (!form.name.trim()) { toast("Name required", "error"); return; }
    setSaving(true);
    try {
      editing ? await updateSubject(editing, form) : await addSubject(form);
      setModal(false);
      toast(editing ? "Updated" : "Added");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await deleteSubject(id);
      toast("Deleted");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <div>
      <PageHeader title="Subjects" sub="Manage curriculum subjects" action={<Btn onClick={openAdd}>+ Add Subject</Btn>} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map(s => (
          <div key={s.id} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow group overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-2xl" style={{ background: s.color }} />
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ background: s.color }}>
                  {s.code || s.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">{s.name}</div>
                  {s.code && <div className="text-xs text-gray-400">{s.code}</div>}
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(s)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-800 text-gray-400 hover:text-indigo-600 transition-all">✎</button>
                <button onClick={() => remove(s.id)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-500 transition-all">✕</button>
              </div>
            </div>
          </div>
        ))}
        {!subjects.length && <Empty icon="📚" msg="No subjects yet." />}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Edit Subject" : "Add Subject"}>
        <div className="flex flex-col gap-4">
          <Inp label="Subject Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Mathematics" />
          <Inp label="Short Code" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="MATH" maxLength={6} />
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-8 h-8 rounded-lg transition-all ${form.color === c ? "ring-2 ring-offset-2 ring-gray-400 scale-110" : "hover:scale-105"}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============================================================
// CLASSES PAGE
// ============================================================
export function ClassesPage({ toast }) {
  const { classes, sections, addClass, deleteClass, addSection, deleteSection } = useStore();
  const [classModal,   setClassModal]   = useState(false);
  const [sectionModal, setSectionModal] = useState(false);
  const [selClass,     setSelClass]     = useState(null);
  const [savingClass,  setSavingClass]  = useState(false);
  const [savingSec,    setSavingSec]    = useState(false);
  const [cForm, setCForm] = useState({ name: "" });
  const [sForm, setSForm] = useState({ name: "" });

  const saveClass = async () => {
    if (!cForm.name.trim()) { toast("Required", "error"); return; }
    setSavingClass(true);
    try {
      await addClass(cForm);
      setClassModal(false);
      toast("Class added");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSavingClass(false);
    }
  };

  const saveSection = async () => {
    if (!sForm.name.trim()) { toast("Required", "error"); return; }
    setSavingSec(true);
    try {
      await addSection({ ...sForm, classId: Number(selClass) });
      setSectionModal(false);
      toast("Section added");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSavingSec(false);
    }
  };

  const removeClass = async (id) => {
    try {
      await deleteClass(id);
      toast("Deleted");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const removeSection = async (id) => {
    try {
      await deleteSection(id);
      toast("Removed");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <div>
      <PageHeader title="Classes & Sections" sub="Manage school classes"
        action={<Btn onClick={() => { setCForm({ name: "" }); setClassModal(true); }}>+ Add Class</Btn>} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map(cls => {
          const secs = sections.filter(s => Number(s.classId) === Number(cls.id));
          return (
            <div key={cls.id} className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center font-bold">🏫</div>
                  <div className="font-semibold text-gray-900 dark:text-white">{cls.name}</div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setSelClass(Number(cls.id)); setSForm({ name: "" }); setSectionModal(true); }}
                    className="text-xs px-2 py-1 rounded-lg bg-indigo-50 dark:bg-gray-800 text-indigo-600 font-medium">
                    + Section
                  </button>
                  <button onClick={() => removeClass(cls.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-500 transition-all">✕</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {secs.map(sec => (
                  <div key={sec.id} className="flex items-center gap-1 px-3 py-1 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300">
                    {sec.name}
                    <button onClick={() => removeSection(sec.id)} className="text-gray-300 hover:text-rose-500 ml-1 text-xs">✕</button>
                  </div>
                ))}
                {!secs.length && <span className="text-xs text-gray-400">No sections</span>}
              </div>
            </div>
          );
        })}
        {!classes.length && <Empty icon="🏫" msg="No classes yet." />}
      </div>

      <Modal open={classModal} onClose={() => setClassModal(false)} title="Add Class">
        <div className="flex flex-col gap-4">
          <Inp label="Class Name *" value={cForm.name} onChange={e => setCForm({ name: e.target.value })} placeholder="Class 10" />
          <div className="flex justify-end gap-3">
            <Btn variant="secondary" onClick={() => setClassModal(false)}>Cancel</Btn>
            <Btn onClick={saveClass} disabled={savingClass}>{savingClass ? "Saving..." : "Save"}</Btn>
          </div>
        </div>
      </Modal>

      <Modal open={sectionModal} onClose={() => setSectionModal(false)} title="Add Section">
        <div className="flex flex-col gap-4">
          <Inp label="Section Name *" value={sForm.name} onChange={e => setSForm({ name: e.target.value })} placeholder="A, Science, Commerce..." />
          <div className="flex justify-end gap-3">
            <Btn variant="secondary" onClick={() => setSectionModal(false)}>Cancel</Btn>
            <Btn onClick={saveSection} disabled={savingSec}>{savingSec ? "Saving..." : "Save"}</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}
import { useState } from "react";
import { useStore, fmt12, dur } from "./store";
import { Modal, Inp, Btn, PageHeader } from "./ui";

// ============================================================
// PERIODS PAGE
// ============================================================
export function PeriodsPage({ toast }) {
  const { periods, addPeriod, updatePeriod, deletePeriod } = useStore();
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState({ number: 1, start: "08:00", end: "08:45", label: "" });

  const openAdd  = () => { setEditing(null); setForm({ number: periods.length + 1, start: "08:00", end: "08:45", label: "" }); setModal(true); };
  const openEdit = (p) => { setEditing(Number(p.id)); setForm({ number: p.number, start: p.start, end: p.end, label: p.label || "" }); setModal(true); };

  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.start || !form.end) { toast("Times required", "error"); return; }
    setSaving(true);
    try {
      editing ? await updatePeriod(editing, { ...form, number: Number(form.number) }) : await addPeriod({ ...form, number: Number(form.number) });
      setModal(false);
      toast("Saved");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Periods" sub="Define daily period timings" action={<Btn onClick={openAdd}>+ Add Period</Btn>} />

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        {periods.length ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                {["#","Label","Start","End","Duration",""].map(h => (
                  <th key={h} className="text-left px-5 py-3 font-semibold text-gray-400 text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {periods.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                  <td className="px-5 py-3">
                    <span className="w-7 h-7 flex items-center justify-center rounded-lg bg-indigo-50 dark:bg-gray-800 text-indigo-600 font-bold text-xs">{p.number}</span>
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{p.label || `Period ${p.number}`}</td>
                  <td className="px-5 py-3 text-gray-500">{fmt12(p.start)}</td>
                  <td className="px-5 py-3 text-gray-500">{fmt12(p.end)}</td>
                  <td className="px-5 py-3">
                    <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-medium">{dur(p.start, p.end)} min</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(p)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-800 text-gray-400 hover:text-indigo-600 transition-all">✎</button>
                      <button onClick={async () => { try { await deletePeriod(p.id); toast("Deleted"); } catch(e) { toast(e.message, "error"); } }} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-500 transition-all">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-gray-400">⏰ No periods defined yet.</div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Edit Period" : "Add Period"}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Inp label="Period #" type="number" min="1" value={form.number} onChange={e => setForm(f => ({ ...f, number: +e.target.value }))} />
            <Inp label="Label (optional)" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="e.g. Lunch" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Inp label="Start *" type="time" value={form.start} onChange={e => setForm(f => ({ ...f, start: e.target.value }))} />
            <Inp label="End *"   type="time" value={form.end}   onChange={e => setForm(f => ({ ...f, end:   e.target.value }))} />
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
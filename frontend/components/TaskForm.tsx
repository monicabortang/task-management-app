"use client";

import { useState, type FormEvent } from "react";

import { STATUS_OPTIONS } from "@/lib/status";
import type { Task, TaskInput, TaskStatus, User } from "@/lib/types";

type Props = {
  task: Task | null;
  users: User[];
  onSave: (data: TaskInput) => Promise<void>;
  onClose: () => void;
};

export default function TaskForm({ task, users, onSave, onClose }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [deadline, setDeadline] = useState(task?.deadline ?? "");
  const [assigneeId, setAssigneeId] = useState(
    task ? String(task.assignee.id) : ""
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Judul tidak boleh kosong");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        status,
        deadline,
        assignee_id: Number(assigneeId),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan task");
      setSaving(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900";
  const labelClass = "block text-sm text-slate-700";

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
        onSubmit={handleSubmit}
        className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-lg"
      >
        <h2 id="form-title" className="text-lg font-semibold text-slate-900">
          {task ? "Edit task" : "Tambah task"}
        </h2>
        <label className={labelClass}>
          Judul
          <input
            className={inputClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
            autoFocus
          />
        </label>
        <label className={labelClass}>
          Deskripsi
          <textarea
            className={inputClass}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Status
            <select
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Deadline
            <input
              className={inputClass}
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </label>
        </div>
        <label className={labelClass}>
          Assignee
          <select
            className={inputClass}
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            required
          >
            <option value="">Pilih assignee</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md border border-slate-300 px-4 py-2 text-slate-700"
          >
            Batal
          </button>
          <button
            disabled={saving}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
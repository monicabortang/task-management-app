"use client";

import { useEffect, useState } from "react";

import ChatBox from "@/components/ChatBox";
import TaskForm from "@/components/TaskForm";
import TaskTable from "@/components/TaskTable";
import { api, clearToken } from "@/lib/api";
import type { Task, TaskInput, TaskStatus, User } from "@/lib/types";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  useEffect(() => {
    Promise.all([api.listTasks(), api.listUsers()])
      .then(([taskList, userList]) => {
        setTasks(taskList);
        setUsers(userList);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  function openForm(task: Task | null) {
    setEditing(task);
    setFormOpen(true);
  }

  async function handleSave(data: TaskInput) {
    if (editing) {
      await api.updateTask(editing.id, data);
    } else {
      await api.createTask(data);
    }
    setTasks(await api.listTasks());
    setFormOpen(false);
  }

  async function runAction(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      setTasks(await api.listTasks());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    }
  }

  function handleStatusChange(task: Task, status: TaskStatus) {
    runAction(() => api.updateStatus(task.id, status));
  }

  function handleDelete(task: Task) {
    if (window.confirm(`Hapus task "${task.title}"?`)) {
      runAction(() => api.deleteTask(task.id));
    }
  }

  function handleLogout() {
    clearToken();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- muat ulang penuh agar state sesi lama terhapus
    window.location.assign("/login");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">Daftar Task</h1>
          <div className="flex gap-2">
            <button
              onClick={() => openForm(null)}
              disabled={tasks === null}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Tambah task
            </button>
            <button
              onClick={handleLogout}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-700"
            >
              Keluar
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">
            {error}
          </p>
        )}
        {tasks === null && !error && <p className="text-slate-600">Memuat...</p>}
        {tasks?.length === 0 && (
          <p className="rounded-lg bg-white p-8 text-center text-slate-600 shadow">
            Belum ada task. Klik &quot;Tambah task&quot; untuk membuat yang pertama.
          </p>
        )}
        {tasks && tasks.length > 0 && (
          <TaskTable
            tasks={tasks}
            onStatusChange={handleStatusChange}
            onEdit={openForm}
            onDelete={handleDelete}
          />
        )}

        <ChatBox />
      </div>

      {formOpen && (
        <TaskForm
          task={editing}
          users={users}
          onSave={handleSave}
          onClose={() => setFormOpen(false)}
        />
      )}
    </main>
  );
}
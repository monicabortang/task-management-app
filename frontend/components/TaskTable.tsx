import { STATUS_OPTIONS } from "@/lib/status";
import type { Task, TaskStatus } from "@/lib/types";

type Props = {
  tasks: Task[];
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

const STATUS_COLOR: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-800",
  in_progress: "bg-amber-100 text-amber-900",
  done: "bg-green-100 text-green-900",
};

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export default function TaskTable({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto rounded-lg bg-white shadow">
      <table className="w-full min-w-[640px] text-left text-sm text-slate-800">
        <thead className="border-b border-slate-200 text-slate-600">
          <tr>
            <th className="p-4 font-medium">Task</th>
            <th className="p-4 font-medium">Assignee</th>
            <th className="p-4 font-medium">Deadline</th>
            <th className="p-4 font-medium">Status</th>
            <th className="p-4 font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b border-slate-100 align-top">
              <td className="max-w-xs break-words p-4">
                <p className="font-medium">{task.title}</p>
                {task.description && (
                  <p className="mt-1 text-slate-500">{task.description}</p>
                )}
              </td>
              <td className="p-4">{task.assignee.name}</td>
              <td className="p-4">{formatDate(task.deadline)}</td>
              <td className="p-4">
                <select
                  aria-label={`Status ${task.title}`}
                  value={task.status}
                  onChange={(e) =>
                    onStatusChange(task, e.target.value as TaskStatus)
                  }
                  className={`rounded-md px-2 py-1 ${STATUS_COLOR[task.status]}`}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </td>
              <td className="space-x-3 whitespace-nowrap p-4">
                <button
                  onClick={() => onEdit(task)}
                  className="text-blue-700 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(task)}
                  className="text-red-700 hover:underline"
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
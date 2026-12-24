import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Columns3,
  List,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import api from '../services/api';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TaskModal } from '../components/tasks/TaskModal';
import { TaskListView } from '../components/tasks/TaskListView';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';

export function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [view, setView] = useState('board');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [projData, taskData] = await Promise.all([
        projectService.getById(id),
        taskService.getAll({
          project: id,
          limit: 100,
          ...(taskSearch ? { search: taskSearch } : {}),
        }),
      ]);
      setProject(projData);
      setTasks(taskData.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id, taskSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const canManage =
    project && (user?.role === 'ADMIN' || project.owner?._id === user?._id);

  useEffect(() => {
    if (!canManage) return;
    api
      .get('/users', { params: { limit: 100 } })
      .then((res) => setAllUsers(res.data.data.items || []))
      .catch(() => {});
  }, [canManage]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;
    try {
      setActionLoading(true);
      setError('');
      const updated = await projectService.addMember(id, selectedUserId);
      setProject(updated);
      setSelectedUserId('');
    } catch (err) {
      setError(err.message || 'Failed to add member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      setActionLoading(true);
      setError('');
      const updated = await projectService.removeMember(id, memberId);
      setProject(updated);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to remove member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await taskService.update(editingTask._id, payload);
    } else {
      await taskService.create(payload);
    }
    await loadData();
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const updated = await taskService.updateStatus(taskId, status);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      if (selectedTask?._id === taskId) setSelectedTask(updated);
      const refreshedProject = await projectService.getById(id);
      setProject(refreshedProject);
    } catch (err) {
      setError(err.message || 'Failed to update task status');
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTask) return;
    try {
      setActionLoading(true);
      await taskService.remove(deletingTask._id);
      setDeletingTask(null);
      setSelectedTask(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !project) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <Alert type="error" message={error || 'Project not found'} />
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-indigo-600">
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const memberIds = new Set(project.members.map((m) => m._id));
  const availableUsers = allUsers.filter((u) => !memberIds.has(u._id));

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>

      <Alert type="error" message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{project.name}</h1>
              <Badge value={project.status} />
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              {project.description || 'No project description provided.'}
            </p>
          </div>

          <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1 shrink-0">
            <p>
              <span className="font-medium text-slate-800 dark:text-slate-200">Manager:</span>{' '}
              {project.owner?.name}
            </p>
            {project.startDate && (
              <p className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Start: {new Date(project.startDate).toLocaleDateString()}
              </p>
            )}
            {project.deadline && (
              <p className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Deadline: {new Date(project.deadline).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>
              Completion Progress ({project.completedTasks} of {project.totalTasks} tasks)
            </span>
            <span className="font-semibold text-slate-800">{project.progress}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Team Members ({project.members.length})
            </h2>
          </div>

          {canManage && availableUsers.length > 0 && (
            <form onSubmit={handleAddMember} className="flex items-center gap-2">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                aria-label="Select user to add"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">Add existing user...</option>
                {availableUsers.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
              <Button type="submit" size="sm" loading={actionLoading} disabled={!selectedUserId}>
                <UserPlus className="w-3.5 h-3.5" />
                Add
              </Button>
            </form>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {project.members.map((m) => {
            const isOwner = m._id === project.owner?._id;
            return (
              <div
                key={m._id}
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {m.name} {isOwner && <span className="text-xs text-indigo-600 dark:text-indigo-400">(Owner)</span>}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{m.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge value={m.role} />
                  {canManage && !isOwner && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(m._id)}
                      disabled={actionLoading}
                      aria-label={`Remove ${m.name}`}
                      className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Project Tasks ({tasks.length})
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Search tasks..."
                className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => setView('board')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${
                  view === 'board'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${
                  view === 'list'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
            </div>

            {canManage && (
              <Button
                size="sm"
                onClick={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                New Task
              </Button>
            )}
          </div>
        </div>

        {view === 'board' ? (
          <KanbanBoard
            tasks={tasks}
            onSelect={(t) => setSelectedTask(t)}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <TaskListView
            tasks={tasks}
            onSelect={(t) => setSelectedTask(t)}
            onStatusChange={handleStatusChange}
            canManage={canManage}
            onEdit={(t) => {
              setEditingTask(t);
              setTaskModalOpen(true);
            }}
            onDelete={(t) => setDeletingTask(t)}
          />
        )}
      </div>

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        projectId={id}
        members={project.members}
        initialTask={editingTask}
      />

      <TaskDetailModal
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
        canManage={canManage}
        onEdit={(t) => {
          setSelectedTask(null);
          setEditingTask(t);
          setTaskModalOpen(true);
        }}
        onDelete={(t) => setDeletingTask(t)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteTask}
        loading={actionLoading}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"?`}
      />
    </div>
  );
}

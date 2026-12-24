import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, UserPlus, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import api from '../services/api';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';

export function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const loadProject = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await projectService.getById(id);
      setProject(data);
    } catch (err) {
      setError(err.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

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
    } catch (err) {
      setError(err.message || 'Failed to remove member');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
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

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
              <Badge value={project.status} />
            </div>
            <p className="mt-2 text-sm text-slate-600 max-w-3xl">
              {project.description || 'No project description provided.'}
            </p>
          </div>

          <div className="text-sm text-slate-600 space-y-1 shrink-0">
            <p>
              <span className="font-medium text-slate-800">Manager:</span> {project.owner?.name}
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

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Team Members ({project.members.length})
            </h2>
          </div>

          {canManage && availableUsers.length > 0 && (
            <form onSubmit={handleAddMember} className="flex items-center gap-2">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                aria-label="Select user to add"
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50/50"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {m.name} {isOwner && <span className="text-xs text-indigo-600">(Owner)</span>}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{m.email}</p>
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
    </div>
  );
}

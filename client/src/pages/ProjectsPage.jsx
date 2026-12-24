import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FolderKanban, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ProjectModal } from '../components/projects/ProjectModal';

export function ProjectsPage() {
  const { user } = useAuth();
  const canCreate = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await projectService.getAll({
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setProjects(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleSave = async (payload) => {
    if (editingProject) {
      await projectService.update(editingProject._id, payload);
    } else {
      await projectService.create(payload);
    }
    await loadProjects();
  };

  const handleDelete = async () => {
    if (!deletingProject) return;
    try {
      setDeleting(true);
      await projectService.remove(deletingProject._id);
      setDeletingProject(null);
      await loadProjects();
    } catch (err) {
      setError(err.message || 'Failed to delete project');
      setDeletingProject(null);
    } finally {
      setDeleting(false);
    }
  };

  const canManageProject = (project) =>
    user?.role === 'ADMIN' || project.owner?._id === user?._id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Organize team initiatives, track progress, and manage project members.
          </p>
        </div>
        {canCreate && (
          <Button
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      <Alert type="error" message={error} />

      {loading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={
            canCreate
              ? 'Create your first project to start assigning tasks and collaborating.'
              : 'You have not been added to any projects yet.'
          }
          action={
            canCreate && (
              <Button
                onClick={() => {
                  setEditingProject(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                Create Project
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project._id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between hover:border-indigo-200 dark:hover:border-indigo-700 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <Link
                    to={`/projects/${project._id}`}
                    className="text-base font-semibold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1"
                  >
                    {project.name}
                  </Link>
                  <Badge value={project.status} />
                </div>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[2.5rem]">
                  {project.description || 'No description provided.'}
                </p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span>
                      Progress ({project.completedTasks}/{project.totalTasks} tasks)
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1" title="Team members">
                    <Users className="w-3.5 h-3.5" />
                    {project.members?.length || 0}
                  </span>
                  {project.deadline && (
                    <span className="inline-flex items-center gap-1" title="Deadline">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(project.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Link
                    to={`/projects/${project._id}`}
                    className="px-2.5 py-1 rounded-md font-medium text-indigo-600 hover:bg-indigo-50"
                  >
                    Open
                  </Link>
                  {canManageProject(project) && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(project);
                          setModalOpen(true);
                        }}
                        aria-label={`Edit ${project.name}`}
                        className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProject(project)}
                        aria-label={`Delete ${project.name}`}
                        className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialProject={editingProject}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Project"
        message={`Are you sure you want to delete "${deletingProject?.name}"? All tasks, comments, and activity logs in this project will be permanently removed.`}
      />
    </div>
  );
}

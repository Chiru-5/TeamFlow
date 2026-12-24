import React, { useCallback, useEffect, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { commentService } from '../../services/commentService';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';

export function TaskComments({ taskId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadComments = useCallback(async () => {
    if (!taskId) return;
    try {
      setLoading(true);
      const data = await commentService.getByTask(taskId, { limit: 50 });
      setComments(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      setSubmitting(true);
      setError('');
      const created = await commentService.create(taskId, content.trim());
      setComments((prev) => [created, ...prev]);
      setContent('');
    } catch (err) {
      setError(err.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentService.remove(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setError(err.message || 'Failed to delete comment');
    }
  };

  return (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Discussion ({comments.length})
      </h3>

      <Alert type="error" message={error} />

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
        <Button type="submit" size="sm" loading={submitting} disabled={!content.trim()}>
          <Send className="w-3.5 h-3.5" />
          Post
        </Button>
      </form>

      {loading ? (
        <p className="text-xs text-slate-400">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-400 py-2">No comments yet. Start the conversation.</p>
      ) : (
        <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {comments.map((comment) => {
            const canDelete =
              user?.role === 'ADMIN' || comment.author?._id === user?._id;
            return (
              <li
                key={comment._id}
                className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-900 dark:text-slate-100 text-xs">
                    {comment.author?.name || 'User'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment._id)}
                        aria-label="Delete comment"
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

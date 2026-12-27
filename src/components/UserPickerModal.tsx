import React, { useMemo, useState } from 'react';
import { X, Search, UserPlus, Check, Trash2, User } from 'lucide-react';
import { useTypingStore } from '../hooks/useTypingStore';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function UserPickerModal() {
  const {
    users,
    activeUserId,
    userPickerOpen,
    setUserPickerOpen,
    switchUser,
    createUser,
    deleteUser,
  } = useTypingStore();

  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...users].sort((a, b) => {
      if (a.id === activeUserId) return -1;
      if (b.id === activeUserId) return 1;
      return b.lastActiveAt.localeCompare(a.lastActiveAt);
    });
    if (!q) return sorted;
    return sorted.filter((u) => u.username.toLowerCase().includes(q));
  }, [users, query, activeUserId]);

  if (!userPickerOpen) return null;

  const exactMatchExists = query.trim().length > 0 && users.some((u) => u.username.toLowerCase() === query.trim().toLowerCase());

  const handleClose = () => {
    setUserPickerOpen(false);
    setError(null);
    setConfirmDeleteId(null);
    setShowCreateForm(false);
    setQuery('');
    setNewName('');
  };

  const handleSelect = (userId: string) => {
    switchUser(userId);
    handleClose();
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = newName.trim();
    const res = createUser(candidate);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    handleClose();
  };

  const openCreateWithPrefill = (prefill = '') => {
    setNewName(prefill);
    setError(null);
    setShowCreateForm(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-picker-title"
    >
      <div
        className="fixed inset-0 bg-[#101828]/50 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#7657F6]/15 text-[#7657F6] flex items-center justify-center">
              <User className="w-4 h-4" />
            </span>
            <div>
              <h2 id="user-picker-title" className="text-base font-display font-bold text-[#101828] dark:text-white">
                Select User Name
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a learner profile or create a new one
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close user picker"
            className="p-2 rounded-xl text-slate-400 hover:text-[#101828] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 pt-4 pb-2">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              autoFocus={!showCreateForm}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setError(null);
              }}
              placeholder="Search user name..."
              className="flex-1 bg-transparent text-sm text-[#101828] dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* User List */}
        <div className="px-6 py-2 max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredUsers.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No user name matches &ldquo;{query.trim()}&rdquo;.
              </p>
              {query.trim().length > 0 && !exactMatchExists && (
                <button
                  type="button"
                  onClick={() => openCreateWithPrefill(query.trim())}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-xs font-semibold transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create &ldquo;{query.trim()}&rdquo;</span>
                </button>
              )}
            </div>
          ) : (
            filteredUsers.map((entry) => {
              const isActive = entry.id === activeUserId;
              const isConfirmingDelete = confirmDeleteId === entry.id;

              return (
                <div
                  key={entry.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleSelect(entry.id)}
                    className="flex-1 flex items-center gap-3 text-left rounded-xl px-2 py-1.5 -mx-2 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors min-w-0"
                  >
                    <span
                      className={`w-9 h-9 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-[#7657F6] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {getInitials(entry.username)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#101828] dark:text-white truncate">
                          {entry.username}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] dark:text-[#4ADE80] shrink-0">
                            <Check className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Last active {new Date(entry.lastActiveAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </button>

                  {users.length > 1 && (
                    isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            deleteUser(entry.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#EF4444] text-white text-[11px] font-semibold"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg text-[11px] text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Remove ${entry.username}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Create New User Section */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {!showCreateForm ? (
            <button
              type="button"
              onClick={() => openCreateWithPrefill(query.trim() && !exactMatchExists ? query.trim() : '')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create new username</span>
            </button>
          ) : (
            <form onSubmit={handleCreateSubmit} className="space-y-2.5">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                New username
              </label>
              <div className="flex gap-2">
                <input
                  autoFocus
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    setError(null);
                  }}
                  maxLength={30}
                  placeholder="e.g. Alex Chen"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#101828] dark:text-white focus:outline-none focus:border-[#7657F6]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Add & Select
                </button>
              </div>
              {error && <p className="text-xs font-medium text-[#EF4444]">{error}</p>}
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setError(null);
                }}
                className="text-xs text-slate-500 hover:text-[#101828] dark:hover:text-white"
              >
                Cancel
              </button>
            </form>
          )}
          <p className="text-[11px] text-slate-400 text-center">
            Profiles and progress are saved locally in this browser.
          </p>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Download,
  Upload,
  Trash2,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useTypingStore } from '../hooks/useTypingStore';
import { exportProgressJson, parseImportedProgress } from '../utils/storage';

export function SettingsPage() {
  const {
    progress,
    updateSettings,
    setProfileName,
    resetAllProgress,
    importProgressData,
    showToast,
    users,
    setUserPickerOpen,
  } = useTypingStore();

  const [nameInput, setNameInput] = useState(progress.profileName);

  useEffect(() => {
    setNameInput(progress.profileName);
  }, [progress.profileName]);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const s = progress.settings;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileName(nameInput);
    showToast('Profile updated', `Display name set to ${nameInput.trim() || 'Learner'}.`, 'success');
  };

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typenova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded', 'Your progress was exported as JSON.', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedProgress(text);
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      importProgressData(parsed.data);
      setNameInput(parsed.data.profileName);
    };
    reader.onerror = () => {
      setImportError('Failed to read the selected file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-pop-in max-w-3xl">
      <div className="space-y-1">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Preferences & Local Data</div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#101828] dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Customize your typing workspace. All settings and progress stay saved locally in your browser.
        </p>
      </div>

      {/* Profile */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">Learner Profile</h2>
          <button
            type="button"
            onClick={() => setUserPickerOpen(true)}
            className="text-xs font-semibold text-[#7657F6] hover:underline"
          >
            Switch or create username ({users.length} saved)
          </button>
        </div>
        <form onSubmit={handleSaveProfile} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={30}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#7657F6]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7657F6] hover:bg-[#6443EE] text-white text-sm font-semibold whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>Save name</span>
          </button>
        </form>
      </section>

      {/* Appearance & Audio */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">Appearance & Sound</h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#101828] dark:text-white">Color theme</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark workspaces</div>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                s.theme === 'light' ? 'bg-white text-[#101828] shadow-xs' : 'text-slate-500'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                s.theme === 'dark' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-500'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        <ToggleRow
          title="Sound effects"
          description="Play gentle chimes when finishing lessons or unlocking badges"
          checked={s.soundEffects}
          onChange={(v) => updateSettings({ soundEffects: v })}
        />
        <ToggleRow
          title="Keyboard click sounds"
          description="Synthesized soft click sound on every keystroke"
          checked={s.keyboardSounds}
          onChange={(v) => updateSettings({ keyboardSounds: v })}
        />
        <ToggleRow
          title="Show virtual keyboard"
          description="Highlight the next key and finger placement during practice"
          checked={s.showVirtualKeyboard}
          onChange={(v) => updateSettings({ showVirtualKeyboard: v })}
        />
        <ToggleRow
          title="Show hand position guide"
          description="Display left and right hand illustration beneath the keyboard"
          checked={s.showHandGuide}
          onChange={(v) => updateSettings({ showHandGuide: v })}
        />
      </section>

      {/* Typing Preferences */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">Typing Preferences</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Typing font size</label>
            <select
              value={s.fontSize}
              onChange={(e) => updateSettings({ fontSize: e.target.value as 'small' | 'medium' | 'large' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="small">Small</option>
              <option value="medium">Medium (Default)</option>
              <option value="large">Large (Easy reading)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Default difficulty</label>
            <select
              value={s.difficulty}
              onChange={(e) => updateSettings({ difficulty: e.target.value as 'easy' | 'medium' | 'hard' | 'expert' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Default test duration</label>
            <select
              value={s.defaultTestDuration}
              onChange={(e) => updateSettings({ defaultTestDuration: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>1 minute</option>
              <option value={120}>2 minutes</option>
              <option value={300}>5 minutes</option>
              <option value={600}>10 minutes</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Language preference</label>
            <select
              value={s.language}
              onChange={(e) => updateSettings({ language: e.target.value as 'en-US' | 'en-GB' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Daily practice goal (minutes)</label>
            <input
              type="number"
              min={5}
              max={120}
              value={s.dailyGoalMinutes}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val)) updateSettings({ dailyGoalMinutes: Math.max(5, Math.min(120, Math.round(val))) });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Daily accuracy target (%)</label>
            <input
              type="number"
              min={80}
              max={100}
              value={s.targetAccuracy}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val)) updateSettings({ targetAccuracy: Math.max(80, Math.min(100, Math.round(val))) });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* Backup & Reset */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-display font-bold text-[#101828] dark:text-white">
            Backup & Local Storage
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Progress is stored only inside this browser. Export a JSON backup anytime to move it to another device.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-[#EF4444] hover:bg-red-100 dark:hover:bg-red-950/50 text-sm font-medium transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset progress</span>
          </button>
        </div>

        {importError && (
          <p className="text-xs font-medium text-[#EF4444]">{importError}</p>
        )}
      </section>

      {/* Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="fixed inset-0 bg-[#101828]/50 backdrop-blur-xs"
            onClick={() => setConfirmResetOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-pop-in">
            <div className="flex items-center gap-3 text-[#EF4444]">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-display font-bold text-[#101828] dark:text-white">
                Reset all progress?
              </h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              This will permanently clear your completed lessons, test history, streaks, badges, and XP from this browser. Consider exporting a JSON backup first.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#EF4444] hover:bg-red-600 text-white text-sm font-semibold"
              >
                Yes, reset everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium text-[#101828] dark:text-white">{title}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-[#7657F6]' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

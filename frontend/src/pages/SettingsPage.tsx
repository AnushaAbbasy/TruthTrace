import React, { useState } from 'react';
import { Monitor, Moon, Save, Sun } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ThemePreference } from '../hooks/useTheme';
import { API_BASE_URL, USE_MOCK_DATA } from '../services/api';

export function SettingsPage() {
  const {
    userProfile,
    updateUserProfile,
    notificationPrefs,
    updateNotificationPrefs,
    theme,
    setTheme,
    pushToast,
  } = useAppContext();

  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [role, setRole] = useState(userProfile.role);
  const [organization, setOrganization] = useState(userProfile.organization);
  const [avatarError, setAvatarError] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      pushToast({
        type: 'error',
        title: 'Missing required fields',
        description: 'Name and email cannot be empty.',
      });
      return;
    }
    updateUserProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      organization: organization.trim(),
    });
  };

  const themeOptions: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  const initials = userProfile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your profile, notification preferences, account configuration, and interface theme.
        </p>
      </div>

      {/* User profile */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center border-b border-slate-100 dark:border-slate-800 pb-5">
          {!avatarError ? (
            <img
              src={userProfile.avatarUrl}
              alt={userProfile.name}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="h-16 w-16 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-lg font-semibold text-white dark:bg-blue-600">
              {initials}
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Profile Information
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Update how your name and role appear across reports and workspace menus.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label htmlFor="profile-role" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Role
            </label>
            <input
              id="profile-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
          <div>
            <label htmlFor="profile-org" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Organization
            </label>
            <input
              id="profile-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        </div>
      </form>

      {/* Theme preference */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Theme Preference
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Choose how TruthTrace appears on this device.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3 max-w-md">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTheme(opt.value)}
                className={`flex flex-col items-center justify-center gap-2 rounded-lg border px-4 py-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Notification preferences */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Notification Preferences
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Select which review monitoring alerts you want to receive.
        </p>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {[
            {
              key: 'analysisComplete' as const,
              title: 'Analysis completed',
              desc: 'Notify when an uploaded CSV review batch finishes processing.',
            },
            {
              key: 'suspiciousSpikeAlert' as const,
              title: 'Suspicious review spike alerts',
              desc: 'Notify when potentially suspicious reviews exceed 5% for a product.',
            },
            {
              key: 'weeklyDigest' as const,
              title: 'Weekly reliability digest',
              desc: 'Summary of sentiment shifts and top customer complaints each week.',
            },
            {
              key: 'reportExportReady' as const,
              title: 'Report export ready',
              desc: 'Notify when scheduled PDF reports are prepared for download.',
            },
          ].map((item) => {
            const enabled = notificationPrefs[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => updateNotificationPrefs({ [item.key]: !enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Account & backend readiness */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Account Settings & Data Connection
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Prepared for future Python FastAPI and MySQL integration via REST endpoints.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-4">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Current Data Mode</p>
            <p className="mt-1 font-medium text-slate-900 dark:text-white">
              {USE_MOCK_DATA ? 'Frontend demonstration dataset' : 'Connected REST API'}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Configured API Base URL</p>
            <p className="mt-1 font-mono text-slate-800 dark:text-slate-200 break-all">
              {API_BASE_URL}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

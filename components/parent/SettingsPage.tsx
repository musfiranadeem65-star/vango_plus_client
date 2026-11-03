"use client";

import { useEffect, useState } from "react";
import { Bell, KeyRound, Save, UserCircle2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { PARENT_PROFILE } from "@/lib/parent/constants";
import {
  getNotificationPreferences,
  getUserProfile,
  updateNotificationPreferences,
  updateUserProfile,
} from "@/services/userService";
import { changeUserPassword } from "@/services/settingService";

interface ToggleSetting {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const userId = Number(user?.id);
  const [profileName, setProfileName] = useState(
    user?.name ?? PARENT_PROFILE.name
  );
  const [profileEmail, setProfileEmail] = useState(user?.email ?? "");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileStatus, setProfileStatus] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [notifications, setNotifications] = useState<ToggleSetting[]>([
    {
      id: "email",
      label: "Email Alerts",
      description: "Daily summaries and billing receipts via email.",
      enabled: true,
    },
    {
      id: "sms",
      label: "SMS Alerts",
      description: "Text messages for critical route changes only.",
      enabled: false,
    },
  ]);
  const [notificationStatus, setNotificationStatus] = useState<string | null>(null);
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(userId) || userId <= 0) return;

    let active = true;

    async function loadSettings() {
      try {
        const [profile, preferences] = await Promise.all([
          getUserProfile(userId),
          getNotificationPreferences(userId),
        ]);

        if (!active) return;

        setProfileName(profile.name ?? "");
        setProfileEmail(profile.email ?? "");
        setProfilePhone(profile.phone ?? "");
        setNotifications([
          {
            id: "email",
            label: "Email Alerts",
            description: "Daily summaries and billing receipts via email.",
            enabled: Boolean(preferences.emailAlerts),
          },
          {
            id: "sms",
            label: "SMS Alerts",
            description: "Text messages for critical route changes only.",
            enabled: Boolean(preferences.smsAlerts),
          },
        ]);
      } catch (error) {
        if (active) {
          setProfileStatus(
            error instanceof Error
              ? error.message
              : "Unable to load settings."
          );
        }
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, [userId]);

  async function handleSaveProfile() {
    if (!Number.isFinite(userId) || userId <= 0) {
      setProfileStatus("Unable to determine your account.");
      return;
    }

    setProfileStatus(null);
    setIsSavingProfile(true);

    try {
      const profile = await updateUserProfile(userId, {
        name: profileName.trim(),
        email: profileEmail.trim(),
        phone: profilePhone.trim(),
      });

      setProfileName(profile.name ?? "");
      setProfileEmail(profile.email ?? "");
      setProfilePhone(profile.phone ?? "");
      setProfileStatus("Profile saved successfully.");
    } catch (error) {
      setProfileStatus(
        error instanceof Error ? error.message : "Unable to save your profile."
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function toggle(id: string) {
    if (!Number.isFinite(userId) || userId <= 0 || isSavingNotifications) return;

    const previousNotifications = notifications;
    const nextNotifications = notifications.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item
    );
    const emailAlerts = nextNotifications.find((item) => item.id === "email")?.enabled ?? false;
    const smsAlerts = nextNotifications.find((item) => item.id === "sms")?.enabled ?? false;

    setNotifications(nextNotifications);
    setNotificationStatus(null);
    setIsSavingNotifications(true);

    try {
      const preferences = await updateNotificationPreferences(userId, {
        emailAlerts,
        smsAlerts,
      });

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          enabled: item.id === "email"
            ? Boolean(preferences.emailAlerts)
            : Boolean(preferences.smsAlerts),
        }))
      );
    } catch (error) {
      setNotifications(previousNotifications);
      setNotificationStatus(
        error instanceof Error
          ? error.message
          : "Unable to save notification preferences."
      );
    } finally {
      setIsSavingNotifications(false);
    }
  }

  async function handleChangePassword() {
    if (!user?.email) {
      setPasswordStatus("Unable to determine your account email.");
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus("New passwords do not match.");
      return;
    }

    setPasswordStatus(null);
    setIsSavingPassword(true);

    try {
      await changeUserPassword({
        email: user.email,
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus("Password updated successfully.");
    } catch (error) {
      setPasswordStatus(
        error instanceof Error
          ? error.message
          : "Unable to change password."
      );
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-6">
      <section>
        <h1 className="text-2xl font-bold text-foreground md:text-[32px] md:leading-10">
          Settings
        </h1>
        <p className="mt-1 font-[family-name:var(--font-inter)] text-sm font-medium text-on-surface-variant">
          Manage your profile, notifications and account security.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <UserCircle2 size={18} className="text-primary" />
          Profile Information
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="font-[family-name:var(--font-inter)] text-sm font-semibold text-foreground">
              Full Name
            </label>
            <input
              type="text"
              value={profileName}
              onChange={(event) => setProfileName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="font-[family-name:var(--font-inter)] text-sm font-semibold text-foreground">
              Email Address
            </label>
            <input
              type="email"
              value={profileEmail}
              onChange={(event) => setProfileEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="font-[family-name:var(--font-inter)] text-sm font-semibold text-foreground">
              Phone Number
            </label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(event) => setProfilePhone(event.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={isSavingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-container"
          >
            <Save size={16} />
            {isSavingProfile ? "Saving..." : "Save Changes"}
          </button>
        </div>
        {profileStatus ? (
          <p className="mt-3 text-right text-sm font-medium text-on-surface-variant">
            {profileStatus}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <Bell size={18} className="text-primary" />
          Notification Preferences
        </h2>
        <ul className="mt-5 flex flex-col divide-y divide-border">
          {notifications.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="mt-0.5 font-[family-name:var(--font-inter)] text-xs font-medium text-on-surface-variant">
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={item.enabled}
                onClick={() => void toggle(item.id)}
                disabled={isSavingNotifications}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                  item.enabled ? "bg-primary" : "bg-surface-container-high"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    item.enabled ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>
        {notificationStatus ? (
          <p className="mt-3 text-sm font-medium text-red-700">
            {notificationStatus}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <KeyRound size={18} className="text-primary" />
          Change Password
        </h2>
        <div className="mt-5 flex flex-col gap-4">
          <div>
            <label className="font-[family-name:var(--font-inter)] text-sm font-semibold text-foreground">
              Current Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-[family-name:var(--font-inter)] text-sm font-semibold text-foreground">
                New Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="font-[family-name:var(--font-inter)] text-sm font-semibold text-foreground">
                Confirm New Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleChangePassword}
            disabled={isSavingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-container"
          >
            <Save size={16} />
            {isSavingPassword ? "Updating..." : "Update Password"}
          </button>
        </div>
        {passwordStatus ? (
          <p className="mt-3 text-right text-sm font-medium text-on-surface-variant">
            {passwordStatus}
          </p>
        ) : null}
      </section>
    </div>
  );
}

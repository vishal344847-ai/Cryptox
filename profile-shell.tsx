"use client";

import { FormEvent, useEffect, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { LogoutButton } from "@/components/logout-button";
import { readSession, updateStoredUser } from "@/lib/auth-storage";
import { apiRequest } from "@/lib/api";

export function ProfileShell() {
  const [session, setSession] = useState<ReturnType<typeof readSession>>(null);
  const [isReady, setIsReady] = useState(false);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [withdrawalLock, setWithdrawalLock] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [demoOtpCode, setDemoOtpCode] = useState("");
  const [sessions, setSessions] = useState<
    Array<{
      token: string;
      deviceLabel: string;
      createdAt: string;
      lastSeenAt: string;
      expiresAt: string;
    }>
  >([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [withdrawalPin, setWithdrawalPin] = useState("");
  const [confirmWithdrawalPin, setConfirmWithdrawalPin] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const [securityError, setSecurityError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const user = session?.user ?? null;

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const currentSession = readSession();
      setSession(currentSession);
      setFullName(currentSession?.user.fullName || "");
      setMobile(currentSession?.user.mobile || "");
      setTwoFactorEnabled(Boolean(currentSession?.user.securitySettings?.twoFactorEnabled));
      setLoginAlerts(currentSession?.user.securitySettings?.loginAlerts !== false);
      setWithdrawalLock(Boolean(currentSession?.user.securitySettings?.withdrawalLock));
      setIsReady(true);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      setError("No active user session found.");
      return;
    }

    setMessage("");
    setError("");

    try {
      const result = await apiRequest(`/api/users/${user.id}/profile`, {
        method: "PATCH",
        body: {
          fullName,
          mobile,
        },
      });

      updateStoredUser(result.user);
      setSession((currentSession) =>
        currentSession
          ? {
              ...currentSession,
              user: result.user,
            }
          : currentSession
      );
      setMessage("Profile updated successfully.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Profile could not be updated."
      );
    }
  }

  async function handleRequestOtp() {
    if (!user) {
      setSecurityError("No active user session found.");
      return;
    }

    setSecurityMessage("");
    setSecurityError("");

    try {
      const result = await apiRequest(`/api/users/${user.id}/security/otp/request`, {
        method: "POST",
      });
      setDemoOtpCode(result.demoCode || "");
      setSecurityMessage("Security OTP generated. Demo code is shown for local testing.");
    } catch (requestError) {
      setSecurityError(
        requestError instanceof Error
          ? requestError.message
          : "OTP request failed."
      );
    }
  }

  async function handleVerifyOtp() {
    if (!user) {
      setSecurityError("No active user session found.");
      return;
    }

    setSecurityMessage("");
    setSecurityError("");

    try {
      const result = await apiRequest(`/api/users/${user.id}/security/otp/verify`, {
        method: "POST",
        body: { otpCode },
      });
      updateStoredUser(result.user);
      setSession((currentSession) =>
        currentSession
          ? { ...currentSession, user: result.user }
          : currentSession
      );
      setOtpCode("");
      setSecurityMessage("OTP verified successfully.");
    } catch (requestError) {
      setSecurityError(
        requestError instanceof Error
          ? requestError.message
          : "OTP verification failed."
      );
    }
  }

  async function handleSaveSecurity() {
    if (!user) {
      setSecurityError("No active user session found.");
      return;
    }

    setSecurityMessage("");
    setSecurityError("");

    try {
      const result = await apiRequest(`/api/users/${user.id}/security`, {
        method: "PATCH",
        body: {
          twoFactorEnabled,
          loginAlerts,
          withdrawalLock,
        },
      });

      updateStoredUser(result.user);
      setSession((currentSession) =>
        currentSession
          ? { ...currentSession, user: result.user }
          : currentSession
      );
      setSecurityMessage("Security settings updated successfully.");
    } catch (requestError) {
      setSecurityError(
        requestError instanceof Error
          ? requestError.message
          : "Security settings could not be updated."
      );
    }
  }

  async function refreshSessions() {
    if (!user) {
      return;
    }

    try {
      const result = await apiRequest(`/api/users/${user.id}/sessions`);
      setSessions(result.sessions || []);
    } catch {
      setSessions([]);
    }
  }

  async function handleRevokeSession(sessionToken: string) {
    setSecurityMessage("");
    setSecurityError("");

    try {
      await apiRequest(`/api/sessions/${sessionToken}/revoke`, {
        method: "PATCH",
      });
      await refreshSessions();
      setSecurityMessage("Session revoked successfully.");
    } catch (requestError) {
      setSecurityError(
        requestError instanceof Error
          ? requestError.message
          : "Session could not be revoked."
      );
    }
  }

  async function handlePasswordChange() {
    if (!user) {
      return;
    }

    setSecurityMessage("");
    setSecurityError("");

    try {
      const result = await apiRequest(`/api/users/${user.id}/password`, {
        method: "POST",
        body: {
          currentPassword,
          newPassword,
        },
      });
      updateStoredUser(result.user);
      setCurrentPassword("");
      setNewPassword("");
      setSecurityMessage("Password changed successfully.");
    } catch (requestError) {
      setSecurityError(
        requestError instanceof Error
          ? requestError.message
          : "Password change failed."
      );
    }
  }

  async function handleWithdrawalPinUpdate(disable = false) {
    if (!user) {
      return;
    }

    setSecurityMessage("");
    setSecurityError("");

    try {
      const result = await apiRequest(`/api/users/${user.id}/withdrawal-pin`, {
        method: "PATCH",
        body: disable
          ? { disable: true }
          : {
              pin: withdrawalPin,
              confirmPin: confirmWithdrawalPin,
            },
      });
      updateStoredUser(result.user);
      setSession((currentSession) =>
        currentSession
          ? { ...currentSession, user: result.user }
          : currentSession
      );
      setWithdrawalPin("");
      setConfirmWithdrawalPin("");
      setSecurityMessage(
        disable ? "Withdrawal PIN disabled successfully." : "Withdrawal PIN updated successfully."
      );
    } catch (requestError) {
      setSecurityError(
        requestError instanceof Error
          ? requestError.message
          : "Withdrawal PIN update failed."
      );
    }
  }

  useEffect(() => {
    let active = true;

    if (!user) {
      return () => {
        active = false;
      };
    }

    void apiRequest(`/api/users/${user.id}/sessions`)
      .then((result) => {
        if (!active) {
          return;
        }
        setSessions(result.sessions || []);
      })
      .catch(() => {
        if (!active) {
          return;
        }
        setSessions([]);
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (!isReady) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0f2438_100%)] px-6 py-10 text-white md:px-10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/6 px-8 py-6 text-center backdrop-blur">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-200">
              Loading profile
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0f2438_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_right,_rgba(93,225,255,0.16),_transparent_30%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.03))] p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
                Profile settings
              </p>
              <h1 className="mt-3 text-4xl font-semibold md:text-5xl">
                Your identity and trust layer
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200">
                Every strong financial product needs clear account details,
                transparent verification status, and calm settings screens.
              </p>
            </div>
            <LogoutButton />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <SectionCard eyebrow="Identity" title="Account details">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Full name</span>
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Mobile</span>
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value)}
                  />
                </label>
                <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                  <p className="text-sm text-slate-400">Email</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {user?.email || "Not available"}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                  <p className="text-sm text-slate-400">Member since</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>
              </div>
              <button
                className="w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
                type="submit"
              >
                Save profile changes
              </button>
            </form>
            {message ? (
              <p className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
                {message}
              </p>
            ) : null}
            {error ? (
              <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </p>
            ) : null}
          </SectionCard>

          <SectionCard eyebrow="Verification" title="Trust status">
            <div className="space-y-4">
              {[
                ["KYC review", "Pending documents"],
                ["Phone verified", "Completed"],
                ["Email verified", "Completed"],
                ["2FA", "Coming in next phase"],
                ["Account status", user?.status || "active"],
              ].map(([title, status]) => (
                <div
                  key={title}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
                >
                  <span className="text-sm text-slate-200">{title}</span>
                  <span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard eyebrow="Security" title="Protection controls">
            <div className="space-y-4">
              {[
                [
                  "Two-factor style protection",
                  "Require a fresh OTP before enabling stronger account protection.",
                  twoFactorEnabled,
                  setTwoFactorEnabled,
                ],
                [
                  "Login alerts",
                  "Get notified when account activity changes or a new session appears.",
                  loginAlerts,
                  setLoginAlerts,
                ],
                [
                  "Withdrawal lock",
                  "Protect high-risk balance movement with an extra confirmation layer.",
                  withdrawalLock,
                  setWithdrawalLock,
                ],
              ].map(([title, copy, enabled, onChange]) => (
                <div
                  key={title as string}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{title as string}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{copy as string}</p>
                  </div>
                  <button
                    className={`min-w-24 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      enabled
                        ? "bg-emerald-400 text-slate-950"
                        : "border border-white/10 bg-slate-900 text-slate-200"
                    }`}
                    onClick={() => (onChange as (value: boolean) => void)(!(enabled as boolean))}
                    type="button"
                  >
                    {enabled ? "Enabled" : "Off"}
                  </button>
                </div>
              ))}

              <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <p className="text-sm text-slate-300">Security OTP verification</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Local testing ke liye OTP code yahin show hota hai. Real app mein yeh SMS ya email se aayega.
                </p>
                <div className="mt-4 flex flex-col gap-3 md:flex-row">
                  <button
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                    onClick={handleRequestOtp}
                    type="button"
                  >
                    Request OTP
                  </button>
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(event) => setOtpCode(event.target.value)}
                  />
                  <button
                    className="rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
                    onClick={handleVerifyOtp}
                    type="button"
                  >
                    Verify OTP
                  </button>
                </div>
                {demoOtpCode ? (
                  <div className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                    Demo OTP: <span className="font-semibold">{demoOtpCode}</span>
                  </div>
                ) : null}
                {user?.securitySettings?.otpVerifiedAt ? (
                  <p className="mt-3 text-xs text-emerald-300">
                    Last verified: {new Date(user.securitySettings.otpVerifiedAt).toLocaleString()}
                  </p>
                ) : null}
              </div>

              <button
                className="w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
                onClick={handleSaveSecurity}
                type="button"
              >
                Save security settings
              </button>

              <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <p className="text-sm font-medium text-white">Withdrawal PIN</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  OTP verify karne ke baad 4 se 6 digit ka withdrawal PIN set karein.
                </p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    placeholder="New withdrawal PIN"
                    value={withdrawalPin}
                    onChange={(event) => setWithdrawalPin(event.target.value)}
                  />
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    placeholder="Confirm withdrawal PIN"
                    value={confirmWithdrawalPin}
                    onChange={(event) => setConfirmWithdrawalPin(event.target.value)}
                  />
                </div>
                <div className="mt-4 flex flex-col gap-3 md:flex-row">
                  <button
                    className="rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
                    onClick={() => void handleWithdrawalPinUpdate(false)}
                    type="button"
                  >
                    Save withdrawal PIN
                  </button>
                  <button
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                    onClick={() => void handleWithdrawalPinUpdate(true)}
                    type="button"
                  >
                    Disable PIN
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  PIN active: {user?.securitySettings?.withdrawalPinEnabled ? "Yes" : "No"}
                </p>
              </div>
            </div>

            {securityMessage ? (
              <p className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
                {securityMessage}
              </p>
            ) : null}
            {securityError ? (
              <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
                {securityError}
              </p>
            ) : null}
          </SectionCard>

          <SectionCard eyebrow="Access" title="Password and active sessions">
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <p className="text-sm font-medium text-white">Change password</p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    placeholder="Current password"
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                  />
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-white outline-none focus:border-amber-300"
                    placeholder="New password"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                </div>
                <button
                  className="mt-4 w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
                  onClick={handlePasswordChange}
                  type="button"
                >
                  Update password
                </button>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-white">Active sessions</p>
                  <button
                    className="rounded-2xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                    onClick={() => void refreshSessions()}
                    type="button"
                  >
                    Refresh
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {sessions.map((entry) => (
                    <div
                      key={entry.token}
                      className="rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">{entry.deviceLabel}</p>
                          <p className="mt-2 text-xs text-slate-400">
                            Last seen: {new Date(entry.lastSeenAt).toLocaleString()}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Expires: {new Date(entry.expiresAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-semibold text-rose-200"
                          onClick={() => void handleRevokeSession(entry.token)}
                          type="button"
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  ))}
                  {sessions.length === 0 ? (
                    <p className="text-sm text-slate-400">No active sessions found.</p>
                  ) : null}
                </div>
              </div>
            </div>
          </SectionCard>
        </section>
      </div>
    </main>
  );
}

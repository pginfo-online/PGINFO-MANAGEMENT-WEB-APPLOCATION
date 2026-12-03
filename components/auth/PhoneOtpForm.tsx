"use client";

import Link from "next/link";
import { Building2, ChevronRight, Smartphone } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, ApiError, authActions, type SendOtpResponse } from "@/lib/api/client";

function normalizeMobile(input: string) {
  if (!/^[+\d\s()-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, "");
  const mobile = digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[6-9]\d{9}$/.test(mobile) ? mobile : null;
}

function destination() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || /[\\\x00-\x20]/.test(next)) return "/home";
  const target = new URL(next, window.location.origin);
  if (target.origin !== window.location.origin || ["/login", "/signup"].includes(target.pathname)) return "/home";
  return target.pathname + target.search + target.hash;
}

const remaining = (deadline: number) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

export default function PhoneOtpForm({ registration = false }: { registration?: boolean }) {
  const [challenge, setChallenge] = useState<SendOtpResponse | null>(null);
  const [mobile, setMobile] = useState("");
  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [verifyAt, setVerifyAt] = useState(0);
  const [, redraw] = useState(0);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const phoneField = useRef<HTMLInputElement>(null);
  const codeField = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const purpose = registration ? "REGISTER" : "LOGIN";
  const expiry = remaining(expiresAt);
  const cooldown = remaining(resendAt);
  const verifyWait = remaining(verifyAt);

  useEffect(() => {
    if (Math.max(expiresAt, resendAt, verifyAt) <= Date.now()) return;
    const timer = window.setInterval(() => {
      redraw(Date.now());
      if (Math.max(expiresAt, resendAt, verifyAt) <= Date.now()) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [expiresAt, resendAt, verifyAt]);

  useEffect(() => {
    if (!busy && challenge) codeField.current?.focus();
  }, [busy, challenge]);

  async function run(action: () => Promise<void>, verifying = false) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      if (failure instanceof ApiError) {
        const details = failure.data;
        if (failure.status === 429 && details?.title !== "OTP_ATTEMPTS_EXCEEDED") {
          const retryAt = Date.now() + (Number(details?.retryAfterSeconds) || 30) * 1000;
          if (verifying) setVerifyAt(retryAt);
          else setResendAt(retryAt);
        }
        if (verifying && (failure.status === 401 || details?.title === "OTP_ATTEMPTS_EXCEEDED")) setCode("");
        if (verifying && ["OTP_EXPIRED", "OTP_UNAVAILABLE", "OTP_ATTEMPTS_EXCEEDED"].includes(details?.title)) setExpiresAt(0);
        setError(failure.status >= 500 ? "We couldn’t complete SMS verification. Please try again." : failure.message);
      } else {
        setError("We couldn’t connect. Check your connection and try again.");
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function send(resend = false) {
    if (cooldown) return;
    const number = resend ? challenge?.mobile : normalizeMobile(mobile);
    if (!number) {
      setError("Enter a valid 10-digit Indian mobile number.");
      phoneField.current?.focus();
      return;
    }
    if (registration && (!name.trim() || organizationName.trim().length < 2)) {
      setError("Enter your name and a workspace name with at least two characters.");
      return;
    }
    await run(async () => {
      const payload = { mobile: number, purpose } as const;
      const result = await (resend ? api.auth.resendOtp(payload) : api.auth.sendOtp(payload));
      const now = Date.now();
      setChallenge(result);
      setExpiresAt(now + result.expiresInSeconds * 1000);
      setResendAt(now + result.resendAfterSeconds * 1000);
      setVerifyAt(0);
      setCode("");
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge) return send();
    if (!expiry || verifyWait || !/^\d{4}$/.test(code)) return;
    await run(async () => {
      if (registration) {
        const [firstName, ...rest] = name.trim().split(/\s+/);
        await authActions.registerWithOtp({
          mobile: challenge.mobile, otp: code, firstName,
          lastName: rest.join(" ") || undefined, organizationName: organizationName.trim(),
        });
      } else {
        await authActions.loginWithOtp({ mobile: challenge.mobile, otp: code });
      }
      window.location.replace(destination());
    }, true);
  }

  function changeNumber() {
    setChallenge(null);
    setCode("");
    setError("");
    setExpiresAt(0);
    setResendAt(0);
    setVerifyAt(0);
  }

  const alternate = registration ? "/login" : "/signup";
  return (
    <section className="auth-card" aria-labelledby="phone-auth-title">
      <span className="auth-mark"><Building2 aria-hidden="true" size={25} /></span>
      <h1 id="phone-auth-title">{challenge ? "Enter your verification code" : registration ? "Create your workspace" : "Sign in to PgInfo"}</h1>
      <p className="auth-description">
        {challenge ? `We sent a 4-digit code to +91 ${challenge.maskedMobile}.` : "We’ll send an SMS code to verify your mobile number."}
      </p>
      <form className="workspace-form auth-form" onSubmit={submit}>
        {challenge ? (
          <>
            <label>4-digit code
              <input ref={codeField} className="auth-code" name="otp" autoComplete="one-time-code" inputMode="numeric"
                pattern="[0-9]{4}" maxLength={4} required disabled={busy || !expiry} value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))} />
            </label>
            <p className="auth-timer">{expiry ? `Expires in ${Math.floor(expiry / 60)}:${String(expiry % 60).padStart(2, "0")}` : "Code expired. Request a new code."}</p>
          </>
        ) : (
          <>
            <label>Mobile number
              <span className="auth-phone">
                <span aria-hidden="true">+91</span>
                <input ref={phoneField} name="mobile" type="tel" autoComplete="tel-national" required maxLength={24}
                  placeholder="10-digit mobile number" value={mobile} disabled={busy}
                  onChange={(event) => setMobile(event.target.value)} />
              </span>
            </label>
            {registration && <>
              <label>Your name<input autoComplete="name" required maxLength={100} value={name} disabled={busy} onChange={(event) => setName(event.target.value)} /></label>
              <label>Workspace name<input autoComplete="organization" required minLength={2} maxLength={100} value={organizationName} disabled={busy} onChange={(event) => setOrganizationName(event.target.value)} /></label>
            </>}
          </>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="workspace-button primary auth-submit" type="submit"
          disabled={busy || (challenge ? !expiry || verifyWait > 0 || code.length !== 4 : cooldown > 0)}>
          {busy ? "Please wait…" : challenge ? verifyWait ? `Try again in ${verifyWait}s` : "Verify code" : cooldown ? `Try again in ${cooldown}s` : "Send code"}
          {!busy && <ChevronRight aria-hidden="true" size={16} />}
        </button>
        {challenge && (
          <div className="auth-options">
            <button type="button" className="auth-link" onClick={changeNumber} disabled={busy}>Change number</button>
            <button type="button" className="auth-link" onClick={() => void send(true)} disabled={busy || cooldown > 0}>
              {cooldown ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        )}
      </form>
      {!challenge && <div className="auth-footer"><Smartphone aria-hidden="true" size={16} /><Link className="auth-link" href={alternate}>{registration ? "Already have an account? Sign in" : "New to PgInfo? Create a workspace"}</Link></div>}
    </section>
  );
}

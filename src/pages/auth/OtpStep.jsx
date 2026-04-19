import { useRef, useState, useEffect } from "react";
import styles from "./Auth.module.css";

const OTP_LENGTH = 6;

export default function OtpStep({ phone, onSubmit, onResend, onBack, loading, error, countdown }) {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const inputsRef = useRef([]);

  // Auto-focus first box
  useEffect(() => { inputsRef.current[0]?.focus(); }, []);

  // Auto-submit when all digits filled
  useEffect(() => {
    if (digits.every((d) => d !== "")) {
      onSubmit(digits.join(""));
    }
  }, [digits]);

  function handleChange(idx, value) {
    // Handle paste of full OTP
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
      const next = [...digits];
      pasted.forEach((ch, i) => { if (idx + i < OTP_LENGTH) next[idx + i] = ch; });
      setDigits(next);
      const focusIdx = Math.min(idx + pasted.length, OTP_LENGTH - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const ch = value.replace(/\D/g, "");
    const next = [...digits];
    next[idx] = ch;
    setDigits(next);
    if (ch && idx < OTP_LENGTH - 1) inputsRef.current[idx + 1]?.focus();
  }

  function handleKeyDown(idx, e) {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = "";
        setDigits(next);
      } else if (idx > 0) {
        inputsRef.current[idx - 1]?.focus();
      }
    }
  }

  const maskedPhone = phone.slice(0, -4).replace(/./g, "•") + phone.slice(-4);

  return (
    <div className={styles.stepWrap}>
      <button className={styles.backBtn} onClick={onBack} disabled={loading}>
        ← Back
      </button>
      <div className={styles.stepIcon}>🔐</div>
      <h2 className={styles.stepTitle}>Enter the code</h2>
      <p className={styles.stepSub}>
        Sent to <strong className={styles.highlight}>{maskedPhone}</strong>
      </p>

      <div className={styles.otpRow}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (inputsRef.current[i] = el)}
            className={`${styles.otpBox} ${error ? styles.otpBoxError : ""} ${d ? styles.otpBoxFilled : ""}`}
            type="text"
            inputMode="numeric"
            maxLength={OTP_LENGTH}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            disabled={loading}
          />
        ))}
      </div>

      {loading && (
        <div className={styles.verifying}>
          <span className={styles.spinner} /> Verifying…
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}

      <button
        className={styles.resendBtn}
        onClick={onResend}
        disabled={countdown > 0 || loading}
      >
        {countdown > 0 ? `Resend in ${countdown}s` : "Resend code"}
      </button>

      <p className={styles.legal}>
        Check your browser console for the mock OTP code.
      </p>
    </div>
  );
}
import { useState } from "react";
import styles from "./Auth.module.css";

const COUNTRY_CODES = [
  { code: "+234", flag: "🇳🇬", name: "NG" },
  { code: "+1",   flag: "🇺🇸", name: "US" },
  { code: "+44",  flag: "🇬🇧", name: "GB" },
  { code: "+27",  flag: "🇿🇦", name: "ZA" },
  { code: "+233", flag: "🇬🇭", name: "GH" },
  { code: "+254", flag: "🇰🇪", name: "KE" },
];

export default function PhoneStep({ onSubmit, loading, error }) {
  const [countryCode, setCountryCode] = useState("+234");
  const [number, setNumber] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!number.trim()) return;
    onSubmit(countryCode + number.replace(/^0+/, "")); // strip leading 0
  }

  const isValid = number.replace(/\D/g, "").length >= 7;

  return (
    <div className={styles.stepWrap}>
      <div className={styles.stepIcon}>📡</div>
      <h2 className={styles.stepTitle}>Enter your phone</h2>
      <p className={styles.stepSub}>
        We'll send a one-time code to verify your identity.
      </p>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className={styles.phoneRow}>
          <select
            className={styles.countrySelect}
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            disabled={loading}
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code}
              </option>
            ))}
          </select>
          <input
            className={styles.input}
            type="tel"
            placeholder="8012345678"
            value={number}
            onChange={(e) => setNumber(e.target.value.replace(/[^\d\s\-]/g, ""))}
            disabled={loading}
            autoFocus
            inputMode="tel"
          />
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button
          className={styles.btn}
          type="submit"
          disabled={!isValid || loading}
        >
          {loading ? <span className={styles.spinner} /> : "Send Code →"}
        </button>
      </form>

      <p className={styles.legal}>
        By continuing you agree to our{" "}
        <a href="/terms" className={styles.link}>Terms</a> and{" "}
        <a href="/privacy" className={styles.link}>Privacy Policy</a>.
      </p>
    </div>
  );
}
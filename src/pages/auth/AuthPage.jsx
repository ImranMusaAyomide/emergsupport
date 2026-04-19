import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useOtpAuth, STEPS } from "../../hooks/useOtpAuth";
import PhoneStep from "./PhoneStep";
import OtpStep from "./OtpStep";
import styles from "./Auth.module.css";

export default function AuthPage() {
  const { status } = useAuth();
  const navigate = useNavigate();
  const {
    step, phone, loading, error, countdown,
    sendOtp, confirmOtp, resendOtp, goBack,
  } = useOtpAuth();

  // Redirect once authenticated
  useEffect(() => {
    if (status === "authenticated") navigate("/", { replace: true });
  }, [status, navigate]);

  return (
    <div className={styles.page}>
      {/* Animated background grid */}
      <div className={styles.bgGrid} aria-hidden />
      <div className={styles.bgGlow} aria-hidden />

      <div className={styles.card}>
        {/* Logo / Brand */}
        <div className={styles.brand}>
          <span className={styles.brandIcon}>🚨</span>
          <span className={styles.brandName}>AlertNet</span>
        </div>

        {/* Step indicator */}
        <div className={styles.stepIndicator}>
          <div className={`${styles.stepDot} ${step !== STEPS.SUCCESS ? styles.stepDotActive : styles.stepDotDone}`} />
          <div className={`${styles.stepLine} ${step === STEPS.OTP || step === STEPS.SUCCESS ? styles.stepLineDone : ""}`} />
          <div className={`${styles.stepDot} ${step === STEPS.OTP ? styles.stepDotActive : step === STEPS.SUCCESS ? styles.stepDotDone : ""}`} />
        </div>

        {/* Steps */}
        {step === STEPS.PHONE && (
          <PhoneStep onSubmit={sendOtp} loading={loading} error={error} />
        )}

        {step === STEPS.OTP && (
          <OtpStep
            phone={phone}
            onSubmit={confirmOtp}
            onResend={resendOtp}
            onBack={goBack}
            loading={loading}
            error={error}
            countdown={countdown}
          />
        )}

        {step === STEPS.SUCCESS && (
          <div className={styles.stepWrap}>
            <div className={`${styles.stepIcon} ${styles.successIcon}`}>✅</div>
            <h2 className={styles.stepTitle}>You're in</h2>
            <p className={styles.stepSub}>Redirecting to the map…</p>
          </div>
        )}
      </div>

      <p className={styles.footer}>
        Emergency reporting platform · Community-powered
      </p>
    </div>
  );
}
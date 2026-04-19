// src/hooks/useOtpAuth.js
import { useState, useCallback } from "react";
import { requestOtp, verifyOtp, AuthError } from "../services/authService";
import { useAuth } from "../context/AuthContext";

export const STEPS = {
  PHONE: "phone",
  OTP: "otp",
  SUCCESS: "success",
};

export function useOtpAuth() {
  const { login } = useAuth();

  const [step, setStep] = useState(STEPS.PHONE);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);

  const clearError = () => setError(null);

  function startCountdown(seconds) {
    setCountdown(seconds);
    const id = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(id); return 0; }
        return c - 1;
      });
    }, 1000);
  }

  const sendOtp = useCallback(async (rawPhone) => {
    setError(null);
    setLoading(true);
    try {
      const normalized = normalizePhone(rawPhone);
      const { expiresIn } = await requestOtp(normalized);
      setPhone(normalized);
      setOtpExpiresIn(expiresIn);
      startCountdown(30);
      setStep(STEPS.OTP);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Failed to send code. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const resendOtp = useCallback(async () => {
    if (countdown > 0) return;
    setError(null);
    setLoading(true);
    try {
      const { expiresIn } = await requestOtp(phone);
      setOtpExpiresIn(expiresIn);
      startCountdown(30);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Failed to resend. Try again.");
    } finally {
      setLoading(false);
    }
  }, [phone, countdown]);

  const confirmOtp = useCallback(async (otp) => {
    setError(null);
    setLoading(true);
    try {
      const result = await verifyOtp(phone, otp);
      login(result);
      setStep(STEPS.SUCCESS);
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  }, [phone, login]);

  const goBack = useCallback(() => {
    setStep(STEPS.PHONE);
    setError(null);
    setCountdown(0);
  }, []);

  return {
    step, phone, loading, error, countdown, otpExpiresIn,
    sendOtp, confirmOtp, resendOtp, goBack, clearError,
  };
}

function normalizePhone(raw) {
  let digits = raw.replace(/[\s\-().]/g, "");
  if (!digits.startsWith("+")) digits = "+" + digits;
  return digits;
}
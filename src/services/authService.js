// authService.js
// All functions mirror the real API contract exactly.
// To go live: replace the mock implementations with fetch() calls.
// The rest of the app never changes.

const MOCK_DELAY = 1200; // simulate network latency

// In-memory OTP store (mock only — server owns this in production)
const _otpStore = {};

/**
 * Request an OTP for the given phone number.
 * Real API: POST /api/auth/request-otp  { phone }
 * @param {string} phone  E.164 format e.g. "+2348012345678"
 * @returns {Promise<{ success: boolean, expiresIn: number }>}
 */
export async function requestOtp(phone) {
  await _delay(MOCK_DELAY);

  // Mock: generate 6-digit OTP and log it so you can "receive" it
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  _otpStore[phone] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 };

  console.info(`[MOCK OTP] Phone: ${phone}  Code: ${otp}`);

  return { success: true, expiresIn: 300 }; // 5 minutes
}

/**
 * Verify OTP and receive tokens.
 * Real API: POST /api/auth/verify-otp  { phone, otp }
 * @returns {Promise<{ accessToken: string, refreshToken: string, user: object }>}
 */
export async function verifyOtp(phone, otp) {
  await _delay(MOCK_DELAY);

  const record = _otpStore[phone];

  if (!record) throw new AuthError("No OTP requested for this number.", "NO_OTP");
  if (Date.now() > record.expiresAt) throw new AuthError("OTP has expired.", "OTP_EXPIRED");
  if (record.otp !== otp) throw new AuthError("Incorrect code. Please try again.", "OTP_INVALID");

  delete _otpStore[phone]; // one-time use

  // Mock tokens — real server returns signed JWTs
  const user = {
    id: `user_${phone.slice(-6)}`,
    phone,
    displayName: null,
    trustScore: 0,
    tier: "new",
    createdAt: new Date().toISOString(),
  };

  return {
    accessToken: `mock.access.${btoa(JSON.stringify({ sub: user.id, exp: Date.now() + 3600000 }))}`,
    refreshToken: `mock.refresh.${btoa(user.id)}`,
    user,
  };
}

/**
 * Refresh an expired access token.
 * Real API: POST /api/auth/refresh  { refreshToken }
 */
export async function refreshAccessToken(refreshToken) {
  await _delay(400);
  // Mock: always succeeds
  return {
    accessToken: `mock.access.refreshed.${Date.now()}`,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function _delay(ms) {
  return new Promise((res) => setTimeout(res, ms));
}

export class AuthError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}
# 01 · Auth & Identity

**Purpose.** Get a staff member into the app with a verified email, a role and a store posting, and
keep them signed in safely.

**Roles.** Public (signup/login/reset) · all roles (change password, logout).

**API prefix.** `/api/v1/auth` · **Frontend.** `app/auth/`

---

## Features

- **Signup with email OTP** — an account is created inactive; an OTP is emailed before it can be used
- **Resend signup OTP** — for a lost or expired code
- **Confirm registration** — verifies the OTP and activates the account (`otpVerified = true`)
- **Login** — email + password, returns a JWT access token and a refresh token
- **Forgot password** — sends an OTP to the registered email
- **Resend forgot-password OTP**
- **Verify forgot-password OTP** — unlocks the reset step
- **Reset password** — sets a new password after OTP verification
- **Change password** — while signed in, requires the current password
- **Refresh token** — exchanges a stored refresh token for a new access token
- **Logout** — clears the refresh token server-side
- **Rate limiting** — `authRateLimiter` is applied to the whole router, so brute-force attempts are throttled
- **Transactional email templates** — registration OTP, reset OTP, success confirmations, invitation request (`backend/src/services/templates/*.html`)

## Screens

| Screen | Path |
|---|---|
| Login | `app/auth/login.tsx` |
| Signup | `app/auth/signup.tsx` |
| Verify signup OTP | `app/auth/verify-signup-otp.tsx` |
| Signup success | `app/auth/signup-success.tsx` |
| Forgot password | `app/auth/forgot-password.tsx` |
| Verify reset OTP | `app/auth/verify-forgot-password-otp.tsx` |
| Set new password | `app/auth/reset-new-password.tsx` |
| Change password | via `app/(tabs)/settings/edit-profile.tsx` |

## API endpoints

| Method | Path | Roles |
|---|---|---|
| POST | `/auth/signup` | public |
| POST | `/auth/resend-signup-otp` | public |
| POST | `/auth/confirm-registration` | public |
| POST | `/auth/login` | public |
| POST | `/auth/forgot-password` | public |
| POST | `/auth/resend-forgot-password-otp` | public |
| POST | `/auth/verify-forgot-password-otp` | public |
| POST | `/auth/reset-password` | public |
| POST | `/auth/refresh-token` | public (needs a valid refresh token) |
| POST | `/auth/change-password` | authenticated (any role) |
| POST | `/auth/logout` | public |

Every body is validated by a Zod schema in `backend/src/schemas/authSchema.ts`.

## Data model

`User` carries the auth state directly — there is no separate credentials table:

| Field | Role |
|---|---|
| `email` · `phoneNumber` | unique identifiers |
| `password` | bcrypt hash |
| `role` | `ADMIN` · `EMPLOYEE` · `STORE_MANAGER`, default `EMPLOYEE` |
| `storeId` | the store this account is posted to (nullable) |
| `adminId` | self-relation: which admin onboarded this user |
| `otp` · `otpExpiresAt` · `otpVerified` | OTP state for signup and reset |
| `refreshToken` · `refreshTokenExpiresAt` | refresh-token state |
| `isActive` | soft-delete / deactivation flag — checked on **every** request |
| `lastLogin` | last successful login |
| `aadharNumber` · `aadharImage[]` · `panCardNumber` · `panCardImage` | staff KYC |

## Flow

```mermaid
stateDiagram-v2
    [*] --> Registered: POST /auth/signup
    Registered --> Registered: POST /auth/resend-signup-otp
    Registered --> Verified: POST /auth/confirm-registration (valid OTP)
    Registered --> [*]: OTP expires, never confirmed

    Verified --> SignedIn: POST /auth/login
    SignedIn --> SignedIn: POST /auth/refresh-token
    SignedIn --> SignedIn: POST /auth/change-password
    SignedIn --> Verified: POST /auth/logout

    Verified --> ResetRequested: POST /auth/forgot-password
    ResetRequested --> ResetRequested: resend OTP
    ResetRequested --> ResetAllowed: POST /auth/verify-forgot-password-otp
    ResetAllowed --> Verified: POST /auth/reset-password

    SignedIn --> Deactivated: isActive set to false
    Deactivated --> [*]: next request returns 401 "User not found"
```

## Notes & gaps

- **Deactivation is immediate.** `authenticate` queries `user.findUnique({ where: { id, isActive: true } })`
  on every request (`middlewares/auth.ts:36-39`), so revoking access does not wait for token expiry.
- **The JWT's role is never trusted.** The role used for authorisation comes from the database row,
  not the token payload.
- **Self-signup exists.** `POST /auth/signup` is public, so anyone with the API URL can create an
  account — it defaults to `role = EMPLOYEE` with no `storeId`, which leaves it unable to read most
  data until an admin posts it to a store. Worth knowing before exposing the API publicly.
- **No MFA, no SSO, no password-strength policy beyond the Zod schema.**

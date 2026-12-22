# Email Verification API

## Register

`POST /api/auth/register`

Accepts the existing registration multipart form fields. Creates an account with
`emailVerified: false`, sends a verification email, and does not issue a JWT.

Success: `201`

```json
{
  "success": true,
  "message": "Registration successful. Please verify your email address.",
  "emailVerified": false
}
```

## Verify Email

`POST /api/auth/verify-email`

Request body:

```json
{ "email": "user@example.com", "code": "123456" }
```

No authentication is required. The six-digit code is hashed before lookup,
expires after 24 hours, and is deleted after successful verification.

Success: `200`

```json
{ "success": true, "message": "Email verified successfully." }
```

Invalid or expired tokens return `400` with a safe error message.

## Login

`POST /api/auth/login`

Uses the existing email/password request body and cookie-based JWT session. An
unverified account receives `403` and no cookie:

```json
{
  "success": false,
  "emailVerified": false,
  "message": "Please verify your email before logging in."
}
```

## Resend Verification

`POST /api/auth/resend-verification`

Request body:

```json
{ "email": "user@example.com" }
```

Authentication is not required. Responses are generic to avoid account
enumeration. Requests for the same email are limited to one per 60 seconds.

## Protected endpoints

The existing JWT cookie is still used. Authenticated profile, resume upload,
application, current-session, and job-apply routes now require both a valid JWT
and `emailVerified: true`.
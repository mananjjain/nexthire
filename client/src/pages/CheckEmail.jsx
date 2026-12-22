import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { authService } from "../services/authService.js";
import BrandLogo from "../components/BrandLogo.jsx";

export default function CheckEmail() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!seconds) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [seconds]);

  const resend = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await authService.resendVerification(email);
      setMessage("Verification email sent successfully.");
      setSeconds(60);
    } catch (err) {
      setError(err.message || "Could not resend the verification email.");
    }
  };

  return <div className="auth-shell"><div className="auth-card card">
    <BrandLogo className="auth-logo" />
    <h2>Check Your Email</h2>
    <p className="subtitle">We've sent a six-digit verification code to:</p>
    <form onSubmit={resend}>
      <div className="field"><label htmlFor="verification-email">Email address</label><input id="verification-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <button className="btn btn-primary auth-submit" disabled={seconds > 0}>{seconds ? `Resend available in ${seconds}s` : "Resend Verification Email"}</button>
    </form>
    <Link className="btn btn-secondary auth-submit" to="/verify-email" state={{ email }}>Enter Verification Code</Link>
    <p className="auth-foot"><Link to="/login">Back to Login</Link></p>
  </div></div>;
}
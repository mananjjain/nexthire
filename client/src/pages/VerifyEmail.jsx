import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { authService } from "../services/authService.js";
import BrandLogo from "../components/BrandLogo.jsx";

export default function VerifyEmail() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [code, setCode] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });

  const submit = async (event) => {
    event.preventDefault();
    setState({ status: "loading", message: "" });
    try {
      const response = await authService.verifyEmail(email, code);
      setState({ status: "success", message: response.message });
    } catch (error) {
      setState({
        status: error.message.toLowerCase().includes("expired") ? "expired" : "invalid",
        message: error.message,
      });
    }
  };

  return <div className="auth-shell"><div className="auth-card card">
    <BrandLogo className="auth-logo" />
    <h2>Verify Your Email</h2>
    {state.status !== "success" && <form onSubmit={submit}>
      <p className="subtitle">Enter the six-digit code sent to your email.</p>
      <div className="field"><label htmlFor="verify-email">Email address</label><input id="verify-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
      <div className="field"><label htmlFor="verify-code">Verification code</label><input id="verify-code" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} required /></div>
      {state.status === "invalid" && <div className="alert alert-error">{state.message || "Invalid verification code."}</div>}
      {state.status === "expired" && <div className="alert alert-warning">{state.message || "Verification code has expired."}</div>}
      {state.status === "loading" && <div className="alert alert-warning">Verifying your email...</div>}
      <button className="btn btn-primary auth-submit" disabled={state.status === "loading"}>{state.status === "loading" ? "Verifying..." : "Verify Email"}</button>
    </form>}
    {state.status === "success" && <><p className="subtitle">✓ Your email has been successfully verified. You can now log in and access the Job Portal.</p><Link className="btn btn-primary auth-submit" to="/login">Go to Login</Link></>}
    {state.status !== "success" && <p className="auth-foot"><Link to="/check-email" state={{ email }}>Resend Verification Code</Link></p>}
  </div></div>;
}
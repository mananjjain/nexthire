import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import BrandLogo from "../components/BrandLogo.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setVerificationRequired(false);
    setLoading(true);
    try {
      const response = await login(form.email, form.password);
      const user = response?.user || response?.data;
      const destination = location.state?.from?.pathname || (user?.role === "recruiter" ? "/recruiter" : "/jobs");
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
      setVerificationRequired(err.emailVerified === false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card card" onSubmit={submit}>
        <BrandLogo className="auth-logo" />
        <h2>Welcome back</h2>
        <p className="subtitle">Sign in to continue to your portal.</p>
        {error && <div className="alert alert-error">{error}</div>}
        {verificationRequired && <Link className="btn btn-secondary auth-submit" to="/check-email" state={{ email: form.email }}>Resend Verification Email</Link>}
        <div className="field"><label htmlFor="email">Email or admin username</label><input id="email" type="text" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
        <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="auth-foot">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
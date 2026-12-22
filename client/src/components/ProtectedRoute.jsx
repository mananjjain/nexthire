import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ padding: 40, display: "flex", justifyContent: "center" }}>
        <div className="skeleton-count" style={{ width: 40, height: 40, borderRadius: "50%" }}></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div style={{ padding: 40, maxWidth: 500, margin: "40px auto" }}>
        <div className="card" style={{ textAlign: "center" }}>
          <h2 style={{ marginBottom: 12 }}>⛔ Unauthorized</h2>
          <p className="subtitle">You do not have permission to access this section.</p>
          <button
            className="btn btn-secondary"
            onClick={() => window.history.back()}
            style={{ marginTop: 8 }}
          >
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  return children ?? <Outlet />;
}

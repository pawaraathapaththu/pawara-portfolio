import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import AdminDashboard from "./AdminDashboard";
import "./Admin.css";

const ADMIN_ID = "2abeea85-510f-413d-9878-e2088c35281e";

export default function Admin() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      setSession(data.session);

      if (error) setError(error.message);

      setChecking(false);
    });

    const { data } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (active) {
          setSession(currentSession);
          setChecking(false);
        }
      }
    );

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) throw error;

      if (data.user?.id !== ADMIN_ID) {
        await supabase.auth.signOut();
        throw new Error("Unauthorized access.");
      }

      setSession(data.session);
      setPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      window.alert(error.message);
      return;
    }

    setSession(null);
    setError("");
  };

  if (checking) {
    return (
      <div className="admin-page">
        <p>Checking session...</p>
      </div>
    );
  }

  if (session?.user?.id === ADMIN_ID) {
    return (
      <AdminDashboard
        session={session}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-card">
        <div className="admin-logo">PA</div>

        <h1>Admin Login</h1>
        <p>Sign in to manage your portfolio.</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="admin-email">
            Email Address
          </label>

          <input
            id="admin-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="admin-password">
            Password
          </label>

          <input
            id="admin-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <a href="/">Back to Portfolio</a>
      </div>
    </div>
  );
}
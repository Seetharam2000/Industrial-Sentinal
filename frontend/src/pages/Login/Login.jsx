
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import api from "../../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { access_token } = response.data;

      if (!access_token) {
        throw new Error("Authentication token was not returned.");
      }

      localStorage.setItem("forgeiq_token", access_token);
      localStorage.setItem("forgeiq_session", "active");
      localStorage.setItem("forgeiq_user", email.trim().toLowerCase());

      const redirectPath = location.state?.from?.pathname || "/";
      navigate(redirectPath, { replace: true });
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email address or password.");
      } else if (err.response?.status === 403) {
        setError("Your account is inactive. Contact the administrator.");
      } else if (err.response) {
        setError(
          err.response.data?.detail || "Login failed. Please try again."
        );
      } else {
        setError("Unable to connect to the server. Check whether the backend is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0D0F11] px-5 py-12 text-[#E5E7EB]">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#36B6A5]/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-96 w-96 rounded-full bg-[#36B6A5]/[0.04] blur-3xl" />

      <section className="relative z-10 w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center justify-center rounded-xl border border-[#36B6A5]/20 bg-[#191E23] p-3">
            <Activity size={25} className="text-[#36B6A5]" />
          </div>

          <h1 className="text-3xl font-black tracking-[0.12em] text-white">
            FORGE<span className="text-[#36B6A5]">IQ</span>
          </h1>

          <p className="mt-2 text-[10px] font-semibold tracking-[0.28em] text-[#687580]">
            INDUSTRIAL INTELLIGENCE PLATFORM
          </p>
        </div>

        <div className="border border-[#303940] bg-[#14181C] p-7 sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-[10px] font-bold tracking-[0.2em] text-[#36B6A5]">
              SECURE ACCESS
            </p>
            <h2 className="text-2xl font-bold text-white">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-[#89959E]">
              Sign in to access your industrial control tower.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold text-[#C7CDD2]"
              >
                Email address
              </label>

              <div className="flex items-center gap-3 border border-[#303940] bg-[#0D0F11] px-3 focus-within:border-[#36B6A5]">
                <Mail size={17} className="shrink-0 text-[#687580]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@company.com"
                  className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#58636B]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-semibold text-[#C7CDD2]"
              >
                Password
              </label>

              <div className="flex items-center gap-3 border border-[#303940] bg-[#0D0F11] px-3 focus-within:border-[#36B6A5]">
                <LockKeyhole size={17} className="shrink-0 text-[#687580]" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#58636B]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="text-[#687580] transition hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#E05D5D]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#36B6A5] px-4 py-3.5 text-sm font-bold text-[#071311] transition hover:bg-[#48C9B7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#303940] pt-6 text-[11px] text-[#687580]">
            <ShieldCheck size={15} className="text-[#36B6A5]" />
            FORGEIQ Industrial Access
          </div>
        </div>

        <p className="mt-6 text-center text-[10px] tracking-wide text-[#58636B]">
          © 2026 FORGEIQ · INDUSTRIAL CONTROL TOWER
        </p>
      </section>
    </main>
  );
}

export default Login;

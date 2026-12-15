import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signIn } from "@/lib/auth-client";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: err } = await signIn.email({ email, password });
    setLoading(false);
    if (err) {
      setError(err.message ?? "Login failed");
      return;
    }
    navigate("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-stone-800">Login</h1>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-md border px-3 py-2"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full rounded-md border px-3 py-2"
        />
        <button type="submit" disabled={loading} className="w-full rounded-md bg-orange-600 py-2 text-white disabled:opacity-50">
          {loading ? "Logging in..." : "Login"}
        </button>
        <button
          type="button"
          onClick={() => signIn.social({ provider: "google", callbackURL: "/dashboard" })}
          className="w-full rounded-md border py-2 text-stone-700"
        >
          Continue with Google
        </button>
        <p className="text-sm text-stone-500">
          <Link to="/forgot-password" className="text-orange-600">Forgot password?</Link> ·{" "}
          <Link to="/signup" className="text-orange-600">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
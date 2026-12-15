import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth-client";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error: err } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    if (err) {
      setError(err.message ?? "Reset failed");
      return;
    }
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-stone-800">Reset Password</h1>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className="w-full rounded-md border px-3 py-2"
        />
        <button type="submit" className="w-full rounded-md bg-orange-600 py-2 text-white">
          Reset Password
        </button>
      </form>
    </div>
  );
}
import { useState } from "react";
import { Link } from "react-router-dom";
import { authClient } from "@/lib/auth-client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50">
        <div className="max-w-sm rounded-lg bg-white p-8 text-center shadow">
          <p className="text-stone-700">Agar email registered hai, reset link bhej diya gaya hai.</p>
          <Link to="/login" className="mt-4 inline-block text-orange-600">Back to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-stone-800">Forgot Password</h1>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-md border px-3 py-2"
        />
        <button type="submit" className="w-full rounded-md bg-orange-600 py-2 text-white">
          Send Reset Link
        </button>
        <Link to="/login" className="block text-sm text-orange-600">Back to login</Link>
      </form>
    </div>
  );
}
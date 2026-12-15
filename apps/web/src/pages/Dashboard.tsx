import { useSession, signOut } from "@/lib/auth-client";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { data: session } = useSession();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-stone-50 p-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-stone-800">Dashboard</h1>
          <button onClick={handleLogout} className="rounded-md border px-4 py-2 text-stone-700">
            Logout
          </button>
        </div>
        <p className="mt-4 text-stone-600">Namaste, {session?.user.name ?? "User"} 🙏</p>
        <p className="mt-2 text-sm text-stone-500">
          Phase 2 mein yahan aapki family trees dikhengi.
        </p>
      </div>
    </div>
  );
}
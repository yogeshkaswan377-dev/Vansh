import { Link } from "react-router-dom";
import { useSession } from "@/lib/auth-client";

export default function Landing() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <nav className="flex items-center justify-between p-6">
        <h1 className="text-2xl font-bold text-orange-700">वंश</h1>
        <div className="flex gap-3">
          {session ? (
            <Link to="/dashboard" className="rounded-md bg-orange-600 px-4 py-2 text-white">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded-md px-4 py-2 text-orange-700">Login</Link>
              <Link to="/signup" className="rounded-md bg-orange-600 px-4 py-2 text-white">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h2 className="mb-4 text-4xl font-bold text-stone-800">Har peedhi, ek kahani</h2>
        <p className="mb-8 text-lg text-stone-600">
          Apni family tree banayein aur jaanein ki kaun aapko kya lagta hai.
        </p>
        <Link to="/signup" className="inline-block rounded-lg bg-orange-600 px-8 py-3 text-lg text-white hover:bg-orange-700">
          Shuru Karein
        </Link>
      </main>
    </div>
  );
}
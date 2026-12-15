import { Link } from "react-router-dom";

export default function VerifyEmail() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50">
      <div className="max-w-sm rounded-lg bg-white p-8 text-center shadow">
        <h1 className="mb-2 text-2xl font-bold text-stone-800">Email Verify Karein</h1>
        <p className="mb-4 text-stone-600">
          Humne aapko verification link bheja hai. Apna inbox check karein.
        </p>
        <Link to="/login" className="text-orange-600">Login page par jaayein</Link>
      </div>
    </div>
  );
}
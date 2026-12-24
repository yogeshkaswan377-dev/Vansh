import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { ApiClientError } from "@/lib/api";

type Mode = "login" | "signup" | "forgot";

interface AuthPageProps {
    initialMode?: Mode;
}

export default function AuthPage({ initialMode = "login" }: AuthPageProps) {
    const [mode, setMode] = useState<Mode>(initialMode);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirect = searchParams.get("redirect") || "/dashboard";

    useEffect(() => {
        setMode(initialMode);
        setError(null);
        setInfo(null);
    }, [initialMode]);

    const switchTab = (next: "login" | "signup") => {
        setMode(next);
        setError(null);
        setInfo(null);
        const qs = redirect !== "/dashboard" ? `?redirect=${encodeURIComponent(redirect)}` : "";
        navigate(`/${next === "login" ? "login" : "signup"}${qs}`, { replace: true });
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setInfo(null);
        setLoading(true);

        try {
            if (mode === "signup") {
                const res = await authClient.signUp.email({
                    name: name.trim(),
                    email: email.trim(),
                    password,
                    callbackURL: "/verify-email",
                });
                if (res.error) {
                    setError(res.error.message || "Signup failed");
                } else {
                    navigate("/verify-email");
                }
            } else if (mode === "login") {
                const res = await authClient.signIn.email({
                    email: email.trim(),
                    password,
                });
                if (res.error) {
                    setError(res.error.message || "Sign in failed");
                } else {
                    navigate(redirect, { replace: true });
                }
            } else {
                const client = authClient as unknown as {
                    requestPasswordReset?: (args: { email: string; redirectTo: string }) => Promise<{ error?: { message?: string } }>;
                    forgetPassword?: (args: { email: string; redirectTo: string }) => Promise<{ error?: { message?: string } }>;
                };
                const fn = client.requestPasswordReset ?? client.forgetPassword;
                if (!fn) {
                    setError("Password reset is unavailable.");
                } else {
                    const res = await fn({
                        email: email.trim(),
                        redirectTo: `${window.location.origin}/reset-password`,
                    });
                    if (res?.error) {
                        setError(res.error.message || "Could not send reset link");
                    } else {
                        setInfo("Reset link sent — check your email.");
                    }
                }
            }
        } catch (err) {
            if (err instanceof ApiClientError) setError(err.message);
            else setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogle() {
        setError(null);
        try {
            await authClient.signIn.social({
                provider: "google",
                callbackURL: redirect,
            });
        } catch {
            setError("Google sign in failed");
        }
    }

    return (
        <div className="flex min-h-screen flex-col bg-light-surface font-body text-light-on-surface">
            {/* Minimal auth header */}
            <header className="w-full border-b border-light-outline-variant">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-gutter-lg py-gutter-md lg:px-page-margin">
                    <Link to="/" className="flex items-baseline gap-gutter-xs lg:gap-gutter-sm">
                        <span className="font-headline text-headline-md text-light-primary">
                            वंश
                        </span>
                        <span className="font-label text-label-sm uppercase text-light-on-surface lg:text-label-lg">
                            Vansh
                        </span>
                    </Link>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase text-light-on-surface-variant hover:text-light-primary"
                    >
                        <span className="material-symbols-outlined text-title-md">
                            arrow_back
                        </span>
                        <span className="hidden lg:inline">Back to Home</span>
                        <span className="lg:hidden">Home</span>
                    </Link>
                </div>
            </header>

            <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-gutter-xl px-gutter-lg py-gutter-xl lg:grid-cols-12 lg:px-page-margin lg:py-section">
                {/* Desktop left heritage column */}
                <section className="hidden flex-col gap-gutter-lg lg:col-span-5 lg:flex">
                    <div className="flex flex-col gap-gutter-sm">
                        <span className="font-label text-label-sm uppercase text-light-primary">
                            Family Chronicle Access
                        </span>
                        <h1 className="font-display text-headline-lg italic text-light-on-surface text-balance">
                            Apne parivaar ki kahani shuru karein
                        </h1>
                        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                            Sign in with Google or email to create your private family tree,
                            invite relatives, and preserve every generation.
                        </p>
                    </div>

                    <div className="flex justify-start">
                        <img
                            src="/images/ledger-diya.png"
                            alt="Watercolor illustration of a vintage family ledger book and brass diya"
                            className="h-56 w-56 object-contain mix-blend-multiply"
                        />
                    </div>

                    <div className="flex items-center gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
                        <span className="material-symbols-outlined text-title-md text-light-tertiary">
                            verified_user
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                            Protected by email verification & private invite-only trees
                        </span>
                    </div>
                </section>

                {/* Right form column */}
                <section className="lg:col-span-7">
                    {/* Mobile compact hero */}
                    <div className="mb-gutter-lg flex items-center justify-between gap-gutter-md lg:hidden">
                        <div className="flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-sm uppercase text-light-primary">
                                Family Archive
                            </span>
                            <h1 className="font-display text-headline-lg-mobile italic text-light-on-surface text-balance">
                                {mode === "forgot"
                                    ? "Password reset karein"
                                    : "Parivaar se judein"}
                            </h1>
                        </div>
                        <img
                            src="/images/ledger-diya.png"
                            alt="Family chronicle book"
                            className="h-20 w-20 shrink-0 object-contain mix-blend-multiply"
                        />
                    </div>

                    <div className="flex flex-col gap-gutter-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-lg lg:p-gutter-xl">
                        {/* Tabs (hidden when forgot) */}
                        {mode !== "forgot" && (
                            <div
                                className="grid grid-cols-2 border-b border-light-outline-variant"
                                role="tablist"
                                aria-label="Authentication mode"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === "login"}
                                    onClick={() => switchTab("login")}
                                    className={`py-gutter-sm text-center font-label uppercase transition-colors ${mode === "login"
                                            ? "border-b-2 border-light-primary text-label-lg text-light-primary lg:text-label-lg"
                                            : "border-b-2 border-transparent text-label-sm text-light-on-surface-variant hover:text-light-on-surface lg:text-label-lg"
                                        }`}
                                >
                                    Sign In
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === "signup"}
                                    onClick={() => switchTab("signup")}
                                    className={`py-gutter-sm text-center font-label uppercase transition-colors ${mode === "signup"
                                            ? "border-b-2 border-light-primary text-label-lg text-light-primary"
                                            : "border-b-2 border-transparent text-label-sm text-light-on-surface-variant hover:text-light-on-surface lg:text-label-lg"
                                        }`}
                                >
                                    Create Account
                                </button>
                            </div>
                        )}

                        {mode !== "forgot" && (
                            <>
                                <button
                                    type="button"
                                    onClick={handleGoogle}
                                    className="vansh-btn-outline w-full !py-gutter-md !text-label-sm lg:!text-label-lg"
                                >
                                    <span className="material-symbols-outlined text-title-md text-light-primary">
                                        account_circle
                                    </span>
                                    Continue with Google
                                </button>

                                <div className="flex items-center gap-gutter-sm lg:gap-gutter-md">
                                    <div className="flex-1 border-t border-light-outline-variant" />
                                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                                        Or use email
                                    </span>
                                    <div className="flex-1 border-t border-light-outline-variant" />
                                </div>
                            </>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
                            {mode === "signup" && (
                                <label className="flex flex-col gap-gutter-xs">
                                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                                        Full Name
                                    </span>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Aarav Sharma"
                                        className="vansh-hairline-input"
                                    />
                                </label>
                            )}

                            <label className="flex flex-col gap-gutter-xs">
                                <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                                    Email Address
                                </span>
                                <div className="flex items-center gap-gutter-sm border-b border-light-outline focus-within:border-light-primary">
                                    <span className="material-symbols-outlined text-title-md text-light-on-surface-variant">
                                        mail
                                    </span>
                                    <input
                                        type="email"
                                        required
                                        inputMode="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="aarav.sharma@gmail.com"
                                        className="w-full border-0 bg-transparent px-0 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:italic placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-0 lg:text-body-lg"
                                    />
                                </div>
                            </label>

                            {mode !== "forgot" && (
                                <label className="flex flex-col gap-gutter-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="font-label text-label-sm uppercase text-light-on-surface-variant">
                                            {mode === "signup" ? "Create Password" : "Password"}
                                        </span>
                                        {mode === "login" && (
                                            <button
                                                type="button"
                                                onClick={() => setMode("forgot")}
                                                className="font-label text-label-sm uppercase text-light-primary hover:underline"
                                            >
                                                Forgot Password?
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-gutter-sm border-b border-light-outline focus-within:border-light-primary">
                                        <span className="material-symbols-outlined hidden text-title-md text-light-on-surface-variant lg:inline">
                                            lock
                                        </span>
                                        <input
                                            type={showPw ? "text" : "password"}
                                            required
                                            autoComplete={
                                                mode === "signup" ? "new-password" : "current-password"
                                            }
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder={
                                                mode === "signup"
                                                    ? "Minimum 8 characters"
                                                    : "Enter your password"
                                            }
                                            className="w-full border-0 bg-transparent px-0 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:italic placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-0 lg:text-body-lg"
                                        />
                                        <button
                                            type="button"
                                            aria-label="Toggle password visibility"
                                            onClick={() => setShowPw((s) => !s)}
                                            className="hidden text-light-on-surface-variant hover:text-light-on-surface lg:inline"
                                        >
                                            <span className="material-symbols-outlined text-title-md">
                                                {showPw ? "visibility_off" : "visibility"}
                                            </span>
                                        </button>
                                    </div>
                                </label>
                            )}

                            {mode === "signup" && (
                                <p className="font-body text-body-md text-light-on-surface-variant">
                                    We send a verification link to confirm your account.
                                </p>
                            )}

                            {error && (
                                <div className="border border-light-error bg-light-error-container p-gutter-sm font-body text-body-md text-light-on-error-container">
                                    {error}
                                </div>
                            )}
                            {info && (
                                <div className="border border-light-tertiary bg-light-tertiary-container/30 p-gutter-sm font-body text-body-md text-light-on-tertiary-container">
                                    {info}
                                </div>
                            )}

                            {mode === "forgot" ? (
                                <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="vansh-btn-primary flex-1"
                                    >
                                        {loading ? "Sending…" : "Send Reset Link"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMode("login")}
                                        className="border border-light-outline-variant px-gutter-md py-gutter-md font-label text-label-sm uppercase text-light-on-surface"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="vansh-btn-primary w-full"
                                >
                                    {loading
                                        ? "Please wait…"
                                        : mode === "signup"
                                            ? "Create Vansh Account"
                                            : "Sign In to Vansh"}
                                </button>
                            )}
                        </form>
                    </div>
                </section>
            </main>
        </div>
    );
}
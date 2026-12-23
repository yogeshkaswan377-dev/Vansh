import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import {
    validateInviteApi,
    acceptInviteApi,
    type InviteDetails,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function InvitePage() {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const { data: session, isPending: sessionLoading } = useSession();
    const [accepted, setAccepted] = useState(false);

    // Validate invite (public — doesn't require auth)
    const {
        data: invite,
        isLoading: inviteLoading,
        error: inviteError,
    } = useQuery<InviteDetails>({
        queryKey: ["invite", token],
        queryFn: () => validateInviteApi(token!),
        enabled: !!token,
        retry: false,
    });

    // Redirect to login with return URL if not signed in
    useEffect(() => {
        if (sessionLoading) return;
        if (!session && token) {
            navigate(`/login?redirect=/invite/${token}`, { replace: true });
        }
    }, [session, sessionLoading, token, navigate]);

    const acceptMutation = useMutation({
        mutationFn: () => acceptInviteApi(token!),
        onSuccess: () => {
            setAccepted(true);
            setTimeout(() => navigate("/dashboard", { replace: true }), 1500);
        },
    });

    if (!token) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <Card className="max-w-md p-6">
                    <p className="text-sm text-red-600">Invalid invite link.</p>
                    <Button asChild className="mt-4 w-full">
                        <Link to="/dashboard">Go to Dashboard</Link>
                    </Button>
                </Card>
            </div>
        );
    }

    if (inviteLoading || sessionLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-muted-foreground">Loading invite…</p>
            </div>
        );
    }

    if (inviteError || !invite) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <Card className="max-w-md p-6">
                    <h1 className="text-lg font-semibold">Invite valid nahi hai</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Ye link expire ho gaya hai, use ho chuka hai, ya galat hai.
                    </p>
                    <Button asChild className="mt-4 w-full">
                        <Link to="/dashboard">Dashboard pe jao</Link>
                    </Button>
                </Card>
            </div>
        );
    }

    if (accepted) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <Card className="max-w-md p-6">
                    <h1 className="text-lg font-semibold text-green-700">
                        ✅ Invite accept ho gaya!
                    </h1>
                    <p className="mt-2 text-sm">
                        Aap "<strong>{invite.tree.name}</strong>" family tree mein{" "}
                        <strong>{invite.role}</strong> ke roop mein join ho gaye hain.
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Dashboard pe redirect ho raha hai…
                    </p>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <Card className="w-full max-w-md p-6">
                <h1 className="text-xl font-semibold">Vansh Invite</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Aapko is family tree mein shaamil hone ka nimantran mila hai:
                </p>

                <div className="mt-4 rounded-lg border bg-muted/30 p-4">
                    <p className="font-medium">{invite.tree.name}</p>
                    {invite.tree.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                            {invite.tree.description}
                        </p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                        Role: <strong className="capitalize">{invite.role}</strong>
                    </p>
                </div>

                {acceptMutation.isError && (
                    <p className="mt-3 text-sm text-red-600">
                        Accept nahi ho paya — dobara try karo.
                    </p>
                )}

                <div className="mt-4 flex gap-2">
                    <Button
                        onClick={() => acceptMutation.mutate()}
                        disabled={acceptMutation.isPending}
                        className="flex-1"
                    >
                        {acceptMutation.isPending ? "Accept ho raha hai…" : "Accept Invite"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => navigate("/dashboard")}
                        disabled={acceptMutation.isPending}
                    >
                        Cancel
                    </Button>
                </div>
            </Card>
        </div>
    );
}
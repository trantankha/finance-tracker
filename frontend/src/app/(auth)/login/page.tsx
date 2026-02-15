import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginForm } from "@/features/auth/components/login-form";
import { LoginBranding } from "@/features/auth/components/login-branding";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Login - FinTrack",
    description: "Login to your FinTrack account",
};

import { Suspense } from "react";

export default function LoginPage() {
    return (
        <AuthLayout leftPanelContent={<LoginBranding />}>
            <Suspense fallback={<div>Loading...</div>}>
                <LoginForm />
            </Suspense>
        </AuthLayout>
    );
}

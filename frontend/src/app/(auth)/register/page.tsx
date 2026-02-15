import { AuthLayout } from "@/features/auth/components/auth-layout";
import { RegisterForm } from "@/features/auth/components/register-form";
import { RegisterBranding } from "@/features/auth/components/register-branding";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Register - FinTrack",
    description: "Create your FinTrack account",
};

export default function RegisterPage() {
    return (
        <AuthLayout leftPanelContent={<RegisterBranding />}>
            <RegisterForm />
        </AuthLayout>
    );
}

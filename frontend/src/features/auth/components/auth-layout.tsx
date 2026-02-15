interface AuthLayoutProps {
    children: React.ReactNode;
    leftPanelContent?: React.ReactNode;
}

export function AuthLayout({ children, leftPanelContent }: AuthLayoutProps) {
    return (
        <div className="min-h-screen w-full lg:grid lg:grid-cols-2">
            {/* Left Panel - Branding */}
            <div className="hidden flex-col justify-between bg-[#0a3a2a] p-10 text-white lg:flex relative overflow-hidden">
                {/* Background Gradient/Image layer could go here if needed */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#0a3a2a] to-[#041d15] z-0"></div>

                {/* Content Container */}
                <div className="relative z-10 flex h-full flex-col justify-between">
                    {leftPanelContent}
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex items-center justify-center bg-white p-8">
                <div className="mx-auto w-full max-w-md space-y-6">
                    {children}
                </div>
            </div>
        </div>
    );
}

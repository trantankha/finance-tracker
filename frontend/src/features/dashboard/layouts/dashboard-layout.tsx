import { Header } from "../components/header";
import { Sidebar } from "../components/sidebar";
import { AiChatWidget } from "@/features/ai-advisor/components/ai-chat-widget";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen bg-muted/40">
            <Sidebar />
            <div className="flex flex-1 flex-col md:pl-64 transition-all duration-300 ease-in-out">
                <Header />
                <main className="flex-1 p-6 md:p-8 pt-6">
                    {children}
                </main>
            </div>
            <AiChatWidget />
        </div>
    );
}

import { DashboardView } from "@/components/dashboard-view";
import { Suspense } from "react";

export default function DashboardPage() {
    return (
        <div className="flex flex-col min-h-screen">
            <header className="px-6 h-16 flex items-center border-b bg-background sticky top-0 z-50">
                <div className="font-bold text-xl">CoachFilter</div>
            </header>
            <main className="flex-1 p-6 bg-muted/10">
                <Suspense fallback={<div>Loading...</div>}>
                    <DashboardView />
                </Suspense>
            </main>
        </div>
    );
}

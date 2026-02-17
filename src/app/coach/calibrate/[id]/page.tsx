import { CoachCalibrationFlow } from "@/components/coach-calibration-flow";
import { Suspense } from "react";

export default async function CoachCalibrationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    return (
        <div className="flex flex-col min-h-screen bg-muted/20">
            <header className="px-6 h-16 flex items-center border-b bg-background">
                <div className="font-bold text-xl">CoachFilter</div>
            </header>
            <main className="flex-1 p-6 flex justify-center items-start pt-12">
                <CoachCalibrationFlow objectiveId={id} />
            </main>
        </div>
    );
}

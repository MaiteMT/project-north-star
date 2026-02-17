import { CreateObjectiveForm } from "@/components/create-objective-form";

export default function NewObjectivePage() {
    return (
        <div className="container max-w-2xl mx-auto py-12 px-6">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight mb-2">Create a New Objective</h1>
                <p className="text-muted-foreground">
                    Define what you want to learn or achieve. We'll help you filter the noise.
                </p>
            </div>
            <CreateObjectiveForm />
        </div>
    );
}

import { Loader2 } from "lucide-react";

export default function Loading() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" /> 
            <span className="text-sm font-medium text-gray-500 animate-pulse">
                Gathering your boards...
            </span>
        </div>
    );
}
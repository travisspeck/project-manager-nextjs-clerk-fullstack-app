import { Loader2 } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full gap-3 bg-white dark:bg-black">
      <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      <span className="text-sm font-medium text-gray-500">
        Loading...
      </span>
    </div>
  );
}
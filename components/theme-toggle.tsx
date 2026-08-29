"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from '@teispace/next-themes';
import { useEffect, useState } from "react";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Wait until mounted on the client to avoid hydration mismatch
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="w-9 h-9 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />;
    }

    return (
        <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-1 flex items-center justify-center rounded-md bg-gray-100 dark:bg-gray-800 text-xs hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700"
            aria-label="Toggle dark mode"
        >
            {theme === "dark" ? (
                <Sun size={15} className="text-cream-500 animate-in fade-in zoom-in-75 duration-200" />
            ) : (
                <Moon size={15} className="text-gray-700 dark:text-gray-300 animate-in fade-in zoom-in-75 duration-200" />
            )}
        </button>
    );
}
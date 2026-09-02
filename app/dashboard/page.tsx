"use client";

import Navbar from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlan } from "@/lib/contexts/PlanContext";
import { useBoards } from "@/lib/hooks/useBoards";
import { Board, ColumnWithTasks, Task } from "@/lib/supabase/models";
import { useUser } from "@clerk/nextjs";
import { ChartColumn, Filter, Grid3x3, Kanban, List, Loader2, Plus, Rocket, Search } from "lucide-react";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
import { useState } from "react";

export default function DashboardPage() {
    const {user} = useUser();
    const {createBoard, boards, loading, error} = useBoards();
    const router = useRouter();
    const {isFreeUser} = usePlan();
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [showUpgradeDialog, setShowUpgradeDialog] = useState<boolean>(false);

    const [filters, setFilters] = useState({
        search: "",
        dateRange: {
            start: null as string | null,
            end: null as string | null,
        },
        taskCount: {
            min: null as number | null,
            max: null as number | null,
        },
    });

    const canCreateBoard = !isFreeUser || boards.length < 3;

    interface BoardWithColumnsAndTasks extends Board {
        columns: ColumnWithTasks[];
    }

    const boardsWithTaskCount = (boards as BoardWithColumnsAndTasks[]).map((board) => {
        const totalTasks = board.columns?.reduce((sum: number, col: any) => {
            return sum + (col.tasks?.length || 0);
        }, 0) || 0;
        return {
            ...board,
            taskCount: totalTasks,
        };
    })

    const totalTaskCount = boardsWithTaskCount.reduce((sum, board) => {
        return sum + board.taskCount;
    }, 0);

    const filteredBoards = boardsWithTaskCount.filter((board) => {
   
        const matchesSearch = board.title
            .toLowerCase()
            .includes(filters.search.toLocaleLowerCase());

        const matchesDateRange =
            (!filters.dateRange.start ||
                new Date(board.created_at) >= new Date(filters.dateRange.start)) &&
            (!filters.dateRange.end ||
                new Date(board.created_at) <= new Date(filters.dateRange.end));

        const matchesTaskCount =
            (filters.taskCount.min === null || board.taskCount >= filters.taskCount.min) &&
            (filters.taskCount.max === null || board.taskCount <= filters.taskCount.max);

        return matchesTaskCount && matchesSearch && matchesDateRange;
    });

    function clearFilters() {
        setFilters({
            search: "",
            dateRange: {
                start: null as string | null,
                end: null as string | null,
            },
            taskCount: {
                min: null as number | null,
                max: null as number | null,
            },
        });
    }

    const handleCreateBoard = async () => {
        if (!canCreateBoard) {
            setShowUpgradeDialog(true);
            return;
        }

        await createBoard({title: "New Board"});
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
            {/* animate-spin keeps the loader rotating smoothly */}
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" /> 
            {/* animate-pulse adds a premium fading text effect */}
            <span className="text-sm font-medium text-gray-500 animate-pulse">
                Gathering your boards...
            </span>
        </div>
        )
    }

    if (error) {
        return (
            <div>
                <h2>Error Loading Boards</h2>
                <p>{error}</p>
            </div>
        );
    }

    if (!user) {
        redirect("/");
    }

    const isNewBoard = (createdAtString: string) => {
        const createdDate = new Date(createdAtString).getTime();
        const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
        return Date.now() - createdDate < sevenDaysInMs;
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="container mx-auto px-4 py-6 sm:py-8">
                <div className="mb-6 sm:mb-8">
                    {/* <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2"> */}
                    <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                        Welcome back,{" "}
                        {user?.firstName ?? user?.emailAddresses[0].emailAddress}!
                    </h1>
                    <p className="text-gray-600">
                        Here's what's happening with your boards today.
                    </p>
                    {/* <Button className="w-full sm:w-auto" onClick={handleCreateBoard}>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Board
                    </Button> */}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <Card>
                        <CardContent className="p-4 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-600">Total Boards</p>
                                    <p className="text-xl sm:text-2xl font-bold">{boards.length}</p>
                                </div>
                                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <Kanban className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                                       <Card>
                        <CardContent className="p-4 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-600">Active Projects</p>
                                    <p className="text-xl sm:text-2xl font-bold">{boards.length}</p>
                                </div>
                                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-green-100 rounded-lg flex items-center justify-center">
                                    <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-600">Recent Activity</p>
                                    <p className="text-xl sm:text-2xl font-bold">
                                        {boards.filter((board) =>{
                                            const updatedAt = new Date(board.updated_at);
                                            const oneWeekAgo = new Date();
                                            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                                            return updatedAt > oneWeekAgo;
                                        }).length}
                                    </p>
                                </div>
                                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                    <ChartColumn className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-600">Total Tasks</p>
                                    <p className="text-xl sm:text-2xl font-bold">{totalTaskCount}</p>
                                </div>
                                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <Kanban className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Boards */}
                <div className="mb-6 sm:mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-4 sm:space-y-0">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold">Your Boards</h2>
                            <p className="text-gray-600">Manage your projects and tasks</p>
                            {isFreeUser && (
                                <p className="text-sm text-gray-500 mt-1">Free plan: {boards.length}/3 used</p>
                            )}
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                            <div className="flex items-center space-x-2 rounded border p-1">
                                <Button
                                    variant={viewMode === "grid" ? "default" : "ghost"}
                                    size="sm"
                                    onClick={() => setViewMode("grid")}
                                >
                                    <Grid3x3 />
                                </Button>
                                <Button
                                    variant={viewMode === "list" ? "default" : "ghost"}
                                    size="sm"
                                    onClick={() => setViewMode("list")}
                                >
                                    <List />
                                </Button>
                            </div>
                            <Button 
                                variant="outline"
                                size="sm"    
                                onClick={() => setIsFilterOpen(true)}
                            >
                                <Filter />
                                Filter
                            </Button>

                            <Button onClick={handleCreateBoard}>
                                <Plus />
                                Create Board
                            </Button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative mb-4 sm:mb-6">
                        <Search className="absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <div className="relative">
                            <Input
                                id="search"
                                placeholder="Search boards..."
                                className="w-full pl-10 pr-10"
                                value={filters.search}
                                onChange={(e) =>
                                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                                }
                            />
                            {filters.search && (
                                <button
                                    type="button"
                                    onClick={() => setFilters((prev) => ({ ...prev, search: "" }))}
                                    className="absolute right-2 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-gray-200 text-gray-600 transition hover:bg-gray-300"
                                    aria-label="Clear search"
                                >
                                    <span className="text-base leading-none">×</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Boards Grid/List */}
                    {boards.length === 0 ? (
                        <div>No boards yet.</div>
                    ) : viewMode === "grid" ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                            {filteredBoards.map((board, key) => (
                                <Link href={`/boards/${board.id}`} key={key}>
                                    <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center justify-between">
                                                <div className={`w-4 h-4 ${board.color} rounded`}></div>
                                                {/* <Badge className="text-xs" variant="secondary">New</Badge> */}
                                                {isNewBoard(board.created_at) && (
                                                    <Badge className="text-xs" variant="secondary">New</Badge>
                                                )}
                                            </div>
                                        </CardHeader>
                                        <CardContent className="p-4 sm:p-6">
                                            <CardTitle className="text-base sm:text-lg mb-2 group-hover:text-blue-600 transition-colors">
                                                {board.title}
                                            </CardTitle>
                                            <CardDescription className="text-sm mb-4">
                                                {board.description}
                                            </CardDescription>
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500 space-y-1 sm:space-y-0">
                                                <span>
                                                    Created{" "}
                                                    {new Date(board.created_at).toLocaleDateString()}
                                                </span>
                                                <span>
                                                    Updated{" "}
                                                    {new Date(board.updated_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}

                            <Card 
                                onClick={handleCreateBoard}
                                role="button"
                                tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            handleCreateBoard();
                                        }
                                    }}
                                className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors cursor-pointer group"
                            >
                                <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                                    <Plus className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400 group-hover:text-blue-600 mb-2" />
                                    <p className="text-sm sm:text-base text-gray-600 group-hover:text-blue-600 font-medium">Create new board</p>
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                        <div>
                            {boards.map((board, key) => (
                                <div key={key} className={key > 0 ? "mt-4" : ""}>
                                    <Link href={`/boards/${board.id}`}>
                                        <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                                            <CardHeader className="pb-3">
                                                <div className="flex items-center justify-between">
                                                    <div className={`w-4 h-4 ${board.color} rounded`}></div>
                                                    <Badge className="text-xs" variant="secondary">New</Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="p-4 sm:p-6">
                                                <CardTitle className="text-base sm:text-lg mb-2 group-hover:text-blue-600 transition-colors">
                                                    {board.title}
                                                </CardTitle>
                                                <CardDescription className="text-sm mb-4">
                                                    {board.description}
                                                </CardDescription>
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500 space-y-1 sm:space-y-0">
                                                    <span>
                                                        Created{" "}
                                                        {new Date(board.created_at).toLocaleDateString()}
                                                    </span>
                                                    <span>
                                                        Updated{" "}
                                                        {new Date(board.updated_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                </div>
                            ))}

                            <Card className="mt-4 border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors cursor-pointer group">
                                <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                                    <Plus className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400 group-hover:text-blue-600 mb-2" />
                                    <p className="text-sm sm:text-base text-gray-600 group-hover:text-blue-600 font-medium">Create new board</p>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </main>

            {/* Filter Dialog */}
            <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <DialogContent className="w-[95vw] max-w-[425px] mx-auto">
                    <DialogHeader>
                        <DialogTitle>Filter Boards</DialogTitle>
                        <p className="text-sm text-gray-600">Filter boards by title, date, or task count.</p>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Search</Label>
                            <div className="relative">
                                <Input 
                                    id="search" 
                                    placeholder="Search board titles..."
                                    value={filters.search}
                                    className="pr-10"
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            setIsFilterOpen(false);
                                        }
                                    }}
                                    onChange={(e) =>
                                        setFilters((prev) => ({ ...prev, search: e.target.value }))
                                    }
                                />
                                {filters.search && (
                                    <button
                                        type="button"
                                        onClick={() => setFilters((prev) => ({ ...prev, search: "" }))}
                                        className="absolute right-2 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-gray-200 text-gray-600 transition hover:bg-gray-300"
                                        aria-label="Clear search"
                                    >
                                        <span className="text-base leading-none">×</span>
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Date Range</Label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                    <Label className="text-xs">Start Date</Label>
                                    <Input 
                                        type="date"
                                        onChange={(e) => 
                                            setFilters((prev) => ({
                                                ...prev, 
                                                dateRange: {
                                                    ...prev.dateRange,
                                                    start: e.target.value || null,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                                <div>
                                    <Label className="text-xs">End Date</Label>
                                    <Input 
                                        type="date"
                                        onChange={(e) => 
                                            setFilters((prev) => ({
                                                ...prev, 
                                                dateRange: {
                                                    ...prev.dateRange,
                                                    end: e.target.value || null,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Task Count</Label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                    <Label className="text-xs">Minimum</Label>
                                    <Input 
                                        type="number"
                                        min="0"
                                        placeholder="Min tasks"
                                        value={filters.taskCount.min ?? ""}
                                        onChange={(e) => 
                                            setFilters((prev) => ({
                                                ...prev, 
                                                taskCount: {
                                                    ...prev.taskCount,
                                                    min: e.target.value ? Number(e.target.value) : null,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                                <div>
                                    <Label className="text-xs">Maximum</Label>
                                    <Input 
                                        type="number"
                                        min="0"
                                        placeholder="Max tasks"
                                        value={filters.taskCount.max ?? ""}
                                        onChange={(e) => 
                                            setFilters((prev) => ({
                                                ...prev, 
                                                taskCount: {
                                                    ...prev.taskCount,
                                                    max: e.target.value ? Number(e.target.value) : null,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row justify-between pt-4 space-y-2 sm:space-y-0 sm:space-x-2">
                            <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
                            <Button onClick={() => setIsFilterOpen(false)}>Apply Filters</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
                <DialogContent className="w-[95vw] max-w-[425px] mx-auto">
                    <DialogHeader>
                        <DialogTitle>Upgrade to Create More Boards</DialogTitle>
                        <p className="text-sm text-gray-600">
                            Free users can only create three boards. Upgrade to Pro or Enterprise to create unlimited boards.
                        </p>
                    </DialogHeader>
                    <div className="flex justify-end space-x-4 pt-4">
                        <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>Cancel</Button>
                        <Button onClick={() => router.push("/pricing")}>View Plans</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
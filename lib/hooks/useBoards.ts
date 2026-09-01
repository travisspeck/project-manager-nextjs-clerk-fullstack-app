// "use client";

// import { useUser } from "@clerk/nextjs";
// import {
//   boardDataService,
//   boardService,
//   columnService,
//   taskService,
// } from "../services";
// import { useEffect, useState } from "react";
// import { Board, Column, ColumnWithTasks, Task } from "../supabase/models";
// import { useSupabase } from "../supabase/SupabaseProvider";

// export function useBoards() {
//     const { user } = useUser();
//     const {supabase} = useSupabase();
//     const [boards, setBoards] = useState<Board[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);

//     useEffect(() => {
//         if (user) {
//             loadBoards();
//         }
//     }, [user, supabase]);

//     async function loadBoards() {
//         if (!user) return;

//         try {
//             setLoading(true);
//             setError(null);
//             const data = await boardService.getBoards(supabase!, user.id);
//             setBoards(data);
//         } catch (err) {
//             setError(err instanceof Error ? err.message : "Failed to load board.");
//         } finally {
//             setLoading(false);
//         }
//     }

//     async function createBoard(boardData: {
//         title: string,
//         description?: string,
//         color?: string,
//     }) {

//         if (!user) throw new Error("User not authenticated");

//         try {
//             const newBoard = await boardDataService.createBoardWithDefaultColumns(
//                 supabase!,
//                 {
//                     ...boardData,
//                     userId: user?.id,
//                 }
//             );
//             setBoards((prev) => [newBoard, ...prev]);
//         } catch (err) {
//             setError(err instanceof Error ? err.message : "Failed to create board.");
//         }
//     }
//     return (
//         { boards, loading, error, createBoard }
//     );
// }

// export function useBoard(boardId: string) {
//     const {supabase} = useSupabase();
//     const {user} = useUser();
//     const [board, setBoard] = useState<Board | null>(null);
//     const [columns, setColumns] = useState<ColumnWithTasks[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);

//     useEffect(() => {
//         if (boardId) {
//             loadBoard();
//         }
//     }, [boardId, supabase]);

//     async function loadBoard() {
//         if (!boardId) return;

//         try {
//             setLoading(true);
//             setError(null);
//             const data = await boardDataService.getBoardWithColumns(
//                 supabase!, 
//                 boardId
//             );
//             setBoard(data.board);
//             setColumns(data.columnsWithTasks);
//         } catch (err) {
//             setError(err instanceof Error ? err.message : "Failed to load board.");
//         } finally {
//             setLoading(false);
//         }
//     }

//     async function updateBoard(boardId: string, updates: Partial<Board>) {
//         try {
//             const updatedBoard = await boardService.updateBoard(
//                 supabase!,
//                 boardId,
//                 updates
//             );
//             setBoard(updatedBoard);
//             return updatedBoard;
//         } catch (err) {
//             setError(
//                 err instanceof Error ? err.message : "Failed to update the board."
//             );
//         }
//     }

//     async function createRealTask(
//         columnId: string,
//         taskData: {
//             title: string;
//             description?: string;
//             assignee?: string;
//             dueDate?: string;
//             priority?: "low" | "medium" | "high";
//         }
//     ) {
//         try {
//             const newTask = await taskService.createTask(supabase!, {
//                 title: taskData.title,
//                 description: taskData.description || null,
//                 assignee: taskData.assignee || null,
//                 due_date: taskData.dueDate || null,
//                 column_id: columnId,
//                 sort_order:
//                     columns.find((col) => col.id === columnId)?.tasks.length || 0,
//                     priority: taskData.priority || "medium",
//             });

//             setColumns((prev) => 
//                 prev.map((col) => 
//                     col.id === columnId ? {...col, tasks: [...col.tasks, newTask]} : col
//                 )
//             );
//             return newTask;
//         } catch (err) {
//             setError(
//                 err instanceof Error ? err.message : "Failed to create the task."
//             );
//         }
//     }

//     async function updateTask(taskId: string, updates: Partial<Task>) {
//         try {
//             const updatedTask = await taskService.updateTask(
//                 supabase!,
//                 taskId,
//                 updates
//             );

//             setColumns((prevColumns) =>
//                 prevColumns.map((col) => ({
//                     ...col,
//                     tasks: col.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
//                 }))
//             );

//             return updatedTask;
//         } catch (err) {
//             setError(
//                 err instanceof Error ? err.message : "Failed to update the board."
//             );
//         }
//     }

//     async function moveTask(
//         taskId: string,
//         newColumnId: string,
//         newOrder: number
//     ) {
//         try {
//             await taskService.moveTask(supabase!, taskId, newColumnId, newOrder);

//             setColumns((prev) => {
//                 const newColumns = [...prev]

//                 // Find and remove task from the old column
//                 let taskToMove: Task | null = null;
//                 for (const col of newColumns) {
//                     const taskIndex = col.tasks.findIndex((task) => task.id === taskId);
//                     if (taskIndex !== -1) {
//                         taskToMove = col.tasks[taskIndex]
//                         col.tasks.splice(taskIndex,1);
//                         break;
//                     }
//                 }

//                 if (taskToMove) {
//                     // Add task to new column
//                     const targetColumn = newColumns.find((col) => col.id === newColumnId);
//                     if (targetColumn) {
//                         targetColumn.tasks.splice(newOrder, 0, taskToMove);
//                     }
//                 }

//                 return newColumns;
//             });

//         } catch (err) {
//             setError(
//                 err instanceof Error ? err.message : "Failed to move task."
//             );
//         }
//     }

//     async function createColumn(title: string) {
//         if (!board || !user) throw new Error("Board not loaded");

//         try {
//             const newColumn = await columnService.createColumn(supabase!, {
//                 title,
//                 board_id: board.id,
//                 sort_order: columns.length,
//                 user_id: user.id,
//             });

//             setColumns((prev) => [...prev, { ...newColumn, tasks: [] }]);
//             return newColumn;
//         } catch (err) {
//             setError(err instanceof Error ? err.message : "Failed to create column.");
//         }
//     }

//     async function updateColumn(columnId: string, title: string) {

//         try {
//             const updatedColumn = await columnService.updateColumnTitle(
//                 supabase!, 
//                 columnId, 
//                 title
//             );

//             setColumns((prev) => prev.map((col) => col.id === columnId ? {...col, ...updatedColumn} : col))

//             return updatedColumn;

//         } catch (err) {
//             setError(err instanceof Error ? err.message : "Failed to create column.");
//         }
//     }

//     return {
//         board,
//         columns,
//         loading,
//         error,
//         updateBoard,
//         createRealTask,
//         setColumns,
//         moveTask,
//         createColumn,
//         updateColumn,
//         updateTask,
//     };

// }

"use client";

import { useUser } from "@clerk/nextjs";
import {
  boardDataService,
  boardService,
  checklistService,
  columnService,
  taskService,
} from "../services";
import { useEffect, useState, useRef } from "react";
import { Board, Column, ColumnWithTasks, Task } from "../supabase/models";
import { useSupabase } from "../supabase/SupabaseProvider";

export function useBoards() {
    const { user } = useUser();
    const { supabase, isLoadingAuth } = useSupabase();
    const [boards, setBoards] = useState<Board[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Safety lock tracker to prevent recursive re-fetches
    const hasFetched = useRef(false);

    async function loadBoards() {
        if (!user || !supabase) return;

        try {
            setLoading(true);
            setError(null);
            const data = await boardService.getBoards(supabase, user.id);
            setBoards(data ?? []);
        } catch (err) {
            console.error("Error loading boards:", err);
            setError(err instanceof Error ? err.message : "Failed to load boards.");
            hasFetched.current = false; // Reset lock on structural fail
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // Strict guard clause: Bail out if anything is missing or loading
        if (isLoadingAuth || !supabase || !user) return;
        
        // Ensure this only triggers exactly ONCE per session lifecycle
        if (hasFetched.current) return;
        hasFetched.current = true;

        void loadBoards();
    }, [user, supabase, isLoadingAuth]);

    async function createBoard(boardData: {
        title: string,
        description?: string,
        color?: string,
    }) {
        if (!user || !supabase) throw new Error("Authentication or client context missing");

        try {
            const newBoard = await boardDataService.createBoardWithDefaultColumns(
                supabase,
                {
                    ...boardData,
                    userId: user.id,
                }
            );
            setBoards((prev) => [newBoard, ...prev]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create board.");
        }
    }

    return { boards, loading, error, createBoard };
}

export function useBoard(boardId: string) {
    const { supabase, isLoadingAuth } = useSupabase();
    const { user } = useUser();
    const [board, setBoard] = useState<Board | null>(null);
    const [columns, setColumns] = useState<ColumnWithTasks[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Safety lock tracker per unique boardId
    const lastFetchedId = useRef<string | null>(null);

    async function loadBoard() {
        if (!boardId || !supabase || !user) return;

        try {
            setError(null);
            const data = await boardDataService.getBoardWithColumns(supabase, boardId);
            setBoard(data?.board ?? null);
            setColumns(data?.columnsWithTasks ?? []);
        } catch (err) {
            console.error("Error loading board:", err);
            setError(err instanceof Error ? err.message : "Failed to load board.");
            lastFetchedId.current = null; // Clear lock on structural fail
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (boardId && lastFetchedId.current !== boardId) {
            setLoading(true);
        }

        if (isLoadingAuth || !supabase || !boardId || !user) return;
        
        // Prevent multi-firing if we've already fetched this boardId
        if (lastFetchedId.current === boardId) return;
        lastFetchedId.current = boardId;

        void loadBoard();
    }, [boardId, supabase, isLoadingAuth, user]);

    async function updateBoard(targetId: string, updates: Partial<Board>) {
        if (!supabase) return;
        try {
            const updatedBoard = await boardService.updateBoard(supabase, targetId, updates);
            setBoard(updatedBoard);
            return updatedBoard;
        } catch (err) {
            const sbError = err as {
                code?: string;
                message?: string;
                details?: string;
                hint?: string;
            } | null;

            if (sbError) {
                console.error("Supabase Error Code:", sbError.code);
                console.error("Supabase Error Message:", sbError.message);
                console.error("Supabase Error Details:", sbError.details);
                console.error("Supabase Error Hint:", sbError.hint);
            } else {
                console.error("Failed to update the board in database:", err);
            }

            setError(err instanceof Error ? err.message : "Failed to update the board.");
        }
    }

    async function createRealTask(
        columnId: string,
        taskData: {
            title: string;
            description?: string;
            assignee?: string;
            dueDate?: string;
            priority?: "low" | "medium" | "high";
        }
    ) {
        if (!supabase) return;
        try {
            const newTask = await taskService.createTask(supabase, {
                title: taskData.title,
                description: taskData.description || null,
                assignee: taskData.assignee || null,
                due_date: taskData.dueDate || null,
                column_id: columnId,
                sort_order: columns.find((col) => col.id === columnId)?.tasks.length || 0,
                priority: taskData.priority || "medium",
            });

            setColumns((prev) => 
                prev.map((col) => 
                    col.id === columnId ? {...col, tasks: [...col.tasks, newTask]} : col
                )
            );
            return newTask;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create the task.");
        }
    }

    async function updateTask(taskId: string, updates: Partial<Task>) {
        if (!supabase) return;
        try {
            const updatedTask = await taskService.updateTask(supabase, taskId, updates);
            setColumns((prevColumns) =>
                prevColumns.map((col) => ({
                    ...col,
                    tasks: col.tasks.map((t) =>
                        t.id === taskId
                            ? { ...t, ...updatedTask, checklist: t.checklist ?? updatedTask.checklist }
                            : t
                    ),
                }))
            );
            return updatedTask;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update the task.");
        }
    }

    async function moveTask(taskId: string, newColumnId: string, newOrder: number) {
        if (!supabase) return;
        try {
            await taskService.moveTask(supabase, taskId, newColumnId, newOrder);
            setColumns((prev) => {
                const newColumns = [...prev];
                let taskToMove: Task | null = null;
                
                for (const col of newColumns) {
                    const taskIndex = col.tasks.findIndex((task) => task.id === taskId);
                    if (taskIndex !== -1) {
                        taskToMove = col.tasks[taskIndex];
                        col.tasks.splice(taskIndex, 1);
                        break;
                    }
                }

                if (taskToMove) {
                    const targetColumn = newColumns.find((col) => col.id === newColumnId);
                    if (targetColumn) {
                        targetColumn.tasks.splice(newOrder, 0, taskToMove);
                    }
                }
                return newColumns;
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to move task.");
        }
    }

    async function createColumn(title: string) {
        if (!board || !user || !supabase) throw new Error("Board context not ready");
        try {
            const newColumn = await columnService.createColumn(supabase, {
                title,
                board_id: board.id,
                sort_order: columns.length,
                user_id: user.id,
            });
            setColumns((prev) => [...prev, { ...newColumn, tasks: [] }]);
            return newColumn;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create column.");
        }
    }

    async function updateColumn(columnId: string, title: string) {
        if (!supabase) return;
        try {
            const updatedColumn = await columnService.updateColumnTitle(supabase, columnId, title);
            setColumns((prev) => prev.map((col) => col.id === columnId ? {...col, ...updatedColumn} : col));
            return updatedColumn;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update column.");
        }
    }

    async function addChecklistItem(taskId: string, title: string) {
        if (!supabase) return;
        try {
            const currentTask = columns
                .flatMap((col) => col.tasks)
                .find((task) => String(task.id) === String(taskId));

            const currentLength = currentTask?.checklist?.length || 0;
            const newItem = await checklistService.addChecklistItem(supabase, taskId, title, currentLength);

            setColumns((prev) => {
                let parentColumnId = "";
                for (const col of prev) {
                    const foundTask = col.tasks.find((task) => String(task.id) === String(taskId));
                    if (foundTask) {
                        parentColumnId = col.id;
                        break;
                    }
                }

                if (!parentColumnId) {
                    return prev;
                }

                return prev.map((col) =>
                    col.id !== parentColumnId
                        ? col
                        : {
                            ...col,
                            tasks: col.tasks.map((task) =>
                                String(task.id) === String(taskId)
                                    ? { ...task, checklist: [...(task.checklist || []), newItem] }
                                    : task
                            ),
                        }
                );
            });

            return newItem;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to add checklist item.");
        }
    }

    async function toggleChecklistItem(taskId: string, itemId: string, isCompleted: boolean) {
        if (!supabase) return;
        try {
            const updatedItem = await checklistService.updateChecklistItem(supabase, itemId, { is_completed: isCompleted });

            setColumns(prev => prev.map(col => ({
                ...col,
                tasks: col.tasks.map(t => t.id !== taskId ? t : {
                    ...t,
                    checklist: (t.checklist || []).map(item => String(item.id) === String(itemId) ? updatedItem : item)
                })
            })));
            return updatedItem;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to toggle checklist item.");
        }
    }

    async function updateChecklistItem(taskId: string, itemId: string, updates: Partial<{ title: string; is_completed: boolean }>) {
        if (!supabase) return;
        try {
            const updatedItem = await checklistService.updateChecklistItem(supabase, itemId, updates);

            setColumns(prev => prev.map(col => ({
                ...col,
                tasks: col.tasks.map(t => t.id !== taskId ? t : {
                    ...t,
                    checklist: (t.checklist || []).map(item => String(item.id) === String(itemId) ? updatedItem : item)
                })
            })));
            return updatedItem;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update checklist item.");
        }
    }

    return {
        board,
        columns,
        loading,
        error,
        updateBoard,
        createRealTask,
        setColumns,
        moveTask,
        createColumn,
        updateColumn,
        updateTask,
        addChecklistItem,
        toggleChecklistItem,
        updateChecklistItem
    };
}

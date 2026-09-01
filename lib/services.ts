import { Board, ChecklistItem, Column, Task } from "./supabase/models";
import { SupabaseClient } from "@supabase/supabase-js";

export const boardService = {
        async getBoard(supabase : SupabaseClient, boardId: string): Promise<Board> {
        const { data, error} = await supabase
            .from("boards")
            .select("*")
            .eq("id", boardId)
            .single();

        if (error) throw error;

        return data;
    },
    async getBoards(supabase : SupabaseClient, userId: string): Promise<Board[]> {
        const { data, error} = await supabase
            .from("boards")
            .select(`
                *,
                columns (
                    id,
                    tasks (
                        id
                    )
                )
            `)
            .eq("user_id", userId)
            .order("created_at", {ascending: false});

        if (error) throw error;

        return data || [];
    },
    async createBoard(
        supabase : SupabaseClient,
        board: Omit<Board, "id" | "created_at" | "updated_at">
    ): Promise<Board> {
        const {data,error} = await supabase
            .from("boards")
            .insert(board)
            .select()
            .single();

        if (error) throw error;

        return data;
    },
    // async updateBoard(
    //     supabase: SupabaseClient,
    //     boardId: string,
    //     updates: Partial<Board>
    // ): Promise<Board> {
    //     const { data, error } = await supabase
    //         .from("boards")
    //         .update({ ...updates, updated_at: new Date().toISOString() })
    //         .eq("id", boardId)
    //         .select()
    //         .single();

    //     if (error) throw error;
    //     return data;
    // },
    async updateBoard(
        supabase: SupabaseClient,
        boardId: string,
        updates: Partial<Board>
    ): Promise<Board> {

        const payload: any = {
            updated_at: new Date().toISOString()
        };

        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.description !== undefined) payload.description = updates.description;
        if (updates.color !== undefined) payload.color = updates.color;

        const { data, error } = await supabase
            .from("boards")
            .update(payload)
            .eq("id", boardId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },
};

export const columnService = {
    async getColumns(supabase : SupabaseClient, boardId: string): Promise<Column[]> {
        const { data, error} = await supabase
            .from("columns")
            .select("*")
            .eq("board_id", boardId)
            .order("sort_order", {ascending: true});

        if (error) throw error;

        return data || [];
    },

    async createColumn(
        supabase : SupabaseClient,
        column: Omit<Column, "id" | "created_at">
    ): Promise<Column> {
        const {data,error} = await supabase
            .from("columns")
            .insert(column)
            .select()
            .single();

        if (error) throw error;

        return data;
    },

    async updateColumnTitle(
        supabase: SupabaseClient,
        columnId: string,
        title: string,
    ): Promise<Column> {
        const { data, error } = await supabase
            .from("columns")
            .update({ title })
            .eq("id", columnId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },
};

export const taskService = {
    
    async getTasksByBoard(supabase : SupabaseClient, boardId: string): Promise<Task[]> {
        const { data, error} = await supabase
            .from("tasks")
            .select(
                `
                *,
                columns!inner(board_id),
                checklist: checklist_items (
                    id,
                    task_id,
                    title,
                    is_completed,
                    sort_order,
                    created_at
                )
                `
            )
            .eq("columns.board_id", boardId)
            // 1. Sort the tasks themselves by their column position layout
            .order("sort_order", { ascending: true })
            // 2. 🚨 CRUCIAL FIX: Ensure checklist items are delivered in chronological sort order
            .order("sort_order", { foreignTable: "checklist_items", ascending: true });

        if (error) throw error;

        return data || [];
    },
    
    async createTask(
        supabase : SupabaseClient,
        task: Omit<Task, "id" | "created_at" | "updated_at">
    ): Promise<Task> {
        const {data,error} = await supabase
            .from("tasks")
            .insert(task)
            .select()
            .single();

        if (error) throw error;

        return data;
    },

    async updateTask(
        supabase: SupabaseClient,
        taskId: string,
        updates: Partial<Task>
    ): Promise<Task> {
        const { columns, ...pureUpdates } = updates as any;

        const { data, error } = await supabase
            .from("tasks")
            .update(pureUpdates)
            .eq("id", taskId)
            .select()
            .single();

        if (error) {
            console.error("Supabase Error Details:", error.message, error.hint);
            throw error;
        }
        return data;
    },

    async moveTask(
        supabase: SupabaseClient, 
        taskId: string, 
        newColumnId: string, 
        newOrder: number
    ) {
        // 1. Fetch ALL current tasks in the target column sorted by current order
        const { data: tasks, error: fetchError } = await supabase
            .from("tasks")
            .select("id, sort_order")
            .eq("column_id", Number(newColumnId))
            .order("sort_order", { ascending: true });

        if (fetchError) throw fetchError;

        // 2. Filter out the dragging task if it already lived in this column
        const cleanTasks = (tasks || []).filter(t => String(t.id) !== String(taskId));

        // 3. Inject our moving task right into its precise target array position
        cleanTasks.splice(newOrder, 0, { id: taskId, sort_order: newOrder });

        // 4. Batch-save the newly recalculated continuous positions back into your Supabase database
        const updates = cleanTasks.map((task, idx) => 
            supabase
                .from("tasks")
                .update({ 
                    column_id: Number(newColumnId), 
                    sort_order: idx // Enforces sequential numbers: 0, 1, 2, 3...
                })
                .eq("id", Number(task.id))
        );

        // Run updates simultaneously
        await Promise.all(updates);
    }
};

export const boardDataService = {

    async getBoardWithColumns(
        supabase: SupabaseClient,
        boardId: string,
    ) {
        const [board, columns] = await Promise.all([
            boardService.getBoard(supabase, boardId),
            columnService.getColumns(supabase, boardId)
        ]);
        if (!board) throw new Error("Board not found.");

        const tasks = await taskService.getTasksByBoard(supabase, boardId);

        // 1. Sort columns by sort_order ascending
        const sortedColumns = [...columns].sort((a, b) => a.sort_order - b.sort_order);

        // 2. Map through columns and sort their individual filtered tasks array
        const columnsWithTasks = sortedColumns.map((column) => {
            const filteredTasks = tasks
                .filter((task) => task.column_id === column.id)
                // 🚨 CRUCIAL FIX: Sort tasks by sort_order ascending
                .sort((a, b) => a.sort_order - b.sort_order);

            return {
                ...column,
                tasks: filteredTasks
            };
        });

        return {
            board,
            columnsWithTasks,
        };
    },

    async createBoardWithDefaultColumns(
        supabase: SupabaseClient,
        boardData: {
            title: string;
            description?: string;
            color?: string;
            userId: string;
        }
    ) {
        const board = await boardService.createBoard(
            supabase, {
            title: boardData.title,
            description: boardData.description || null,
            color: boardData.color || "bg-blue-500",
            user_id: boardData.userId,
        });

        const defaultColumns = [
            {title: "To Do", sort_order: 0},
            {title: "In Progress", sort_order: 1},
            {title: "Review", sort_order: 2},
            {title: "Done", sort_order: 3},
        ];

        await Promise.all(
            defaultColumns.map((column) => 
                columnService.createColumn(supabase, {
                    ...column, 
                    board_id: board.id,
                    user_id: boardData.userId,
                })
            )
        );
        return board;
    },
};

export const checklistService = {
    async addChecklistItem(supabase: SupabaseClient, taskId: string, title: string, sortOrder: number): Promise<ChecklistItem> {
        const { data, error } = await supabase
            .from("checklist_items")
            .insert({ task_id: Number(taskId), title, sort_order: sortOrder })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateChecklistItem(supabase: SupabaseClient, itemId: string, updates: Partial<ChecklistItem>): Promise<ChecklistItem> {
        const { data, error } = await supabase
            .from("checklist_items")
            .update(updates)
            .eq("id", Number(itemId))
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async deleteChecklistItem(supabase: SupabaseClient, itemId: string): Promise<void> {
        const { error } = await supabase
            .from("checklist_items")
            .delete()
            .eq("id", Number(itemId));

        if (error) throw error;
    }
};

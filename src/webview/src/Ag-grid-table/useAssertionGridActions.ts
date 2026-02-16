import { useCallback, useState } from "react";
import type { GridRow, ActionType } from "./grid.types";

export type GridApiHandlers = {
    check: (row: GridRow) => Promise<Partial<GridRow> & { participants?: GridRow[] }>;
    debug: (row: GridRow) => Promise<Partial<GridRow> & { participants?: GridRow[] }>;
};

export function useAssertionGridActions(handlers: GridApiHandlers) {
    const [loadingByGroup, setLoadingByGroup] = useState<Record<string, boolean>>({});

    const isLoading = useCallback(
        (group: string) => !!loadingByGroup[group],
        [loadingByGroup]
    );

    const runAction = useCallback(
        async (action: ActionType, row: GridRow) => {
            if (!row?.group || isLoading(row.group)) return;

            setLoadingByGroup((p) => ({ ...p, [row.group]: true }));
            try {
                const result =
                    action === "DEBUG" ? await handlers.debug(row) : await handlers.check(row);
                return result;
            } finally {
                setLoadingByGroup((p) => ({ ...p, [row.group]: false }));
            }
        },
        [handlers, isLoading]
    );

    return { isLoading, runAction };
}

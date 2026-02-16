import { useEffect, useMemo, useRef, useState } from "react";
import { Grid } from "q1ve-common-ui";
import type { CellContextMenuEvent, GridApi, GridReadyEvent } from "ag-grid-community";
import type { GridRef } from "q1ve-common-ui/dist/Components/Grid";
import type { SortType } from "q1ve-common-ui/dist/interfaces/CustomHeaderContextMenu";

import "./grid.styles.css";
import type { GridRow } from "./grid.types";
import { initialGridData } from "./grid.data";
import { makeColumnDefs, makeGetNodeChildDetails } from "./grid.columns";
import { updateTreeByGroup } from "./grid.helpers";
import { useAssertionGridActions, type GridApiHandlers } from "./useAssertionGridActions";

const apiHandlers: GridApiHandlers = {
  check: async (row) => {
    await new Promise((r) => setTimeout(r, 1000));
    return {
      an: "2",
      status: "HOLDS",
      complexity: "MEDIUM",
      action: "DEBUG",
      participants: row.participants ?? [],
    };
  },
  debug: async (row) => {
    await new Promise((r) => setTimeout(r, 2000));
    return apiHandlers.check(row);
  },
};

function rafThrottle(fn: () => void) {
  let raf = 0;
  return () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      fn();
    });
  };
}

export default function AgGridAssertionsPage() {
  const [rowData, setRowData] = useState<GridRow[]>(initialGridData);

  const [sortingState, setSortingState] = useState<{ colId: string; sortOrder: SortType }>({
    colId: "an",
    sortOrder: "NOT_SORTED",
  });

  const gridRef = useRef<GridRef>(null);
  const gridApiRef = useRef<GridApi | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const { isLoading, runAction } = useAssertionGridActions(apiHandlers);

  const getNodeChildDetails = useMemo(() => makeGetNodeChildDetails(), []);

  const fitColumns = useMemo(
    () =>
      rafThrottle(() => {
        const api = gridApiRef.current;
        if (!api) return;
        api.doLayout(); 
        api.sizeColumnsToFit();
      }),
    []
  );

  const columnDefs = useMemo(
    () =>
      makeColumnDefs({
        getLoading: isLoading,
        onAction: async (action, row) => {
          const patch = await runAction(action, row);
          if (!patch) return;

          setRowData((prev) => updateTreeByGroup(prev, row.group, patch));

          requestAnimationFrame(() => {
            gridApiRef.current?.refreshCells({ force: true });
            gridApiRef.current?.redrawRows();
            fitColumns();
          });
        },
      }),
    [isLoading, runAction, fitColumns]
  );

  useEffect(() => {
    fitColumns();
  }, [rowData, fitColumns]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      fitColumns();
    });

    ro.observe(el);

    return () => {
      ro.disconnect();
    };
  }, [fitColumns]);

  return (
    <div
      ref={containerRef}
      className="assertions-grid-container"
      style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0 }}
    >
      <Grid
        ref={gridRef}
        id="myGrid"
        className="ag-theme-balham"
        style={{ height: "400px", width: "600px" }}
        rowSelection="single"
        enableSorting={true}
        enableColResize
        headerContextMenu={{
          enableFilter: true,
          overflowx: false,
          overflowy: false,
          // maxHeight: 200,
          width: 200,
          serverSorting: {
            enableSorting: true,
            sortingState,
            onSortChanged: (colId, sortOrder) => {
              setSortingState({ colId, sortOrder });

              const sort =
                sortOrder === "ASC" ? "asc" : sortOrder === "DESC" ? "desc" : undefined;

              // q1ve-common-ui's header context menu intercepts header clicks.
              // Applying the sort model here ensures sorting still works.
              gridApiRef.current?.setSortModel(sort ? [{ colId, sort }] : []);
            },
          },
          onColumnVisiblity: (
            prevState: Record<string, boolean>,
            newState: Record<string, boolean>,
          ) => {
            console.log(prevState, newState, "visibility callback tracker");
          },
          rmbOptions: {
            fitAllColumns: true,
            fitColumn: true,
            showAllCols: true,
          },
          customRmbOptions: [
            {
              label: "Option 1",
              onClick: () => {
                console.log("Option 1");
              },
            },
            {
              label: "Option 2",
              onClick: () => {
                console.log("Option 2");
              },
            },
          ],
        }}
        onCustomContextMenuClose={() => {
          console.log("context menu closed");
        }}
        onCustomContextMenuOpen={(params: CellContextMenuEvent | null) => {
          console.log("context menu opened", params);
        }}
        contextMenuItems={{
          copy: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: CellContextMenuEvent) =>
                  console.log("clicked copy", params),
              },
            },
          },
          copy2: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: any) => console.log("clicked copy", params),
              },
            },
          },
          copy3: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: any) => console.log("clicked copy", params),
              },
            },
          },
          copy4: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: any) => console.log("clicked copy", params),
              },
            },
          },
          copy5: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: any) => console.log("clicked copy", params),
              },
            },
          },
          copy6: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: any) => console.log("clicked copy", params),
              },
            },
          },
          copy7: {
            label: "Copy",
            enabled: true,
            submenu: {
              copyWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: any) => console.log("clicked copy", params),
              },
            },
          },
          paste: {
            label: "Paste",
            enabled: true,
            submenu: {
              PasteWithHeaders: {
                label: "Copy with Headers",
                enabled: true,
                onClick: (params: CellContextMenuEvent) =>
                  console.log("clicked paste", params),
              },
            },
          },
        }}
        columnDefs={columnDefs as any}
        rowData={rowData}
        onRowGroupOpened={(...args: unknown[]) => {
          console.log("Group Expanded or Collapsed", args);
        }}
        isRowGroupOpenedAutoExpand={false}
        getNodeChildDetails={getNodeChildDetails}
        onGridReady={(params: GridReadyEvent) => {
          if (params.api) {
            gridApiRef.current = params.api;
            params.api.sizeColumnsToFit();
          }
        }}
        getRowNodeId={(data: any) => data.group}
      />
    </div>
  );
}

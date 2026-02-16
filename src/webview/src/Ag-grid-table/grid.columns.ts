import type { NodeChildDetails } from "ag-grid-community";
import type { GridRow } from "./grid.types";
import { AnBadgeRenderer, ActionButtonRendererFactory } from "./grid.renderers";
import { buildSubHeader } from "./grid.helpers";

export function makeGetNodeChildDetails() {
  return (rowItem: GridRow): NodeChildDetails => {
    if (rowItem?.participants && rowItem.participants.length > 0) {
      const hasSubHeader = rowItem.participants.some((x) => x.__isSubHeader);

      const children = hasSubHeader
        ? rowItem.participants
        : [buildSubHeader(rowItem.group), ...rowItem.participants];

      return { group: true, children, key: rowItem.group };
    }
    return { group: false };
  };
}

export function makeColumnDefs(opts: {
  getLoading: (group: string) => boolean;
  onAction: (action: "CHECK" | "DEBUG", row: GridRow) => void;
}): any[] {
  return [
    {
      headerName: "",
      colId: "expander",
      width: 44,
      suppressMenu: true,
      resizable: false,
      sortable: false,
      showRowGroup: true,
      valueGetter: () => "",
      cellRenderer: "agGroupCellRenderer",
      cellRendererParams: { suppressCount: true, innerRenderer: () => "" },
      cellClass: "agx-expander-col",
    },
    { headerName: "AN.", field: "an", width: 90, sortable: true, cellRenderer: AnBadgeRenderer },
    { headerName: "NAME", field: "name", width: 260, sortable: true },
    {
      headerName: "STATUS",
      field: "status",
      width: 220,
      sortable: true,
      cellStyle: (p: any) => ({
        color: p?.data?.__isSubHeader
          ? "rgba(255,255,255,0.55)"
          : p.value === "HOLDS"
            ? "#66d17a"
            : p.value === "NOT CHECKED"
              ? "rgba(255,255,255,0.65)"
              : "rgba(255,255,255,0.85)",
        fontWeight: p?.data?.__isSubHeader ? 900 : 800,
        letterSpacing: "0.3px",
      }),
    },
    { headerName: "COMPLEXITY", field: "complexity", width: 200, sortable: true },
    {
      headerName: "ACTION",
      field: "action",
      width: 190,
      sortable: false,
      cellRenderer: ActionButtonRendererFactory(opts),
    },
  ];
}

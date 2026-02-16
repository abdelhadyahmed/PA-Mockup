import { useEffect, useMemo, useRef, useState } from "react";
import { Grid } from "q1ve-common-ui";
import type {
  CellContextMenuEvent,
  GridApi,
  GridReadyEvent,
  NodeChildDetails,
} from "ag-grid-community";
import type { SortType } from "q1ve-common-ui/dist/interfaces/CustomHeaderContextMenu";
import type { GridRef } from "q1ve-common-ui/dist/Components/Grid";

const gridData = [
  {
    group: "ASSERT_RESET",
    an: "2",
    name: "ASSERT_RESET",
    status: "HOLDS",
    complexity: "MEDIUM",
    action: "DEBUG",
    participants: [
      {
        group: "ASSERT_RESET.1",
        an: "1",
        name: "ISSUE",
        status: "WEAK_SEQ_TRIVIAL_HOLD",
        complexity: "-",
        action: "CHECK",
      },
      {
        group: "ASSERT_RESET.2",
        an: "2",
        name: "INFO",
        status: "EMPTY_MATCH_INFO",
        complexity: "-",
        action: "CHECK",
      },
    ],
  },
  {
    group: "ASSERT_ASYNC",
    an: "-",
    name: "ASSERT_ASYNC",
    status: "NOT CHECKED",
    complexity: "-",
    action: "CHECK",
  },
  {
    group: "ASSERT_COUNTER",
    an: "-",
    name: "ASSERT_COUNTER",
    status: "NOT CHECKED",
    complexity: "-",
    action: "CHECK",
  },
  {
    group: "COVER_COUNTER",
    an: "-",
    name: "COVER_COUNTER",
    status: "NOT CHECKED",
    complexity: "-",
    action: "CHECK",
  },
  {
    group: "COVER_C_WRAP",
    an: "-",
    name: "COVER_C_WRAP",
    status: "NOT CHECKED",
    complexity: "-",
    action: "CHECK",
  },
];

export default function AgGridPage() {
  const [rowData, setRowData] = useState<any[]>(gridData);
  const gridRef = useRef<GridRef>(null);

  const gridApiRef = useRef<GridApi | null>(null);
  const [loadingByGroup, setLoadingByGroup] = useState<Record<string, boolean>>(
    {}
  );

  const el = (tag: string, className?: string) => {
    const n = document.createElement(tag);
    if (className) n.className = className;
    return n;
  };

  const updateTreeByGroup = (nodes: any[], group: string, patch: any): any[] =>
    nodes.map((n) => {
      if (n.group === group) return { ...n, ...patch };
      if (Array.isArray(n.participants) && n.participants.length > 0) {
        return {
          ...n,
          participants: updateTreeByGroup(n.participants, group, patch),
        };
      }
      return n;
    });

  // ✅ mark last child in the actual participants data (recommended)
  const mockChildrenFor = (groupKey: string) => {
    const kids = [
      {
        group: `${groupKey}.1`,
        an: "1",
        name: "ISSUE",
        status: "WEAK_SEQ_TRIVIAL_HOLD",
        complexity: "-",
        action: "CHECK",
      },
      {
        group: `${groupKey}.2`,
        an: "2",
        name: "INFO",
        status: "EMPTY_MATCH_INFO",
        complexity: "-",
        action: "CHECK",
      },
    ];

    return kids.map((k, i) => ({
      ...k,
      __isLastChild: i === kids.length - 1,
    }));
  };

  const redrawOnly = () => {
    requestAnimationFrame(() => {
      gridApiRef.current?.redrawRows();
      gridApiRef.current?.refreshCells({ force: true });
    });
  };

  // ✅ inject “sub header row” (TYPE/CATEGORY/INFO) as first child
  function getNodeChildDetails(rowItem: any): NodeChildDetails {
    if (rowItem?.participants && rowItem.participants.length > 0) {
      const subHeader = {
        group: `${rowItem.group}.__subheader`,
        __isSubHeader: true,
        an: "",
        name: "TYPE",
        status: "CATEGORY",
        complexity: "INFO",
        action: "",
      };

      const alreadyHas =
        rowItem.participants?.[0]?.__isSubHeader ||
        rowItem.participants?.some((x: any) => x?.__isSubHeader);

      const children = alreadyHas
        ? rowItem.participants
        : [subHeader, ...rowItem.participants];

      return {
        group: true,
        children,
        key: rowItem.group,
      };
    }
    return { group: false };
  }

  const handleAction = (action: string, row: any) => {
    const groupKey = row?.group;
    if (!groupKey || loadingByGroup[groupKey]) return;

    setLoadingByGroup((p) => ({ ...p, [groupKey]: true }));
    gridApiRef.current?.refreshCells({ force: true, columns: ["action"] });

    const delay = action === "DEBUG" ? 2000 : 1000;

    setTimeout(() => {
      setRowData((prev) =>
        updateTreeByGroup(prev, groupKey, {
          an: "2",
          status: "HOLDS",
          complexity: "MEDIUM",
          participants: mockChildrenFor(groupKey), // ✅ contains __isLastChild
          action: "DEBUG",
        })
      );

      setLoadingByGroup((p) => ({ ...p, [groupKey]: false }));
      redrawOnly();
    }, delay);
  };

  // ✅ AN badge ONLY for top-level rows, and NO “-” for expanded rows
  const AnBadgeRenderer = (params: any) => {
    const isChildRow = !!params?.node?.parent;
    const isSubHeader = !!params?.data?.__isSubHeader;

    if (isChildRow || isSubHeader) {
      const s = el("span", "agx-dim");
      s.textContent = ""; // ✅ remove "-" in expanded rows
      return s;
    }

    const v = params?.value;
    if (!v || v === "-") {
      const s = el("span", "agx-dim");
      s.textContent = "-";
      return s;
    }

    const badge = el("span", "agx-an-badge");
    badge.textContent = String(v);
    return badge;
  };

  // ✅ NO buttons on expanded rows (and no button on injected sub header row)
  const ActionButtonRenderer = (params: any) => {
    const isChildRow = !!params?.node?.parent;
    const isSubHeader = !!params?.data?.__isSubHeader;
    if (isChildRow || isSubHeader) return el("span");

    const row = params.data;
    const groupKey = row?.group;
    const isLoading = !!loadingByGroup[groupKey];

    const btn = el("button", "agx-action-btn");
    const label = String(params?.value ?? "ACTION");

    btn.textContent = isLoading ? "RUNNING..." : label;
    btn.toggleAttribute("disabled", isLoading);

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      handleAction(label, row);
    });

    return btn;
  };

  const columnDefs = useMemo(
    () =>
      [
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
          cellRendererParams: {
            suppressCount: true,
            innerRenderer: () => "",
          },
          cellClass: "agx-expander-col",
        },
        {
          headerName: "AN.",
          field: "an",
          width: 90,
          cellRenderer: AnBadgeRenderer,
        },
        { headerName: "NAME", field: "name", width: 260 },
        {
          headerName: "STATUS",
          field: "status",
          width: 220,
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
        { headerName: "COMPLEXITY", field: "complexity", width: 200 },
        {
          headerName: "ACTION",
          field: "action",
          width: 190,
          cellRenderer: ActionButtonRenderer,
        },
      ] as any,
    [loadingByGroup]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      setRowData((prev) => [
        ...prev,
        {
          group: "ASSERT_NEW_ONE",
          an: "-",
          name: "ASSERT_NEW_ONE",
          status: "NOT CHECKED",
          complexity: "-",
          action: "CHECK",
        },
      ]);
    }, 10000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ height: "460px", width: "100%", border: "none", outline: "none" }}>
      <style>{`
        .ag-theme-balham.agx-dark,
        .ag-theme-balham.agx-dark .ag-root-wrapper,
        .ag-theme-balham.agx-dark .ag-root-wrapper-body,
        .ag-theme-balham.agx-dark .ag-body,
        .ag-theme-balham.agx-dark .ag-body-viewport,
        .ag-theme-balham.agx-dark .ag-center-cols-clipper,
        .ag-theme-balham.agx-dark .ag-center-cols-viewport,
        .ag-theme-balham.agx-dark .ag-center-cols-container,
        .ag-theme-balham.agx-dark .ag-header,
        .ag-theme-balham.agx-dark .ag-header-viewport,
        .ag-theme-balham.agx-dark .ag-header-container {
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
        }

        .ag-theme-balham.agx-dark .ag-header {
          border-bottom: 1px solid rgba(255,255,255,0.10) !important;
        }

        .ag-theme-balham.agx-dark .ag-row { background: transparent !important; }
        .ag-theme-balham.agx-dark .ag-row-hover { background: rgba(255,255,255,0.03) !important; }

        .ag-theme-balham.agx-dark .ag-cell {
          background: transparent !important;
          color: rgba(255,255,255,0.82) !important;
          border: 0 !important;
          display: flex;
          align-items: center;
          box-sizing: border-box;
          padding-top: 0 !important;
          padding-bottom: 0 !important;
        }

        .ag-theme-balham.agx-dark .ag-header-cell-label{
          height: 100% !important;
          width: 100% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .ag-theme-balham.agx-dark .ag-header-cell-text{
          color: rgba(255,255,255,0.55) !important;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .ag-theme-balham.agx-dark .ag-cell[col-id="expander"]{
          display: block !important;
          padding: 0 !important;
        }
        .ag-theme-balham.agx-dark .ag-cell[col-id="expander"] .ag-cell-wrapper{
          height: 100% !important;
          width: 100% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }

        .agx-dim{ color: rgba(255,255,255,0.55) !important; }

        .agx-an-badge{
          display:inline-flex;
          align-items:center;
          justify-content:center;
          width:28px;
          height:28px;
          border-radius:999px;
          background: rgba(255,255,255,0.10);
          border: 1px solid rgba(255,255,255,0.10);
          font-weight: 900;
          color: rgba(255,255,255,0.92);
        }

        .ag-theme-balham.agx-dark .ag-cell[col-id="action"]{
          padding: 6px 14px !important;
        }

        .agx-action-btn{
          padding: 6px 16px !important;
          font-size: 12px;
          border-radius: 8px;
          background:#0b5ea8;
          color:#d6ecff;
          border: 0;
          cursor:pointer;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          white-space: nowrap;
        }
        .agx-action-btn:disabled{
          opacity: 0.7;
          cursor: not-allowed;
        }

        .ag-theme-balham.agx-dark .ag-cell-focus,
        .ag-theme-balham.agx-dark .ag-cell-range-selected,
        .ag-theme-balham.agx-dark .ag-cell-range-single-cell {
          outline: none !important;
        }

        div.ag-theme-balham .ag-root { border: none; }
        .ag-theme-balham.agx-dark .ag-row { border: none; }

        .agx-subheader-row .ag-cell{
          color: rgba(255,255,255,0.55) !important;
          font-weight: 900 !important;
          letter-spacing: 0.8px !important;
          text-transform: uppercase;
        }

        /* ✅ WORKING bottom border for last expanded child row (your cell border is forced to 0, so use shadow) */
        .ag-theme-balham.agx-dark .ag-row.agx-last-child-row{
          box-shadow: inset 0 -1px 0 rgba(255,255,255,0.10) !important;
        }
      `}</style>

      <Grid
        ref={gridRef}
        id="myGrid"
        className="ag-theme-balham agx-dark"
        style={{ height: "460px", width: "100%" }}
        rowSelection="single"
        enableColResize
        enableSorting
        rowHeight={44 as any}
        headerHeight={44 as any}
        headerContextMenu={{
          enableFilter: true,
          overflowx: false,
          overflowy: false,
          width: 200,
        }}
        onCustomContextMenuClose={() => console.log("context menu closed")}
        onCustomContextMenuOpen={(params: CellContextMenuEvent | null) =>
          console.log("context menu opened", params)
        }
        columnDefs={columnDefs}
        rowData={rowData}
        getNodeChildDetails={getNodeChildDetails}
        groupDefaultExpanded={0}
        isRowGroupOpenedAutoExpand={false}
        rowClassRules={{
          "agx-subheader-row": (p: any) => !!p?.data?.__isSubHeader,
          "agx-last-child-row": (p: any) => !!p?.data?.__isLastChild,
        }}
        onRowGroupOpened={(...args: unknown[]) =>
          console.log("Group Expanded or Collapsed", args)
        }
        onGridReady={(params: GridReadyEvent) => {
          gridApiRef.current = params.api as any;
          params.api?.sizeColumnsToFit();
        }}
        getRowNodeId={(data: any) => data.group || data.name}
      />
    </div>
  );
}

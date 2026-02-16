import type { GridRow } from "./grid.types";

const el = (tag: string, className?: string) => {
  const n = document.createElement(tag);
  if (className) n.className = className;
  return n;
};

export const AnBadgeRenderer = (params: any) => {
  const isChildRow = !!params?.node?.parent;
  const isSubHeader = !!(params?.data as GridRow)?.__isSubHeader;

  // Expanded rows: no badge and no "-"
  if (isChildRow || isSubHeader) return el("span");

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

export const ActionButtonRendererFactory =
  (opts: {
    getLoading: (group: string) => boolean;
    onAction: (action: "CHECK" | "DEBUG", row: GridRow) => void;
  }) =>
  (params: any) => {
    const row = params.data as GridRow;
    const isChildRow = !!params?.node?.parent;
    const isSubHeader = !!row?.__isSubHeader;

    // No buttons on expanded rows (or subheader)
    if (isChildRow || isSubHeader) return el("span");

    const btn = el("button", "agx-action-btn");
    const label = String(params?.value ?? "ACTION") as "CHECK" | "DEBUG";

    const loading = opts.getLoading(row.group);
    btn.textContent = loading ? "RUNNING..." : label;
    btn.toggleAttribute("disabled", loading);

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      opts.onAction(label, row);
    });

    return btn;
  };

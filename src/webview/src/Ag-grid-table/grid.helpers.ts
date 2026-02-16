import type { GridRow } from "./grid.types";

export const updateTreeByGroup = (
  nodes: GridRow[],
  group: string,
  patch: Partial<GridRow>
): GridRow[] =>
  nodes.map((n) => {
    if (n.group === group) return { ...n, ...patch };
    if (Array.isArray(n.participants) && n.participants.length > 0) {
      return { ...n, participants: updateTreeByGroup(n.participants, group, patch) };
    }
    return n;
  });

export const markLastChild = (kids: GridRow[]): GridRow[] =>
  kids.map((k, i) => ({ ...k, __isLastChild: i === kids.length - 1 }));

export const buildSubHeader = (parentGroup: string): GridRow => ({
  group: `${parentGroup}.__subheader`,
  __isSubHeader: true,
  an: "",
  name: "TYPE",
  status: "CATEGORY",
  complexity: "INFO",
  action: "CHECK",
});

export type ActionType = "CHECK" | "DEBUG";

export type GridRow = {
  group: string;
  an: string;
  name: string;
  status: string;
  complexity: string;
  action: ActionType;
  participants?: GridRow[];
  __isSubHeader?: boolean;
  __isLastChild?: boolean;
};

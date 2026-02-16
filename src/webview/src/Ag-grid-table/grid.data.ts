import type { GridRow } from "./grid.types";

export const initialGridData: GridRow[] = [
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

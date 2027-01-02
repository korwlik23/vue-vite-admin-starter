/** One column of a UiDataTable. A slot named `cell-<key>` replaces the plain text of its cells. */
export interface UiDataColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "start" | "end";
}

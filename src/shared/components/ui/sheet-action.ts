/** One choice in an iOS action sheet (UiSheet with `actions`). */
export interface UiSheetAction {
  id: string;
  label: string;
  destructive?: boolean;
  disabled?: boolean;
}

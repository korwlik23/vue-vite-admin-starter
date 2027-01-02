import type { Component } from "vue";

/** One choice in a UiMenu. */
export interface UiMenuItem {
  id: string;
  label: string;
  icon?: Component;
  destructive?: boolean;
  disabled?: boolean;
  /** Draws a line above this item. */
  separated?: boolean;
}

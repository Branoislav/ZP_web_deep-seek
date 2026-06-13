export const ERROR_SENTINEL = "ERROR";

export function isError(value: string): boolean {
  return value === ERROR_SENTINEL;
}

export const POLL_INTERVAL_MS = 3000;

export function makeControlKey(page: number, element: string): string {
  return `page${page}.${element}`;
}

export const CONTROL_TYPES = {
  BUTTON: "button",
  TEXTFIELD: "textfield",
  TABLE: "table",
} as const;

export const LOG_TYPES = {
  ERROR: "ERROR",
  ENTRY_CREATED: "ENTRY_CREATED",
  CONTROL_ENABLED: "CONTROL_ENABLED",
  CONTROL_DISABLED: "CONTROL_DISABLED",
} as const;

import { defineStore } from 'pinia';

export type SnackbarType = 'success' | 'warning' | 'error' | 'info';
export type SnackbarVariant = 'solid' | 'soft';
export type SnackbarPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface SnackbarOptions {
  content: string | object,
  /** Unknown values fall back to 'info'. */
  type: SnackbarType | string,
  /** When set, the bar shows a bold title above the message. */
  operationType?: string | null,
  /** When set, the bar shows a link to this route. */
  buttonUrl?: string,
  buttonLabel?: string,
  /** When set (and no buttonUrl), the bar shows a button that runs this and closes. */
  onAction?: () => void,
  /** Milliseconds before it hides itself; 0 keeps it until dismissed. */
  timeout?: number,
  variant?: SnackbarVariant,
}

export interface Snackbar {
  id: number,
  content: string,
  type: SnackbarType,
  operationType: string,
  buttonUrl: string,
  buttonLabel: string,
  onAction?: () => void,
  timeout: number,
  variant: SnackbarVariant,
}

export const SNACKBAR_TYPES: SnackbarType[] = ['success', 'warning', 'error', 'info'];
export const DEFAULT_TIMEOUT = 8000;
export const DEFAULT_POSITION: SnackbarPosition = 'top-right';
/** Older bars are dropped once the stack grows past this. */
export const MAX_SNACKBARS = 5;

let nextId = 1;

const normaliseType = (type: string): SnackbarType =>
  (SNACKBAR_TYPES as string[]).includes(type) ? type as SnackbarType : 'info';

// The bar owns its own countdown (SnackbarItem.vue) so it can pause it on
// hover; the store only keeps the list. That also means a new bar can never
// be closed early by an older bar's timer.
export const useSnackbar = defineStore('snackbar', {
  state: () => ({
    items: [] as Snackbar[],
    position: DEFAULT_POSITION as SnackbarPosition,
  }),
  getters: {
    isOpen: (state) => state.items.length > 0,
    /** The newest bar — kept so older callers reading single values still work. */
    latest: (state): Snackbar | undefined => state.items[state.items.length - 1],
    getType(): SnackbarType | '' { return this.latest?.type ?? '' },
    getContent(): string { return this.latest?.content ?? '' },
    getOperationType(): string { return this.latest?.operationType ?? '' },
    getButtonUrl(): string { return this.latest?.buttonUrl ?? '' },
    getTimeout(): number { return this.latest?.timeout ?? DEFAULT_TIMEOUT },
  },
  actions: {
    show(data: SnackbarOptions): number {
      const id = nextId++;
      const operationType = data.operationType ?? '';

      this.items.push({
        id,
        content: typeof data.content === 'object'
          ? Object.values(data.content).join(' ')
          : data.content,
        type: normaliseType(data.type),
        operationType,
        buttonUrl: data.buttonUrl ?? '',
        buttonLabel: data.buttonLabel
          ?? (data.onAction && !data.buttonUrl ? 'Undo' : operationType ? `View ${operationType}` : 'View'),
        onAction: data.onAction,
        timeout: Math.max(0, data.timeout ?? DEFAULT_TIMEOUT),
        variant: data.variant ?? 'solid',
      });

      if (this.items.length > MAX_SNACKBARS) {
        this.items.splice(0, this.items.length - MAX_SNACKBARS);
      }
      return id;
    },
    /** Closes one bar, or every bar when called without an id. */
    hide(id?: number) {
      if (id === undefined) {
        this.items = [];
        return;
      }
      this.items = this.items.filter(item => item.id !== id);
    },
    setPosition(position: SnackbarPosition) {
      this.position = position;
    },
  }
})

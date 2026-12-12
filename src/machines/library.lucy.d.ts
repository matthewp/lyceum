export type FilterSelectState = 'ready';
export type FilterSelectEventName = 'change';
export interface FilterSelectInput {
  basePath: unknown;
  allSelected: unknown;
  unreadSelected: unknown;
  readSelected: unknown;
}

export interface CreateFilterSelectOptions<TContext extends Record<string, any> & FilterSelectInput, TEvent extends { type: FilterSelectEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface FilterSelectMachine<TContext extends Record<string, any> & FilterSelectInput, TEvent extends { type: FilterSelectEventName }> {
  state: FilterSelectState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: FilterSelectMachine<TContext, TEvent>) => void): () => void;
  start(): FilterSelectMachine<TContext, TEvent>;
  stop(): void;
}

export function createFilterSelect<TContext extends Record<string, any> & FilterSelectInput = Record<string, any> & FilterSelectInput, TEvent extends { type: FilterSelectEventName } = { type: FilterSelectEventName }>(options: CreateFilterSelectOptions<TContext, TEvent>): FilterSelectMachine<TContext, TEvent>;

export type ViewToggleState = 'ready';
export type ViewToggleEventName = 'grid' | 'table';

export interface CreateViewToggleOptions<TContext extends Record<string, any>, TEvent extends { type: ViewToggleEventName }> {
  context?: TContext;
  hydrate: ParentNode;
}

export interface ViewToggleMachine<TContext extends Record<string, any>, TEvent extends { type: ViewToggleEventName }> {
  state: ViewToggleState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ViewToggleMachine<TContext, TEvent>) => void): () => void;
  start(): ViewToggleMachine<TContext, TEvent>;
  stop(): void;
}

export function createViewToggle<TContext extends Record<string, any> = Record<string, any>, TEvent extends { type: ViewToggleEventName } = { type: ViewToggleEventName }>(options: CreateViewToggleOptions<TContext, TEvent>): ViewToggleMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type FilterSelectProps = Record<string, unknown> & FilterSelectInput;
export declare const FilterSelect: (props: FilterSelectProps) => unknown;
export type ViewToggleProps = Record<string, unknown>;
export declare const ViewToggle: (props: ViewToggleProps) => unknown;

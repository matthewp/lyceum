export type SearchBoxState = 'starting' | 'closed' | 'opened';
export type SearchBoxEventName = 'open' | 'searchKey' | 'close' | 'escape';
export type SearchBoxContextKey = 'keys' | 'formClass';
export interface SearchBoxInput {
  query: unknown;
}

export interface CreateSearchBoxOptions<TContext extends Record<SearchBoxContextKey, any> & SearchBoxInput, TEvent extends { type: SearchBoxEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface SearchBoxMachine<TContext extends Record<SearchBoxContextKey, any> & SearchBoxInput, TEvent extends { type: SearchBoxEventName }> {
  state: SearchBoxState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: SearchBoxMachine<TContext, TEvent>) => void): () => void;
  start(): SearchBoxMachine<TContext, TEvent>;
  stop(): void;
}

export function createSearchBox<TContext extends Record<SearchBoxContextKey, any> & SearchBoxInput = Record<SearchBoxContextKey, any> & SearchBoxInput, TEvent extends { type: SearchBoxEventName } = { type: SearchBoxEventName }>(options: CreateSearchBoxOptions<TContext, TEvent>): SearchBoxMachine<TContext, TEvent>;

export type ThemeToggleState = 'ready';
export type ThemeToggleEventName = 'toggle';

export interface CreateThemeToggleOptions<TContext extends Record<string, any>, TEvent extends { type: ThemeToggleEventName }> {
  context?: TContext;
  hydrate: ParentNode;
}

export interface ThemeToggleMachine<TContext extends Record<string, any>, TEvent extends { type: ThemeToggleEventName }> {
  state: ThemeToggleState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ThemeToggleMachine<TContext, TEvent>) => void): () => void;
  start(): ThemeToggleMachine<TContext, TEvent>;
  stop(): void;
}

export function createThemeToggle<TContext extends Record<string, any> = Record<string, any>, TEvent extends { type: ThemeToggleEventName } = { type: ThemeToggleEventName }>(options: CreateThemeToggleOptions<TContext, TEvent>): ThemeToggleMachine<TContext, TEvent>;

export type AppearanceState = 'ready';
export type AppearanceEventName = 'light' | 'dark' | 'system';

export interface CreateAppearanceOptions<TContext extends Record<string, any>, TEvent extends { type: AppearanceEventName }> {
  context?: TContext;
  hydrate: ParentNode;
}

export interface AppearanceMachine<TContext extends Record<string, any>, TEvent extends { type: AppearanceEventName }> {
  state: AppearanceState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: AppearanceMachine<TContext, TEvent>) => void): () => void;
  start(): AppearanceMachine<TContext, TEvent>;
  stop(): void;
}

export function createAppearance<TContext extends Record<string, any> = Record<string, any>, TEvent extends { type: AppearanceEventName } = { type: AppearanceEventName }>(options: CreateAppearanceOptions<TContext, TEvent>): AppearanceMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type SearchBoxProps = Partial<Record<SearchBoxContextKey, unknown>> & SearchBoxInput;
export declare const SearchBox: (props: SearchBoxProps) => unknown;
export type ThemeToggleProps = Record<string, unknown>;
export declare const ThemeToggle: (props: ThemeToggleProps) => unknown;
export type AppearanceProps = Record<string, unknown>;
export declare const Appearance: (props: AppearanceProps) => unknown;

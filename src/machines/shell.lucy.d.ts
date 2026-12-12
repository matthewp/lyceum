export type ThemeToggleState = 'checking' | 'dark' | 'light';
export type ThemeToggleEventName = 'toggle';
export type ThemeToggleContextKey = 'label' | 'sunHidden' | 'moonHidden';

export interface CreateThemeToggleOptions<TContext extends Record<ThemeToggleContextKey, any>, TEvent extends { type: ThemeToggleEventName }> {
  context?: TContext;
  hydrate: ParentNode;
}

export interface ThemeToggleMachine<TContext extends Record<ThemeToggleContextKey, any>, TEvent extends { type: ThemeToggleEventName }> {
  state: ThemeToggleState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ThemeToggleMachine<TContext, TEvent>) => void): () => void;
  start(): ThemeToggleMachine<TContext, TEvent>;
  stop(): void;
}

export function createThemeToggle<TContext extends Record<ThemeToggleContextKey, any> = Record<ThemeToggleContextKey, any>, TEvent extends { type: ThemeToggleEventName } = { type: ThemeToggleEventName }>(options: CreateThemeToggleOptions<TContext, TEvent>): ThemeToggleMachine<TContext, TEvent>;

export type SidebarToggleState = 'ready';
export type SidebarToggleEventName = 'toggle';

export interface CreateSidebarToggleOptions<TContext extends Record<string, any>, TEvent extends { type: SidebarToggleEventName }> {
  context?: TContext;
  hydrate: ParentNode;
}

export interface SidebarToggleMachine<TContext extends Record<string, any>, TEvent extends { type: SidebarToggleEventName }> {
  state: SidebarToggleState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: SidebarToggleMachine<TContext, TEvent>) => void): () => void;
  start(): SidebarToggleMachine<TContext, TEvent>;
  stop(): void;
}

export function createSidebarToggle<TContext extends Record<string, any> = Record<string, any>, TEvent extends { type: SidebarToggleEventName } = { type: SidebarToggleEventName }>(options: CreateSidebarToggleOptions<TContext, TEvent>): SidebarToggleMachine<TContext, TEvent>;

export type AppHeaderState = 'ready.closed' | 'ready.open';
export type AppHeaderEventName = 'scroll' | 'searchKey' | 'toggleMenu' | 'pageClick';
export type AppHeaderContextKey = 'events' | 'opaque' | 'menuHidden' | 'menuExpanded';

export interface CreateAppHeaderOptions<TContext extends Record<AppHeaderContextKey, any>, TEvent extends { type: AppHeaderEventName }> {
  context?: TContext;
  hydrate: ParentNode;
}

export interface AppHeaderMachine<TContext extends Record<AppHeaderContextKey, any>, TEvent extends { type: AppHeaderEventName }> {
  state: AppHeaderState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: AppHeaderMachine<TContext, TEvent>) => void): () => void;
  start(): AppHeaderMachine<TContext, TEvent>;
  stop(): void;
}

export function createAppHeader<TContext extends Record<AppHeaderContextKey, any> = Record<AppHeaderContextKey, any>, TEvent extends { type: AppHeaderEventName } = { type: AppHeaderEventName }>(options: CreateAppHeaderOptions<TContext, TEvent>): AppHeaderMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type ThemeToggleProps = Partial<Record<ThemeToggleContextKey, unknown>>;
export declare const ThemeToggle: (props: ThemeToggleProps) => unknown;
export type SidebarToggleProps = Record<string, unknown>;
export declare const SidebarToggle: (props: SidebarToggleProps) => unknown;
export type AppHeaderProps = Partial<Record<AppHeaderContextKey, unknown>>;
export declare const AppHeader: (props: AppHeaderProps) => unknown;

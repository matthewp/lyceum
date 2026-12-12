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

export type FacetOptionState = 'ready';
export interface FacetOptionInput {
  value: unknown;
  label: unknown;
  selected: unknown;
}

export interface CreateFacetOptionOptions<TContext extends Record<string, any> & FacetOptionInput, TEvent extends { type: string }> {
  context: TContext;
}

export interface FacetOptionMachine<TContext extends Record<string, any> & FacetOptionInput, TEvent extends { type: string }> {
  state: FacetOptionState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: FacetOptionMachine<TContext, TEvent>) => void): () => void;
  start(): FacetOptionMachine<TContext, TEvent>;
  stop(): void;
}

export function createFacetOption<TContext extends Record<string, any> & FacetOptionInput = Record<string, any> & FacetOptionInput, TEvent extends { type: string } = { type: string }>(options: CreateFacetOptionOptions<TContext, TEvent>): FacetOptionMachine<TContext, TEvent>;

export type FacetSelectState = 'seeding' | 'ready';
export type FacetSelectEventName = 'change';
export type FacetSelectContextKey = 'choices' | 'options';
export interface FacetSelectInput {
  name: unknown;
  label: unknown;
  selectClass: unknown;
  options: unknown;
}

export interface CreateFacetSelectOptions<TContext extends Record<FacetSelectContextKey, any> & FacetSelectInput, TEvent extends { type: FacetSelectEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface FacetSelectMachine<TContext extends Record<FacetSelectContextKey, any> & FacetSelectInput, TEvent extends { type: FacetSelectEventName }> {
  state: FacetSelectState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: FacetSelectMachine<TContext, TEvent>) => void): () => void;
  start(): FacetSelectMachine<TContext, TEvent>;
  stop(): void;
}

export function createFacetSelect<TContext extends Record<FacetSelectContextKey, any> & FacetSelectInput = Record<FacetSelectContextKey, any> & FacetSelectInput, TEvent extends { type: FacetSelectEventName } = { type: FacetSelectEventName }>(options: CreateFacetSelectOptions<TContext, TEvent>): FacetSelectMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type ViewToggleProps = Record<string, unknown>;
export declare const ViewToggle: (props: ViewToggleProps) => unknown;
export type FacetOptionProps = Record<string, unknown> & FacetOptionInput;
export declare const FacetOption: (props: FacetOptionProps) => unknown;
export type FacetSelectProps = Partial<Record<FacetSelectContextKey, unknown>> & FacetSelectInput;
export declare const FacetSelect: (props: FacetSelectProps) => unknown;

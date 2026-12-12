export type AddressButtonState = 'ready';
export type AddressButtonEventName = 'pick';
export interface AddressButtonInput {
  ip: unknown;
  port: unknown;
  address: unknown;
}

export interface CreateAddressButtonOptions<TContext extends Record<string, any> & AddressButtonInput, TEvent extends { type: AddressButtonEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'pickAddress'; data?: unknown }): void };
}

export interface AddressButtonMachine<TContext extends Record<string, any> & AddressButtonInput, TEvent extends { type: AddressButtonEventName }> {
  state: AddressButtonState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: AddressButtonMachine<TContext, TEvent>) => void): () => void;
  start(): AddressButtonMachine<TContext, TEvent>;
  stop(): void;
}

export function createAddressButton<TContext extends Record<string, any> & AddressButtonInput = Record<string, any> & AddressButtonInput, TEvent extends { type: AddressButtonEventName } = { type: AddressButtonEventName }>(options: CreateAddressButtonOptions<TContext, TEvent>): AddressButtonMachine<TContext, TEvent>;

export type BookmarkletSendState = 'waiting' | 'sending' | 'seeding' | 'rediscovering' | 'updating' | 'clearing' | 'failed' | 'sent' | 'counted' | 'counting' | 'done';
export type BookmarkletSendEventName = 'pickAddress' | 'back';
export type BookmarkletSendContextKey = 'status' | 'statusClass' | 'spinnerHidden' | 'backHidden' | 'countdownHidden' | 'found' | 'title' | 'addresses' | 'picked' | 'victim' | 'seconds' | 'countdown';
export interface BookmarkletSendInput {
  deviceName: unknown;
  articleUrl: unknown;
}

export interface CreateBookmarkletSendOptions<TContext extends Record<BookmarkletSendContextKey, any> & BookmarkletSendInput, TEvent extends { type: BookmarkletSendEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface BookmarkletSendMachine<TContext extends Record<BookmarkletSendContextKey, any> & BookmarkletSendInput, TEvent extends { type: BookmarkletSendEventName }> {
  state: BookmarkletSendState;
  context: TContext;
  nodes: ChildNode[];
  done: boolean;
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: BookmarkletSendMachine<TContext, TEvent>) => void): () => void;
  start(): BookmarkletSendMachine<TContext, TEvent>;
  stop(): void;
}

export function createBookmarkletSend<TContext extends Record<BookmarkletSendContextKey, any> & BookmarkletSendInput = Record<BookmarkletSendContextKey, any> & BookmarkletSendInput, TEvent extends { type: BookmarkletSendEventName } = { type: BookmarkletSendEventName }>(options: CreateBookmarkletSendOptions<TContext, TEvent>): BookmarkletSendMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type AddressButtonProps = Record<string, unknown> & AddressButtonInput;
export declare const AddressButton: (props: AddressButtonProps) => unknown;
export type BookmarkletSendProps = Partial<Record<BookmarkletSendContextKey, unknown>> & BookmarkletSendInput;
export declare const BookmarkletSend: (props: BookmarkletSendProps) => unknown;

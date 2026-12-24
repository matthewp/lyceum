export type RatingState = 'ready' | 'saving';
export type RatingEventName = 'hover' | 'leave' | 'pick';
export type RatingContextKey = 'shown' | 'preview' | 'rating';
export interface RatingInput {
  bookId: unknown;
  rating: unknown;
}

export interface CreateRatingOptions<TContext extends Record<RatingContextKey, any> & RatingInput, TEvent extends { type: RatingEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface RatingMachine<TContext extends Record<RatingContextKey, any> & RatingInput, TEvent extends { type: RatingEventName }> {
  state: RatingState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: RatingMachine<TContext, TEvent>) => void): () => void;
  start(): RatingMachine<TContext, TEvent>;
  stop(): void;
}

export function createRating<TContext extends Record<RatingContextKey, any> & RatingInput = Record<RatingContextKey, any> & RatingInput, TEvent extends { type: RatingEventName } = { type: RatingEventName }>(options: CreateRatingOptions<TContext, TEvent>): RatingMachine<TContext, TEvent>;

export type ReadToggleState = 'checking' | 'unread' | 'read' | 'markingRead' | 'markingUnread';
export type ReadToggleEventName = 'toggle';
export type ReadToggleContextKey = 'buttonClass' | 'label' | 'readAt';
export interface ReadToggleInput {
  bookId: unknown;
  readAt: unknown;
}

export interface CreateReadToggleOptions<TContext extends Record<ReadToggleContextKey, any> & ReadToggleInput, TEvent extends { type: ReadToggleEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface ReadToggleMachine<TContext extends Record<ReadToggleContextKey, any> & ReadToggleInput, TEvent extends { type: ReadToggleEventName }> {
  state: ReadToggleState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ReadToggleMachine<TContext, TEvent>) => void): () => void;
  start(): ReadToggleMachine<TContext, TEvent>;
  stop(): void;
}

export function createReadToggle<TContext extends Record<ReadToggleContextKey, any> & ReadToggleInput = Record<ReadToggleContextKey, any> & ReadToggleInput, TEvent extends { type: ReadToggleEventName } = { type: ReadToggleEventName }>(options: CreateReadToggleOptions<TContext, TEvent>): ReadToggleMachine<TContext, TEvent>;

export type SendOptionState = 'ready';
export type SendOptionEventName = 'pick';
export type SendOptionContextKey = 'markHidden';
export interface SendOptionInput {
  name: unknown;
  best: unknown;
}

export interface CreateSendOptionOptions<TContext extends Record<SendOptionContextKey, any> & SendOptionInput, TEvent extends { type: SendOptionEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'choose'; data?: unknown }): void };
}

export interface SendOptionMachine<TContext extends Record<SendOptionContextKey, any> & SendOptionInput, TEvent extends { type: SendOptionEventName }> {
  state: SendOptionState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: SendOptionMachine<TContext, TEvent>) => void): () => void;
  start(): SendOptionMachine<TContext, TEvent>;
  stop(): void;
}

export function createSendOption<TContext extends Record<SendOptionContextKey, any> & SendOptionInput = Record<SendOptionContextKey, any> & SendOptionInput, TEvent extends { type: SendOptionEventName } = { type: SendOptionEventName }>(options: CreateSendOptionOptions<TContext, TEvent>): SendOptionMachine<TContext, TEvent>;

export type SendButtonState = 'seeding' | 'ready' | 'open' | 'sending' | 'waiting' | 'sent' | 'failed';
export type SendButtonEventName = 'pick' | 'escape' | 'pageClick' | 'choose' | 'resend' | 'cancelled';
export type SendButtonContextKey = 'options' | 'choices' | 'menuKey' | 'popup' | 'expanded' | 'listClass' | 'clicks' | 'keys' | 'caretHidden' | 'label' | 'currentClass' | 'busy' | 'signInHidden' | 'statusHidden' | 'format' | 'found' | 'status' | 'signIn';
export interface SendButtonInput {
  bookId: unknown;
  device: unknown;
  format: unknown;
  choices: unknown;
  detail: unknown;
  buttonClass: unknown;
}

export interface CreateSendButtonOptions<TContext extends Record<SendButtonContextKey, any> & SendButtonInput, TEvent extends { type: SendButtonEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'rediscover'; data?: unknown }): void };
}

export interface SendButtonMachine<TContext extends Record<SendButtonContextKey, any> & SendButtonInput, TEvent extends { type: SendButtonEventName }> {
  state: SendButtonState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: SendButtonMachine<TContext, TEvent>) => void): () => void;
  start(): SendButtonMachine<TContext, TEvent>;
  stop(): void;
}

export function createSendButton<TContext extends Record<SendButtonContextKey, any> & SendButtonInput = Record<SendButtonContextKey, any> & SendButtonInput, TEvent extends { type: SendButtonEventName } = { type: SendButtonEventName }>(options: CreateSendButtonOptions<TContext, TEvent>): SendButtonMachine<TContext, TEvent>;

export type FileRowState = 'ready';
export type FileRowEventName = 'remove';
export type FileRowContextKey = 'removeLabel';
export interface FileRowInput {
  name: unknown;
  size: unknown;
  href: unknown;
  filename: unknown;
}

export interface CreateFileRowOptions<TContext extends Record<FileRowContextKey, any> & FileRowInput, TEvent extends { type: FileRowEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'askRemove'; data?: unknown }): void };
}

export interface FileRowMachine<TContext extends Record<FileRowContextKey, any> & FileRowInput, TEvent extends { type: FileRowEventName }> {
  state: FileRowState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: FileRowMachine<TContext, TEvent>) => void): () => void;
  start(): FileRowMachine<TContext, TEvent>;
  stop(): void;
}

export function createFileRow<TContext extends Record<FileRowContextKey, any> & FileRowInput = Record<FileRowContextKey, any> & FileRowInput, TEvent extends { type: FileRowEventName } = { type: FileRowEventName }>(options: CreateFileRowOptions<TContext, TEvent>): FileRowMachine<TContext, TEvent>;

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

export type ConvertOptionState = 'ready';
export type ConvertOptionEventName = 'pick';
export interface ConvertOptionInput {
  name: unknown;
}

export interface CreateConvertOptionOptions<TContext extends Record<string, any> & ConvertOptionInput, TEvent extends { type: ConvertOptionEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'convert'; data?: unknown }): void };
}

export interface ConvertOptionMachine<TContext extends Record<string, any> & ConvertOptionInput, TEvent extends { type: ConvertOptionEventName }> {
  state: ConvertOptionState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ConvertOptionMachine<TContext, TEvent>) => void): () => void;
  start(): ConvertOptionMachine<TContext, TEvent>;
  stop(): void;
}

export function createConvertOption<TContext extends Record<string, any> & ConvertOptionInput = Record<string, any> & ConvertOptionInput, TEvent extends { type: ConvertOptionEventName } = { type: ConvertOptionEventName }>(options: CreateConvertOptionOptions<TContext, TEvent>): ConvertOptionMachine<TContext, TEvent>;

export type ConvertControlState = 'seeding' | 'closed' | 'open' | 'converting' | 'checking' | 'failed';
export type ConvertControlEventName = 'toggle' | 'escape' | 'pageClick' | 'convert';
export type ConvertControlContextKey = 'options' | 'formats' | 'menuKey' | 'clicks' | 'keys' | 'buttonClass' | 'listClass' | 'expanded' | 'busy' | 'target' | 'empty';
export interface ConvertControlInput {
  bookId: unknown;
  formats: unknown;
}

export interface CreateConvertControlOptions<TContext extends Record<ConvertControlContextKey, any> & ConvertControlInput, TEvent extends { type: ConvertControlEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'converted'; data?: unknown }): void };
}

export interface ConvertControlMachine<TContext extends Record<ConvertControlContextKey, any> & ConvertControlInput, TEvent extends { type: ConvertControlEventName }> {
  state: ConvertControlState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ConvertControlMachine<TContext, TEvent>) => void): () => void;
  start(): ConvertControlMachine<TContext, TEvent>;
  stop(): void;
}

export function createConvertControl<TContext extends Record<ConvertControlContextKey, any> & ConvertControlInput = Record<ConvertControlContextKey, any> & ConvertControlInput, TEvent extends { type: ConvertControlEventName } = { type: ConvertControlEventName }>(options: CreateConvertControlOptions<TContext, TEvent>): ConvertControlMachine<TContext, TEvent>;

export type BookActionsState = 'seeding' | 'ready' | 'confirmingRemove' | 'removing' | 'seedingAddresses' | 'rediscovering' | 'updatingAddress' | 'clearing';
export type BookActionsEventName = 'askRemove' | 'rediscover' | 'converted' | 'cancel' | 'escape' | 'backdrop' | 'confirm' | 'pickAddress';
export type BookActionsContextKey = 'senders' | 'devices' | 'fileRows' | 'files' | 'converters' | 'convertable' | 'keys' | 'removeLabel' | 'target' | 'targetName' | 'sender' | 'device' | 'found' | 'rediscoverMessage' | 'removeErrorHidden' | 'removing' | 'removeError' | 'addresses' | 'rediscoverErrorHidden' | 'picked' | 'rediscoverError' | 'victim';
export interface BookActionsInput {
  bookId: unknown;
  devices: unknown;
  files: unknown;
  convertable: unknown;
  addFormatHref: unknown;
}

export interface CreateBookActionsOptions<TContext extends Record<BookActionsContextKey, any> & BookActionsInput, TEvent extends { type: BookActionsEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface BookActionsMachine<TContext extends Record<BookActionsContextKey, any> & BookActionsInput, TEvent extends { type: BookActionsEventName }> {
  state: BookActionsState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: BookActionsMachine<TContext, TEvent>) => void): () => void;
  start(): BookActionsMachine<TContext, TEvent>;
  stop(): void;
}

export function createBookActions<TContext extends Record<BookActionsContextKey, any> & BookActionsInput = Record<BookActionsContextKey, any> & BookActionsInput, TEvent extends { type: BookActionsEventName } = { type: BookActionsEventName }>(options: CreateBookActionsOptions<TContext, TEvent>): BookActionsMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type RatingProps = Partial<Record<RatingContextKey, unknown>> & RatingInput;
export declare const Rating: (props: RatingProps) => unknown;
export type ReadToggleProps = Partial<Record<ReadToggleContextKey, unknown>> & ReadToggleInput;
export declare const ReadToggle: (props: ReadToggleProps) => unknown;
export type SendOptionProps = Partial<Record<SendOptionContextKey, unknown>> & SendOptionInput;
export declare const SendOption: (props: SendOptionProps) => unknown;
export type SendButtonProps = Partial<Record<SendButtonContextKey, unknown>> & SendButtonInput;
export declare const SendButton: (props: SendButtonProps) => unknown;
export type FileRowProps = Partial<Record<FileRowContextKey, unknown>> & FileRowInput;
export declare const FileRow: (props: FileRowProps) => unknown;
export type AddressButtonProps = Record<string, unknown> & AddressButtonInput;
export declare const AddressButton: (props: AddressButtonProps) => unknown;
export type ConvertOptionProps = Record<string, unknown> & ConvertOptionInput;
export declare const ConvertOption: (props: ConvertOptionProps) => unknown;
export type ConvertControlProps = Partial<Record<ConvertControlContextKey, unknown>> & ConvertControlInput;
export declare const ConvertControl: (props: ConvertControlProps) => unknown;
export type BookActionsProps = Partial<Record<BookActionsContextKey, unknown>> & BookActionsInput;
export declare const BookActions: (props: BookActionsProps) => unknown;

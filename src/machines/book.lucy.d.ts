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

export type FormatBadgeState = 'ready';
export type FormatBadgeEventName = 'pick';
export interface FormatBadgeInput {
  name: unknown;
}

export interface CreateFormatBadgeOptions<TContext extends Record<string, any> & FormatBadgeInput, TEvent extends { type: FormatBadgeEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'open'; data?: unknown }): void };
}

export interface FormatBadgeMachine<TContext extends Record<string, any> & FormatBadgeInput, TEvent extends { type: FormatBadgeEventName }> {
  state: FormatBadgeState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: FormatBadgeMachine<TContext, TEvent>) => void): () => void;
  start(): FormatBadgeMachine<TContext, TEvent>;
  stop(): void;
}

export function createFormatBadge<TContext extends Record<string, any> & FormatBadgeInput = Record<string, any> & FormatBadgeInput, TEvent extends { type: FormatBadgeEventName } = { type: FormatBadgeEventName }>(options: CreateFormatBadgeOptions<TContext, TEvent>): FormatBadgeMachine<TContext, TEvent>;

export type DeviceButtonState = 'ready';
export type DeviceButtonEventName = 'pick';
export interface DeviceButtonInput {
  name: unknown;
}

export interface CreateDeviceButtonOptions<TContext extends Record<string, any> & DeviceButtonInput, TEvent extends { type: DeviceButtonEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'sendTo'; data?: unknown }): void };
}

export interface DeviceButtonMachine<TContext extends Record<string, any> & DeviceButtonInput, TEvent extends { type: DeviceButtonEventName }> {
  state: DeviceButtonState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: DeviceButtonMachine<TContext, TEvent>) => void): () => void;
  start(): DeviceButtonMachine<TContext, TEvent>;
  stop(): void;
}

export function createDeviceButton<TContext extends Record<string, any> & DeviceButtonInput = Record<string, any> & DeviceButtonInput, TEvent extends { type: DeviceButtonEventName } = { type: DeviceButtonEventName }>(options: CreateDeviceButtonOptions<TContext, TEvent>): DeviceButtonMachine<TContext, TEvent>;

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
export type ConvertControlEventName = 'toggle' | 'menuClick' | 'pageClick' | 'convert';
export type ConvertControlContextKey = 'options' | 'formats' | 'clicks' | 'buttonClass' | 'menuClass' | 'expanded' | 'busy' | 'target' | 'empty';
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

export type BookFormatsState = 'seeding' | 'closed' | 'modal.resetting' | 'modal.actions' | 'modal.sending' | 'modal.seedingAddresses' | 'modal.rediscovering' | 'modal.updatingAddress' | 'modal.clearing' | 'modal.confirming' | 'modal.removing';
export type BookFormatsEventName = 'open' | 'converted' | 'close' | 'escape' | 'backdrop' | 'sendTo' | 'askRemove' | 'pickAddress' | 'cancel' | 'confirm';
export type BookFormatsContextKey = 'badges' | 'formats' | 'deviceButtons' | 'devices' | 'converters' | 'convertable' | 'keys' | 'removeLabel' | 'current' | 'format' | 'statusHidden' | 'downloadHref' | 'downloadName' | 'victim' | 'addresses' | 'actionsHidden' | 'confirmHidden' | 'rediscoverHidden' | 'closeHidden' | 'device' | 'status' | 'statusClass' | 'found' | 'rediscoverMessage' | 'rediscoverErrorHidden' | 'picked' | 'rediscoverError' | 'removing';
export interface BookFormatsInput {
  bookId: unknown;
  formats: unknown;
  devices: unknown;
  convertable: unknown;
}

export interface CreateBookFormatsOptions<TContext extends Record<BookFormatsContextKey, any> & BookFormatsInput, TEvent extends { type: BookFormatsEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface BookFormatsMachine<TContext extends Record<BookFormatsContextKey, any> & BookFormatsInput, TEvent extends { type: BookFormatsEventName }> {
  state: BookFormatsState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: BookFormatsMachine<TContext, TEvent>) => void): () => void;
  start(): BookFormatsMachine<TContext, TEvent>;
  stop(): void;
}

export function createBookFormats<TContext extends Record<BookFormatsContextKey, any> & BookFormatsInput = Record<BookFormatsContextKey, any> & BookFormatsInput, TEvent extends { type: BookFormatsEventName } = { type: BookFormatsEventName }>(options: CreateBookFormatsOptions<TContext, TEvent>): BookFormatsMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type RatingProps = Partial<Record<RatingContextKey, unknown>> & RatingInput;
export declare const Rating: (props: RatingProps) => unknown;
export type ReadToggleProps = Partial<Record<ReadToggleContextKey, unknown>> & ReadToggleInput;
export declare const ReadToggle: (props: ReadToggleProps) => unknown;
export type FormatBadgeProps = Record<string, unknown> & FormatBadgeInput;
export declare const FormatBadge: (props: FormatBadgeProps) => unknown;
export type DeviceButtonProps = Record<string, unknown> & DeviceButtonInput;
export declare const DeviceButton: (props: DeviceButtonProps) => unknown;
export type AddressButtonProps = Record<string, unknown> & AddressButtonInput;
export declare const AddressButton: (props: AddressButtonProps) => unknown;
export type ConvertOptionProps = Record<string, unknown> & ConvertOptionInput;
export declare const ConvertOption: (props: ConvertOptionProps) => unknown;
export type ConvertControlProps = Partial<Record<ConvertControlContextKey, unknown>> & ConvertControlInput;
export declare const ConvertControl: (props: ConvertControlProps) => unknown;
export type BookFormatsProps = Partial<Record<BookFormatsContextKey, unknown>> & BookFormatsInput;
export declare const BookFormats: (props: BookFormatsProps) => unknown;

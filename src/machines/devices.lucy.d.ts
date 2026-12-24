export type DeviceRowState = 'ready';
export type DeviceRowEventName = 'remove';
export interface DeviceRowInput {
  name: unknown;
  kind: unknown;
  detail: unknown;
  href: unknown;
  removeLabel: unknown;
  accountText: unknown;
  accountClass: unknown;
  accountHidden: unknown;
  accountNote: unknown;
  reachText: unknown;
  reachClass: unknown;
  reachHidden: unknown;
  hint: unknown;
  hintHidden: unknown;
  sendText: unknown;
  sendClass: unknown;
  reconnectLabel: unknown;
  reconnectHref: unknown;
  reconnectHidden: unknown;
}

export interface CreateDeviceRowOptions<TContext extends Record<string, any> & DeviceRowInput, TEvent extends { type: DeviceRowEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'askRemove'; data?: unknown }): void };
}

export interface DeviceRowMachine<TContext extends Record<string, any> & DeviceRowInput, TEvent extends { type: DeviceRowEventName }> {
  state: DeviceRowState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: DeviceRowMachine<TContext, TEvent>) => void): () => void;
  start(): DeviceRowMachine<TContext, TEvent>;
  stop(): void;
}

export function createDeviceRow<TContext extends Record<string, any> & DeviceRowInput = Record<string, any> & DeviceRowInput, TEvent extends { type: DeviceRowEventName } = { type: DeviceRowEventName }>(options: CreateDeviceRowOptions<TContext, TEvent>): DeviceRowMachine<TContext, TEvent>;

export type PickButtonState = 'ready';
export type PickButtonEventName = 'pick';
export interface PickButtonInput {
  selection: unknown;
  address: unknown;
}

export interface CreatePickButtonOptions<TContext extends Record<string, any> & PickButtonInput, TEvent extends { type: PickButtonEventName }> {
  context: TContext;
  parent?: { send(event: { type: 'picked'; data?: unknown }): void };
}

export interface PickButtonMachine<TContext extends Record<string, any> & PickButtonInput, TEvent extends { type: PickButtonEventName }> {
  state: PickButtonState;
  context: TContext;
  dom: DocumentFragment;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: PickButtonMachine<TContext, TEvent>) => void): () => void;
  start(): PickButtonMachine<TContext, TEvent>;
  stop(): void;
}

export function createPickButton<TContext extends Record<string, any> & PickButtonInput = Record<string, any> & PickButtonInput, TEvent extends { type: PickButtonEventName } = { type: PickButtonEventName }>(options: CreatePickButtonOptions<TContext, TEvent>): PickButtonMachine<TContext, TEvent>;

export type DeviceManagerState = 'seeding' | 'counting' | 'idle' | 'confirmingRemove' | 'removing' | 'adding.clearing' | 'adding.details' | 'adding.checkingDetails' | 'adding.connecting' | 'adding.seedingPicks' | 'adding.verifying' | 'adding.checkingCode' | 'adding.confirming';
export type DeviceManagerEventName = 'openAdd' | 'askRemove' | 'cancel' | 'escape' | 'backdrop' | 'confirm' | 'typeChange' | 'submit' | 'picked';
export type DeviceManagerContextKey = 'rows' | 'devices' | 'keys' | 'removeLabel' | 'count' | 'listHidden' | 'emptyHidden' | 'target' | 'targetName' | 'removeErrorHidden' | 'removing' | 'removeError' | 'type' | 'addErrorHidden' | 'busy' | 'victim' | 'picks' | 'fieldsHidden' | 'stepTwoHidden' | 'submitLabel' | 'submitHidden' | 'emailHidden' | 'regionHidden' | 'passwordHidden' | 'addressHidden' | 'fields' | 'addError' | 'message' | 'found' | 'picksHidden' | 'codeHidden' | 'codeLabel' | 'code';
export interface DeviceManagerInput {
  devices: unknown;
}

export interface CreateDeviceManagerOptions<TContext extends Record<DeviceManagerContextKey, any> & DeviceManagerInput, TEvent extends { type: DeviceManagerEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface DeviceManagerMachine<TContext extends Record<DeviceManagerContextKey, any> & DeviceManagerInput, TEvent extends { type: DeviceManagerEventName }> {
  state: DeviceManagerState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: DeviceManagerMachine<TContext, TEvent>) => void): () => void;
  start(): DeviceManagerMachine<TContext, TEvent>;
  stop(): void;
}

export function createDeviceManager<TContext extends Record<DeviceManagerContextKey, any> & DeviceManagerInput = Record<DeviceManagerContextKey, any> & DeviceManagerInput, TEvent extends { type: DeviceManagerEventName } = { type: DeviceManagerEventName }>(options: CreateDeviceManagerOptions<TContext, TEvent>): DeviceManagerMachine<TContext, TEvent>;

export type ReconnectorState = 'starting' | 'closed' | 'open.clearing' | 'open.details' | 'open.checkingDetails' | 'open.connecting' | 'open.seedingPicks' | 'open.verifying' | 'open.checkingCode' | 'open.confirming' | 'open.finished';
export type ReconnectorEventName = 'reconnect' | 'cancel' | 'escape' | 'backdrop' | 'submit' | 'picked';
export type ReconnectorContextKey = 'keys' | 'errorHidden' | 'emailHidden' | 'regionHidden' | 'passwordHidden' | 'addressHidden' | 'busy' | 'victim' | 'picks' | 'fieldsHidden' | 'stepTwoHidden' | 'submitLabel' | 'submitHidden' | 'fields' | 'error' | 'message' | 'found' | 'code' | 'picksHidden' | 'codeHidden' | 'codeLabel';
export interface ReconnectorInput {
  name: unknown;
  type: unknown;
  email: unknown;
  region: unknown;
  label: unknown;
  buttonClass: unknown;
  startOpen: unknown;
}

export interface CreateReconnectorOptions<TContext extends Record<ReconnectorContextKey, any> & ReconnectorInput, TEvent extends { type: ReconnectorEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface ReconnectorMachine<TContext extends Record<ReconnectorContextKey, any> & ReconnectorInput, TEvent extends { type: ReconnectorEventName }> {
  state: ReconnectorState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: ReconnectorMachine<TContext, TEvent>) => void): () => void;
  start(): ReconnectorMachine<TContext, TEvent>;
  stop(): void;
}

export function createReconnector<TContext extends Record<ReconnectorContextKey, any> & ReconnectorInput = Record<ReconnectorContextKey, any> & ReconnectorInput, TEvent extends { type: ReconnectorEventName } = { type: ReconnectorEventName }>(options: CreateReconnectorOptions<TContext, TEvent>): ReconnectorMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type DeviceRowProps = Record<string, unknown> & DeviceRowInput;
export declare const DeviceRow: (props: DeviceRowProps) => unknown;
export type PickButtonProps = Record<string, unknown> & PickButtonInput;
export declare const PickButton: (props: PickButtonProps) => unknown;
export type DeviceManagerProps = Partial<Record<DeviceManagerContextKey, unknown>> & DeviceManagerInput;
export declare const DeviceManager: (props: DeviceManagerProps) => unknown;
export type ReconnectorProps = Partial<Record<ReconnectorContextKey, unknown>> & ReconnectorInput;
export declare const Reconnector: (props: ReconnectorProps) => unknown;

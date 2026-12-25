export type CopyButtonState = 'idle' | 'copying' | 'copied';
export type CopyButtonEventName = 'copy';
export type CopyButtonContextKey = 'label' | 'buttonClass';
export interface CopyButtonInput {
  text: unknown;
}

export interface CreateCopyButtonOptions<TContext extends Record<CopyButtonContextKey, any> & CopyButtonInput, TEvent extends { type: CopyButtonEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface CopyButtonMachine<TContext extends Record<CopyButtonContextKey, any> & CopyButtonInput, TEvent extends { type: CopyButtonEventName }> {
  state: CopyButtonState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: CopyButtonMachine<TContext, TEvent>) => void): () => void;
  start(): CopyButtonMachine<TContext, TEvent>;
  stop(): void;
}

export function createCopyButton<TContext extends Record<CopyButtonContextKey, any> & CopyButtonInput = Record<CopyButtonContextKey, any> & CopyButtonInput, TEvent extends { type: CopyButtonEventName } = { type: CopyButtonEventName }>(options: CreateCopyButtonOptions<TContext, TEvent>): CopyButtonMachine<TContext, TEvent>;

export type UploadFormState = 'ready' | 'sending';
export type UploadFormEventName = 'submit';
export type UploadFormContextKey = 'busy';
export interface UploadFormInput {
  label: unknown;
  accept: unknown;
  formClass: unknown;
}

export interface CreateUploadFormOptions<TContext extends Record<UploadFormContextKey, any> & UploadFormInput, TEvent extends { type: UploadFormEventName }> {
  context: TContext;
  hydrate: ParentNode;
}

export interface UploadFormMachine<TContext extends Record<UploadFormContextKey, any> & UploadFormInput, TEvent extends { type: UploadFormEventName }> {
  state: UploadFormState;
  context: TContext;
  nodes: ChildNode[];
  send(event: TEvent | TEvent['type']): void;
  subscribe(listener: (machine: UploadFormMachine<TContext, TEvent>) => void): () => void;
  start(): UploadFormMachine<TContext, TEvent>;
  stop(): void;
}

export function createUploadForm<TContext extends Record<UploadFormContextKey, any> & UploadFormInput = Record<UploadFormContextKey, any> & UploadFormInput, TEvent extends { type: UploadFormEventName } = { type: UploadFormEventName }>(options: CreateUploadFormOptions<TContext, TEvent>): UploadFormMachine<TContext, TEvent>;

// Each machine with a view as a component: its props are its context.
export type CopyButtonProps = Partial<Record<CopyButtonContextKey, unknown>> & CopyButtonInput;
export declare const CopyButton: (props: CopyButtonProps) => unknown;
export type UploadFormProps = Partial<Record<UploadFormContextKey, unknown>> & UploadFormInput;
export declare const UploadForm: (props: UploadFormProps) => unknown;

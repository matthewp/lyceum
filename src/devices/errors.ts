// A cloud account's sign-in no longer works: the token was refused (401 or
// 403) and couldn't be refreshed. The device needs signing in again.
export class DeviceAuthError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "DeviceAuthError";
    this.status = status;
  }
}

export const isAuthStatus = (status: number) => status === 401 || status === 403;

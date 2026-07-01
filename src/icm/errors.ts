export type IcmErrorCode =
  | "NOT_ICM_ROOT"
  | "PATH_OUTSIDE_ROOT"
  | "PATH_NOT_FOUND"
  | "ALREADY_EXISTS"
  | "INVALID_SCOPE"
  | "INVALID_INPUT"
  | "CONFIRM_REQUIRED"
  | "PARSE_ERROR";

export class IcmError extends Error {
  readonly code: IcmErrorCode;

  constructor(code: IcmErrorCode, message: string) {
    super(message);
    this.name = "IcmError";
    this.code = code;
  }
}

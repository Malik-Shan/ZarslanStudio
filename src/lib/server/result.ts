export type AppErrorCode =
   | 'UNAUTHENTICATED'
   | 'FORBIDDEN'
   | 'NOT_FOUND'
   | 'VALIDATION_ERROR'
   | 'CONFLICT'
   | 'INTERNAL_ERROR';

export type AppError = {
   code: AppErrorCode;
   message: string;
};

export type Result<T> =
| {
   data: T;
   error: null;
}
| {
   data: null;
   error: AppError;
};

export function success<T>(data: T): Result<T> {
   return {
      data,
      error: null,
   };
}

export function failure(
   code: AppErrorCode,
   message: string,
): Result<never> {
   return {
      data: null,
      error: { code, message },
   };
}

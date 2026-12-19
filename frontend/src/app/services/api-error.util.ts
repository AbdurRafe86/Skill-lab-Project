import { HttpErrorResponse } from '@angular/common/http';

export function extractApiErrorMessage(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Unable to reach the backend server. Please ensure Spring Boot is running on port 8080.';
    }
    const body = err.error;
    if (body && typeof body === 'object') {
      if (typeof body.message === 'string' && body.message.trim().length > 0) {
        return body.message;
      }
      if (body.fieldErrors && typeof body.fieldErrors === 'object') {
        const msgs = Object.values(body.fieldErrors).filter((v): v is string => typeof v === 'string');
        if (msgs.length > 0) {
          return msgs.join(' | ');
        }
      }
    }
    if (typeof err.message === 'string' && err.message.trim().length > 0) {
      return err.message;
    }
  }
  return fallback;
}

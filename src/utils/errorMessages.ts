/**
 * Centralized user-friendly error message mapper.
 * Converts technical Supabase/API errors into clear English messages.
 */

const ERROR_MAP: Record<string, string> = {
  // Auth errors
  'Invalid login credentials': 'Incorrect access code or password.',
  'Email not confirmed': 'Email has not been confirmed yet. Please check your inbox.',
  'Too many requests': 'Too many attempts. Please wait a few minutes and try again.',
  'User already registered': 'This email is already registered in the system.',
  'invalid_credentials': 'Incorrect access code or password.',
  'user_already_exists': 'This user already exists in the system.',
  'email_exists': 'This email is already registered in the system.',
  'weak_password': 'The password does not meet the security requirements.',
  'session_not_found': 'Your session has expired. Please sign in again.',

  // Generic DB errors
  'duplicate key value violates unique constraint': 'This record already exists in the system.',
  'violates foreign key constraint': 'This action cannot be performed because there are associated records.',
  'violates not-null constraint': 'Please fill in all required fields.',
  'invalid input syntax for type date': 'The date format entered is invalid.',
  'invalid input syntax for type uuid': 'An internal error occurred. Please try again.',
  'invalid input syntax for type integer': 'Please enter a valid number.',
  'invalid input syntax for type numeric': 'Please enter a valid numeric value.',
  'new row violates row-level security policy': 'You do not have permission to perform this action.',
  'JWT expired': 'Your session has expired. Please sign in again.',
  'permission denied': 'You do not have permission to perform this action.',

  // Network
  'Failed to fetch': 'Could not connect to the server. Please check your internet connection.',
  'NetworkError': 'Connection error. Please check your internet connection.',
  'Load failed': 'Could not connect to the server. Please check your internet connection.',

  // Edge function
  'Edge Function returned a non-2xx status code': 'An error occurred while processing the request. Please try again.',
  'FunctionsHttpError': 'An error occurred while processing the request. Please try again.',
  'FunctionsRelayError': 'The service is temporarily unavailable. Please try again later.',

  // Auth specifics
  'Please select an employee': 'Please select an employee.',
  'Employee ID not found': 'Could not identify the employee. Please try signing in again.',
  'Missing authorization header': 'Your session has expired. Please sign in again.',
  'Unauthorized': 'You are not authorized for this action. Please sign in again.',
  'Forbidden: Admin access required': 'This action requires administrator permissions.',
};

/**
 * Converts a technical error message to a user-friendly English message.
 * Checks for partial matches in case the error contains additional context.
 */
export const getUserFriendlyError = (error: unknown, fallback?: string): string => {
  const defaultMsg = fallback || 'An unexpected error occurred. Please try again.';

  if (!error) return defaultMsg;

  let message = '';

  if (typeof error === 'string') {
    message = error;
  } else if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'object' && error !== null && 'message' in error) {
    message = String((error as any).message);
  } else {
    return defaultMsg;
  }

  // Direct match
  if (ERROR_MAP[message]) return ERROR_MAP[message];

  // Partial match
  for (const [key, friendly] of Object.entries(ERROR_MAP)) {
    if (message.toLowerCase().includes(key.toLowerCase())) {
      return friendly;
    }
  }

  // If it already looks like a user-facing English message, pass through
  if (/^(Could not|Cannot|Please|You |Your |This |The |An |Too )/.test(message)) {
    return message;
  }

  return defaultMsg;
};

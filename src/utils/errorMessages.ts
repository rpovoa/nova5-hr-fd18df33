/**
 * Centralized user-friendly error message mapper.
 * Converts technical Supabase/API/Postgres errors into clear, specific English messages
 * that explain WHY something failed so the user can act on it.
 */

const ERROR_MAP: Record<string, string> = {
  // ---- Authentication ----
  'Invalid login credentials':
    'The access code or password is incorrect. Please check your credentials and try again.',
  'invalid_credentials':
    'The access code or password is incorrect. Please check your credentials and try again.',
  'Email not confirmed':
    'Your email address has not been confirmed yet. Please check your inbox for the confirmation link.',
  'Too many requests':
    'Too many attempts in a short period. For security reasons, please wait a few minutes before trying again.',
  'User already registered':
    'There is already an account registered with this email address. Try signing in instead, or use a different email.',
  'user_already_exists':
    'This user is already registered in the system. Please use a different email or username.',
  'email_exists':
    'This email address is already in use by another account. Please use a different email.',
  'already been registered':
    'This email address is already in use by another account. Please use a different email.',
  'weak_password':
    'The password is too weak. It must be at least 8 characters and include uppercase, lowercase, a number, and a special character.',
  'session_not_found':
    'Your session has expired due to inactivity. Please sign in again to continue.',
  'JWT expired':
    'Your session has expired. Please sign in again to continue.',
  'refresh_token_not_found':
    'Your session is no longer valid. Please sign in again.',
  'User not found':
    'No account was found with these credentials. Please check the information and try again.',
  'Password should be at least':
    'The password is too short. It must be at least 8 characters long.',

  // ---- Permissions / RLS ----
  'new row violates row-level security policy':
    'You do not have permission to create or modify this record. Please contact an administrator if you believe this is a mistake.',
  'permission denied':
    'You do not have permission to perform this action. Please contact an administrator if you need access.',
  'Forbidden: Admin access required':
    'This action is restricted to administrators only.',
  'Missing authorization header':
    'Your session has expired or is invalid. Please sign in again.',
  'Unauthorized':
    'You are not authorized to perform this action. Please sign in again.',

  // ---- Database constraint errors ----
  'duplicate key value violates unique constraint':
    'This record already exists. A unique value (such as email, username, or code) is being duplicated.',
  'violates foreign key constraint':
    'This action cannot be completed because the record is linked to other data in the system. Remove the related records first.',
  'violates not-null constraint':
    'A required field is empty. Please fill in all mandatory fields and try again.',
  'violates check constraint':
    'One of the values entered does not meet the required validation rules. Please review the form.',
  'value too long for type':
    'One of the fields exceeds the maximum allowed length. Please shorten the text and try again.',

  // ---- Data type errors ----
  'invalid input syntax for type date':
    'The date entered is in an invalid format. Please use the date picker or enter the date as DD/MM/YYYY.',
  'invalid input syntax for type timestamp':
    'The date/time entered is in an invalid format. Please use the date picker.',
  'invalid input syntax for type uuid':
    'An invalid identifier was provided. Please refresh the page and try again.',
  'invalid input syntax for type integer':
    'One of the numeric fields contains an invalid value. Please enter a whole number.',
  'invalid input syntax for type numeric':
    'One of the numeric fields contains an invalid value. Please enter a valid number (e.g., 10.50).',
  'invalid input syntax for type boolean':
    'An invalid value was provided for a yes/no field.',

  // ---- Network / connectivity ----
  'Failed to fetch':
    'Could not reach the server. Please check your internet connection and try again.',
  'NetworkError':
    'A network error occurred. Please check your internet connection and try again.',
  'Load failed':
    'Could not load the data. Please check your internet connection and try again.',
  'ERR_NETWORK':
    'A network error occurred. Please check your internet connection.',
  'timeout':
    'The request took too long to complete. Please try again.',

  // ---- Edge functions ----
  'Edge Function returned a non-2xx status code':
    'The server rejected the request. Please review the data submitted and try again. If the problem persists, contact support.',
  'FunctionsHttpError':
    'The server returned an error while processing your request. Please try again.',
  'FunctionsRelayError':
    'The service is temporarily unavailable. Please try again in a few moments.',
  'FunctionsFetchError':
    'Could not reach the server function. Please check your internet connection and try again.',

  // ---- File / storage ----
  'Payload too large':
    'The file you are trying to upload is too large. Please use a smaller file.',
  'mime type':
    'The file type is not supported. Please upload a valid file format.',
  'The resource already exists':
    'A file with this name already exists. Please rename the file or remove the existing one first.',
  'Object not found':
    'The requested file was not found. It may have been deleted or moved.',

  // ---- Domain specific ----
  'Please select an employee':
    'Please select an employee before continuing.',
  'Employee ID not found':
    'We could not identify your employee profile. Please sign out and sign in again.',
};

/**
 * Extracts a readable message from any error shape Supabase / fetch / JS may throw.
 */
const extractMessage = (error: unknown): string => {
  if (!error) return '';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null) {
    const e = error as any;
    // Supabase error shape often has { message, details, hint, code }
    return (
      e.message ||
      e.error_description ||
      e.error ||
      e.msg ||
      e.details ||
      e.hint ||
      ''
    );
  }
  return '';
};

/**
 * Converts a technical error into a clear, user-friendly English message that
 * explains WHY the action failed.
 */
export const getUserFriendlyError = (error: unknown, fallback?: string): string => {
  const defaultMsg =
    fallback ||
    'An unexpected error occurred. Please try again, and if the problem continues, contact support.';

  const message = extractMessage(error);
  if (!message) return defaultMsg;

  // Direct match
  if (ERROR_MAP[message]) return ERROR_MAP[message];

  // Partial match (case-insensitive)
  const lower = message.toLowerCase();
  for (const [key, friendly] of Object.entries(ERROR_MAP)) {
    if (lower.includes(key.toLowerCase())) return friendly;
  }

  // Pass through messages that already look user-facing (English sentence starting with a clear word)
  if (/^(Could not|Cannot|Please|You |Your |This |The |An |A |Too |No |There )/.test(message)) {
    return message;
  }

  // Portuguese pass-through (legacy edge functions may still send PT messages)
  if (/^(O |A |Não |Por favor|Já |Este |Esta )/i.test(message)) {
    return message;
  }

  return defaultMsg;
};

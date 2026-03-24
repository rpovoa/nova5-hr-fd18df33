/**
 * Centralized user-friendly error message mapper.
 * Converts technical Supabase/API errors into clear Portuguese messages.
 */

const ERROR_MAP: Record<string, string> = {
  // Auth errors
  'Invalid login credentials': 'Código de acesso ou palavra-passe incorretos.',
  'Email not confirmed': 'O email ainda não foi confirmado. Verifique a sua caixa de entrada.',
  'Too many requests': 'Demasiadas tentativas. Por favor, aguarde alguns minutos e tente novamente.',
  'User already registered': 'Este email já está registado no sistema.',
  'invalid_credentials': 'Código de acesso ou palavra-passe incorretos.',
  'user_already_exists': 'Este utilizador já existe no sistema.',
  'email_exists': 'Este email já está registado no sistema.',
  'weak_password': 'A palavra-passe não cumpre os requisitos de segurança.',
  'session_not_found': 'A sua sessão expirou. Por favor, inicie sessão novamente.',

  // Generic DB errors
  'duplicate key value violates unique constraint': 'Este registo já existe no sistema.',
  'violates foreign key constraint': 'Não é possível realizar esta ação porque existem registos associados.',
  'violates not-null constraint': 'Por favor, preencha todos os campos obrigatórios.',
  'invalid input syntax for type date': 'O formato da data introduzida é inválido.',
  'invalid input syntax for type uuid': 'Ocorreu um erro interno. Por favor, tente novamente.',
  'invalid input syntax for type integer': 'Por favor, insira um número válido.',
  'invalid input syntax for type numeric': 'Por favor, insira um valor numérico válido.',
  'new row violates row-level security policy': 'Não tem permissão para realizar esta ação.',
  'JWT expired': 'A sua sessão expirou. Por favor, inicie sessão novamente.',
  'permission denied': 'Não tem permissão para realizar esta ação.',

  // Network
  'Failed to fetch': 'Não foi possível ligar ao servidor. Verifique a sua ligação à internet.',
  'NetworkError': 'Erro de ligação. Verifique a sua ligação à internet.',
  'Load failed': 'Não foi possível ligar ao servidor. Verifique a sua ligação à internet.',

  // Edge function
  'Edge Function returned a non-2xx status code': 'Ocorreu um erro ao processar o pedido. Por favor, tente novamente.',
  'FunctionsHttpError': 'Ocorreu um erro ao processar o pedido. Por favor, tente novamente.',
  'FunctionsRelayError': 'O serviço está temporariamente indisponível. Tente novamente mais tarde.',

  // Auth specifics
  'Please select an employee': 'Por favor, selecione um colaborador.',
  'Employee ID not found': 'Não foi possível identificar o colaborador. Tente iniciar sessão novamente.',
  'Missing authorization header': 'A sua sessão expirou. Por favor, inicie sessão novamente.',
  'Unauthorized': 'Não tem autorização para esta ação. Inicie sessão novamente.',
  'Forbidden: Admin access required': 'Esta ação requer permissões de administrador.',
};

/**
 * Converts a technical error message to a user-friendly Portuguese message.
 * Checks for partial matches in case the error contains additional context.
 */
export const getUserFriendlyError = (error: unknown, fallback?: string): string => {
  const defaultMsg = fallback || 'Ocorreu um erro inesperado. Por favor, tente novamente.';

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

  // If it already looks like a Portuguese user-facing message (starts with common Portuguese patterns), pass through
  if (/^(Não |O |A |Este |Por favor|Ocorreu|Demasiadas|Esta )/.test(message)) {
    return message;
  }

  return defaultMsg;
};

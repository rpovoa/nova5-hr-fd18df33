export const getStatusColor = (status: string) => {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-800';
    case 'rejected':
      return 'bg-red-100 text-red-800';
    case 'submitted':
      return 'bg-yellow-100 text-yellow-800';
    case 'draft':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getStatusLabel = (status: string) => {
  switch (status) {
    case 'approved':
      return 'Aprovado';
    case 'rejected':
      return 'Rejeitado';
    case 'submitted':
      return 'Por aprovar';
    case 'draft':
      return 'Rascunho';
    default:
      return status;
  }
};

export const getAbsenceTypeLabel = (type: string) => {
  switch (type) {
    case 'vacation':
      return 'Férias';
    case 'sick_leave':
      return 'Baixa médica';
    case 'personal':
      return 'Pessoal';
    case 'maternity':
      return 'Maternidade';
    case 'paternity':
      return 'Paternidade';
    case 'other':
      return 'Outro';
    default:
      return type;
  }
};

export const formatDate = (dateString: string | undefined) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('pt-PT');
};

export const calculateDays = (startDate: string, endDate: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
  return diffDays;
};
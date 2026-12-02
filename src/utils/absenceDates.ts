export const getAbsenceDateValidationError = (
  startDate: string,
  endDate: string,
): string | null => {
  if (!startDate || !endDate) {
    return 'Please select both the start date and the end date.';
  }

  if (endDate < startDate) {
    return 'The end date cannot be before the start date.';
  }

  return null;
};

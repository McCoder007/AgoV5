import { parse, isValid, isFuture } from 'date-fns';

export interface DateValidationResult {
  isValid: boolean;
  error: string;
}

export const validateDate = (val: string): DateValidationResult => {
  if (!val) {
    return { isValid: true, error: '' };
  }

  // Try mm/dd/yyyy
  const parsed = parse(val, 'MM/dd/yyyy', new Date());
  if (!isValid(parsed)) {
    return { isValid: false, error: 'Please use mm/dd/yyyy' };
  }

  if (isFuture(parsed)) {
    return { isValid: false, error: 'Date cannot be in the future' };
  }

  return { isValid: true, error: '' };
};

/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';
import { getAbsenceDateValidationError } from './absenceDates';

describe('absence date validation', () => {
  it('allows a one-day vacation with the same start and end date', () => {
    expect(getAbsenceDateValidationError('2026-12-07', '2026-12-07')).toBeNull();
  });

  it('allows a vacation period spanning multiple days', () => {
    expect(getAbsenceDateValidationError('2026-12-07', '2026-12-11')).toBeNull();
  });

  it('rejects an end date before the start date', () => {
    expect(getAbsenceDateValidationError('2026-12-11', '2026-12-07')).toBe(
      'The end date cannot be before the start date.',
    );
  });

  it('requires both dates', () => {
    expect(getAbsenceDateValidationError('2026-12-07', '')).toBe(
      'Please select both the start date and the end date.',
    );
  });
});

export interface ExcelValidationResult {
  valid: boolean;
  errors: string[];
}

export class ExcelValidation {
  validateRequired(
    data: Record<string, unknown>,
    fields: string[]
  ): ExcelValidationResult {
    const errors: string[] = [];

    fields.forEach((field) => {
      if (
        data[field] === undefined ||
        data[field] === null ||
        data[field] === ""
      ) {
        errors.push(
          `Missing required field: ${field}`
        );
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
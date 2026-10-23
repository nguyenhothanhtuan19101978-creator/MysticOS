export interface ExcelSchemaMapping {
  [excelColumn: string]: string;
}

export interface ExcelMappingResult<T = unknown> {
  success: boolean;
  data: T;
  errors: string[];
}

export class ExcelSchemaMapper {
  map<T extends Record<string, unknown>>(
    source: Record<string, unknown>,
    schema: ExcelSchemaMapping
  ): ExcelMappingResult<T> {
    const mapped: Record<string, unknown> = {};
    const errors: string[] = [];

    Object.entries(schema).forEach(
      ([excelColumn, targetField]) => {
        if (!(excelColumn in source)) {
          errors.push(
            `Missing column: ${excelColumn}`
          );
          return;
        }

        mapped[targetField] = source[excelColumn];
      }
    );

    return {
      success: errors.length === 0,
      data: mapped as T,
      errors,
    };
  }
}
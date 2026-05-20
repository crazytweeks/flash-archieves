import type { Field } from 'payload';

/**
 * Merges two arrays of fields, ensuring that fields with the same name are not duplicated.
 * Fields from the 'newFields' array will overwrite fields with the same name from 'baseFields'.
 */
export function mergeFields(baseFields: Field[], newFields: Field[]): Field[] {
  const mergedFields = [...baseFields];

  newFields.forEach((newField) => {
    if ('name' in newField) {
      const existingFieldIndex = mergedFields.findIndex(
        (f) => 'name' in f && f.name === newField.name
      );

      if (existingFieldIndex > -1) {
        mergedFields[existingFieldIndex] = newField;
      } else {
        mergedFields.push(newField);
      }
    } else {
      // For fields without a name (like tabs, rows, etc.), we just append them
      // Note: This might still lead to duplicates if they contain named subfields,
      // but Better Auth fields are usually flat top-level fields.
      mergedFields.push(newField);
    }
  });

  return mergedFields;
}

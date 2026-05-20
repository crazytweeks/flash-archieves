export function filterProps<T extends Record<string, any>>(
  props: T,
  validKeys: string[]
): Partial<T> {
  const filtered: Partial<T> = {};
  Object.keys(props).forEach((key) => {
    if (validKeys.includes(key)) {
      filtered[key as keyof T] = props[key];
    }
  });
  return filtered;
}

export function getValidFieldPropertyKeysForType(type: string): string[] {
  // Simplified for now, just return most common ones
  return [
    'name',
    'type',
    'label',
    'required',
    'unique',
    'index',
    'admin',
    'custom',
    'defaultValue',
    'saveToJWT',
    'hidden',
    'readOnly',
    'validate',
    'hooks',
    'access',
    'relationTo',
    'hasMany',
    'options',
  ];
}

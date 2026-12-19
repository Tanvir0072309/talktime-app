/* Read only own data fields when looking up spreadsheet columns and report buckets. */
export function ownValue<T extends object, K extends keyof T>(record: T, key: K): T[K] | undefined {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  return descriptor?.value as T[K] | undefined;
}

export function requiredValue<T extends object, K extends keyof T>(record: T, key: K): T[K] {
  const value = ownValue(record, key);
  if (value === undefined) throw new Error('Missing record field: ' + String(key));
  return value;
}

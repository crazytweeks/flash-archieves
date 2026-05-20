export function set<T extends Record<string, unknown>, V = unknown>(
  target: T,
  rawPath: string,
  value: V
): T {
  if (!rawPath) return target;

  const tokens = rawPath.split('.');
  let node: any = target;

  for (let i = 0; i < tokens.length; i += 1) {
    const raw = tokens[i];
    const prepend = raw.startsWith('[]');
    const append = raw.endsWith('[]');
    const idxMatch = raw.match(/\[(\d+)]$/);
    const hasIndex = Boolean(idxMatch);
    const index = hasIndex ? Number(idxMatch![1]) : -1;
    const key = prepend
      ? raw.slice(2)
      : append
        ? raw.slice(0, -2)
        : hasIndex
          ? raw.slice(0, raw.length - idxMatch![0].length)
          : raw;
    const last = i === tokens.length - 1;

    if (prepend || append) {
      if (!Array.isArray(node[key])) node[key] = [];
      if (last) {
        prepend ? (node[key] as any[]).unshift(value) : (node[key] as any[]).push(value);
        return target;
      }
      const next: Record<string, unknown> = {};
      prepend ? (node[key] as any[]).unshift(next) : (node[key] as any[]).push(next);
      node = next;
      continue;
    }

    if (hasIndex) {
      if (!Array.isArray(node[key])) node[key] = [];
      const arr: any[] = node[key] as any[];
      while (arr.length <= index) arr.push(undefined);
      if (last) {
        arr[index] = value;
        return target;
      }
      if (arr[index] === undefined) arr[index] = {};
      node = arr[index];
      continue;
    }

    if (last) {
      node[key] = value;
      return target;
    }
    if (node[key] === undefined) node[key] = {};
    node = node[key];
  }

  return target;
}

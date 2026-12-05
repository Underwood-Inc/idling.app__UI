type LocalizedFn = () => string;

function isLocalizedFn(value: unknown): value is LocalizedFn {
  return typeof value === 'function';
}

/** typesafe-i18n namespaces are often functions with leaf translators attached as properties. */
function isLlRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && (typeof value === 'object' || typeof value === 'function');
}

function isNumericKeyedRecord(value: unknown): value is Record<string, unknown> {
  if (!isLlRecord(value) || Array.isArray(value)) {
    return false;
  }
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => /^\d+$/.test(key));
}

function sortedNumericKeys(record: Record<string, unknown>): string[] {
  return Object.keys(record).sort((a, b) => Number(a) - Number(b));
}

/** JSON locales store lists as `{ "0": …, "1": … }`; catalogs often use arrays. */
export function typesafeIndexedListToArray<T>(value: T[] | Record<string, T>): T[] {
  if (Array.isArray(value)) {
    return value;
  }
  return sortedNumericKeys(value as Record<string, unknown>).map(
    (key) => (value as Record<string, T>)[key] as T
  );
}

/** Project nested `ll.*` functions onto a plain English catalog tree. */
export function resolveCatalogFromLl<T>(english: T, localized: unknown): T {
  if (english === null || english === undefined) {
    return english;
  }

  if (typeof english === 'string') {
    if (isLocalizedFn(localized)) {
      const resolved = localized();
      if (resolved) {
        return resolved as T;
      }
      return english;
    }
    return english;
  }

  if (Array.isArray(english)) {
    if (Array.isArray(localized)) {
      return english.map((row, index) =>
        resolveCatalogFromLl(row, localized[index])
      ) as T;
    }
    if (isNumericKeyedRecord(localized)) {
      const keys = sortedNumericKeys(localized);
      return keys.map((key, index) =>
        resolveCatalogFromLl(english[index], localized[key])
      ) as T;
    }
    return english;
  }

  if (typeof english === 'object') {
    const enRecord = english as Record<string, unknown>;
    const llRecord = isLlRecord(localized) ? localized : {};
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(enRecord)) {
      result[key] = resolveCatalogFromLl(enRecord[key], llRecord[key]);
    }
    return result as T;
  }

  return english;
}
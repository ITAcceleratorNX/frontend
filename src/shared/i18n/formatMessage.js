/**
 * Подстановка {key} в строку словаря.
 * @param {string} template
 * @param {Record<string, string | number>} vars
 */
export function formatMessage(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] != null ? String(vars[key]) : `{${key}}`,
  );
}
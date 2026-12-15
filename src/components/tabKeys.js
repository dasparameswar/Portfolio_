/**
 * Arrow / Home / End handling for an ARIA tablist with selection following
 * focus. Tabs must carry id={`${prefix}-${key}`}.
 */
export function handleTabKeys(e, keys, current, select, { prefix, vertical = false } = {}) {
  const next = vertical ? 'ArrowDown' : 'ArrowRight';
  const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
  const i = keys.indexOf(current);
  let to = null;
  if (e.key === next) to = keys[(i + 1) % keys.length];
  else if (e.key === prev) to = keys[(i - 1 + keys.length) % keys.length];
  else if (e.key === 'Home') to = keys[0];
  else if (e.key === 'End') to = keys[keys.length - 1];
  if (to == null) return;
  e.preventDefault();
  select(to);
  document.getElementById(`${prefix}-${to}`)?.focus();
}

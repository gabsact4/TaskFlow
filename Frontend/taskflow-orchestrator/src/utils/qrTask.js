export function decodeTaskQr(data) {
  const raw = String(data || '').trim();
  if (!raw) throw new Error('O QR Code está vazio.');
  let value = null;
  try {
    const json = raw.startsWith('taskflow-task:') ? raw.slice('taskflow-task:'.length) : raw;
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) value = parsed;
  } catch {}
  if (!value && /^taskflow:\/\//i.test(raw)) {
    const parsedUrl = new URL(raw);
    value = Object.fromEntries(parsedUrl.searchParams.entries());
  }
  if (!value) value = { title: raw };
  const title = String(value.title || value.name || '').trim();
  if (!title) throw new Error('O QR Code precisa conter o campo "title".');
  if (title.length > 180) throw new Error('O título do QR Code ultrapassa 180 caracteres.');
  const priority = ['low', 'medium', 'high'].includes(String(value.priority).toLowerCase()) ? String(value.priority).toLowerCase() : 'medium';
  return {
    title,
    description: String(value.description || '').slice(0, 2000),
    projectId: value.projectId == null ? null : String(value.projectId),
    dueDate: /^\d{4}-\d{2}-\d{2}$/.test(value.dueDate || '') ? value.dueDate : null,
    priority,
    tags: Array.isArray(value.tags) ? value.tags.filter((tag) => typeof tag === 'string').slice(0, 20) : [],
  };
}

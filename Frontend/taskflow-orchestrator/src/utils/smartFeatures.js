const TAG_RULES = [
  ['bug', /\b(bug|erro|falha|defeito|corrigir|corre[cç][aã]o)\b/i],
  ['design', /\b(design|interface|ui|ux|visual|layout)\b/i],
  ['frontend', /\b(frontend|front-end|react|tela|componente)\b/i],
  ['backend', /\b(backend|back-end|api|servidor|endpoint)\b/i],
  ['teste', /\b(teste|testar|qa|valida[cç][aã]o)\b/i],
  ['documentação', /\b(documenta[cç][aã]o|documentar|readme|manual)\b/i],
  ['reunião', /\b(reuni[aã]o|alinhamento|planejamento)\b/i],
  ['urgente', /\b(urgente|urg[eê]ncia|bloqueador|cr[ií]tico)\b/i],
];

export function suggestTags(text = '') {
  return TAG_RULES.filter(([, pattern]) => pattern.test(text)).map(([tag]) => tag);
}

const SENTIMENT = {
  positive: ['obrigado', 'obrigada', 'parabéns', 'parabens', 'ótimo', 'otimo', 'excelente', 'perfeito', 'consegui', 'resolvido', 'bom', 'boa', 'feliz', 'adorei', 'funcionou'],
  negative: ['problema', 'erro', 'falha', 'péssimo', 'pessimo', 'ruim', 'atraso', 'bloqueado', 'bloqueada', 'frustrado', 'frustrada', 'não funciona', 'nao funciona', 'preocupado', 'preocupada', 'urgente'],
};

export function analyzeSentiment(text = '') {
  const normalized = text.toLocaleLowerCase('pt-BR');
  const score = SENTIMENT.positive.filter((word) => normalized.includes(word)).length - SENTIMENT.negative.filter((word) => normalized.includes(word)).length;
  if (score > 0) return { label: 'Positivo', color: '#16A34A', icon: 'happy-outline' };
  if (score < 0) return { label: 'Requer atenção', color: '#DC2626', icon: 'alert-circle-outline' };
  return { label: 'Neutro', color: '#6B7280', icon: 'remove-circle-outline' };
}

export function suggestActionSteps(task) {
  const descriptionSteps = (task.description || '').split(/[\n;.!?]+/).map((part) => part.trim()).filter((part) => part.length > 8).slice(0, 5);
  const steps = descriptionSteps.length
    ? descriptionSteps.map((part) => /^\d+[.)\s]/.test(part) ? part.replace(/^\d+[.)\s]*/, '') : part)
    : [`Definir critérios de conclusão para: ${task.title}`, `Executar: ${task.title}`, 'Revisar o resultado e validar com a equipe'];
  return [...new Set([...steps, 'Validar a entrega e concluir a tarefa'])].slice(0, 6);
}

export function googleCalendarUrl(task) {
  const due = task.dueDate || task.plannedStartDate;
  const date = due ? due.replaceAll('-', '') : new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const end = new Date(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T00:00:00`);
  end.setDate(end.getDate() + 1);
  const endDate = `${end.getFullYear()}${String(end.getMonth() + 1).padStart(2, '0')}${String(end.getDate()).padStart(2, '0')}`;
  const details = [task.description, task.projectName && `Projeto: ${task.projectName}`, `Prioridade: ${task.priority || 'medium'}`].filter(Boolean).join('\n');
  const query = new URLSearchParams({ action: 'TEMPLATE', text: task.title, dates: `${date}/${endDate}`, details });
  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

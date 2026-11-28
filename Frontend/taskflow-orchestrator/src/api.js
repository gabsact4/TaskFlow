import { Platform } from 'react-native';
import Constants from 'expo-constants';

const expoHost = Constants.expoConfig?.hostUri?.split(':')[0]
  || Constants.manifest?.debuggerHost?.split(':')[0];
const host = Platform.OS === 'android' ? (expoHost || '10.0.2.2') : 'localhost';
const configuredApiUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim();
const developmentApiUrl = __DEV__ ? `http://${host}:8080` : '';
export const API_URL = (configuredApiUrl || developmentApiUrl).replace(/\/$/, '');

let token = null;
export const setToken = (value) => { token = value; };

export const authHeaders = () => token ? { Authorization: `Bearer ${token}` } : {};

export async function requestRaw(path, options = {}) {
  if (!API_URL) {
    throw new Error('A API não foi configurada nesta versão. O APK precisa ser compilado com EXPO_PUBLIC_API_URL apontando para uma API HTTPS pública.');
  }

  let response;
  const fetchOptions = options;
  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      ...fetchOptions,
      headers: {
        Accept: 'application/json',
        ...(fetchOptions.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders(),
        ...fetchOptions.headers,
      },
    });
  } catch {
    throw new Error(`Não foi possível conectar ao backend em ${API_URL}. No celular, computador e telefone precisam estar na mesma rede Wi-Fi e a API deve estar acessível na porta 8080.`);
  }
  if (!response.ok) {
    let message = response.status === 403
      ? `Acesso negado em /api${path} (403). Verifique se seu perfil tem permissão para esta ação.`
      : `Erro ${response.status} em /api${path}.`;
    try {
      const body = await response.json();
      message = body.message || body.error || body.detail || message;
    } catch {}
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return response;
}

export async function request(path, options = {}) {
  const response = await requestRaw(path, options);
  if (response.status === 204) return null;
  return response.json();
}

export const normalizeUser = (u) => ({ ...u, id: String(u.id), role: ({ ADMIN: 'master', MASTER: 'master', PO: 'po', DEV: 'dev', USER: 'dev' })[u.role] || 'dev', active: true });
export const normalizeProject = (p) => ({ ...p, id: String(p.id), ownerId: String(p.ownerId), memberIds: [...new Set([String(p.ownerId), ...(p.memberIds || []).map(String)])], color: '#4F46E5', deadline: null, status: p.status?.toLowerCase() });
export const normalizeTask = (t) => ({
  ...t,
  tags: Array.isArray(t.tags) ? t.tags : [],
  id: String(t.id), projectId: String(t.projectId), assigneeId: t.assigneeId == null ? null : String(t.assigneeId),
  parentTaskId: t.parentTaskId == null ? null : String(t.parentTaskId),
  creatorId: String(t.creatorId), status: ({ TODO: 'todo', IN_PROGRESS: 'doing', REVIEW: 'review', DONE: 'done' })[t.status] || 'todo',
  priority: (t.priority || 'MEDIUM').toLowerCase(),
  recurrence: (t.recurrence || 'NONE').toLowerCase(),
  plannedStartDate: t.plannedStartDate || null,
  estimatedHours: t.estimatedHours == null ? null : Number(t.estimatedHours),
  checklist: (t.checklist || []).map((item) => ({ ...item, id: String(item.id) })),
});
export const apiStatus = (status) => ({ todo: 'TODO', doing: 'IN_PROGRESS', review: 'REVIEW', done: 'DONE' })[status] || 'TODO';

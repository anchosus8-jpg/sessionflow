const STORAGE_KEY = 'sessionflow_exams_v1';
const IMPORT_BACKUP_KEY = 'sessionflow_import_backup_v1';

const DEFAULT_EXAMS = [
  {
    id: 'demo-1',
    title: 'Алгоритмы и структуры данных',
    type: 'Экзамен',
    date: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    readiness: 75,
    completed: false,
    notes: 'Повторить графы, хеш-таблицы и сложность сортировок.',
  },
  {
    id: 'demo-2',
    title: 'Веб-разработка (Vibe Coding Sprint)',
    type: 'Зачёт',
    date: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0],
    readiness: 95,
    completed: true,
    notes: 'Проверить деплой на Vercel и структуру README.',
  },
];

export function loadExams() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_EXAMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_EXAMS;
  } catch {
    return DEFAULT_EXAMS;
  }
}

export function saveExams(exams) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
}

export function hasImportBackup() {
  return localStorage.getItem(IMPORT_BACKUP_KEY) !== null;
}

export function saveImportBackup(exams) {
  localStorage.setItem(IMPORT_BACKUP_KEY, JSON.stringify(exams));
}

export function loadImportBackup() {
  const raw = localStorage.getItem(IMPORT_BACKUP_KEY);
  if (!raw) return null;

  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Не удалось восстановить сохранённый план.');
  }
  return parsed;
}

export function clearImportBackup() {
  localStorage.removeItem(IMPORT_BACKUP_KEY);
}

export function exportExamsToJson(exams) {
  const blob = new Blob([JSON.stringify(exams, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sessionflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseImportedJson(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data)) {
    throw new Error('Файл должен содержать массив дисциплин.');
  }
  return data.map((item, idx) => {
    if (!item || typeof item.title !== 'string' || !item.date) {
      throw new Error(`Ошибка формата в записи #${idx + 1}.`);
    }
    return {
      id: item.id || `imported-${Date.now()}-${idx}`,
      title: item.title.trim(),
      type: ['Экзамен', 'Зачёт', 'Курсовая'].includes(item.type)
        ? item.type
        : 'Экзамен',
      date: item.date,
      readiness: Math.min(100, Math.max(0, Number(item.readiness) || 0)),
      completed: Boolean(item.completed),
      notes: typeof item.notes === 'string' ? item.notes.trim() : '',
    };
  });
}

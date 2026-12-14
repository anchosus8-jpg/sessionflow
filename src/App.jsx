import React, { useEffect, useMemo, useRef, useState } from 'react';
import ExamForm from './components/ExamForm';
import ExamList from './components/ExamList';
import StatsPanel from './components/StatsPanel';
import {
  clearImportBackup,
  exportExamsToJson,
  hasImportBackup,
  loadImportBackup,
  loadExams,
  parseImportedJson,
  saveImportBackup,
  saveExams,
} from './utils/storage';
import { EXAM_TYPES } from './utils/validation';

export default function App() {
  const [exams, setExams] = useState(() => loadExams());
  const [editingExam, setEditingExam] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('date');
  const [importError, setImportError] = useState('');
  const [canUndoImport, setCanUndoImport] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    saveExams(exams);
  }, [exams]);

  useEffect(() => {
    try {
      setCanUndoImport(hasImportBackup());
    } catch (err) {
      setImportError(err.message || 'Не удалось проверить сохранённый план.');
    }
  }, []);

  const handleSaveExam = (examData) => {
    if (editingExam) {
      setExams((prev) =>
        prev.map((item) =>
          item.id === editingExam.id ? { ...item, ...examData } : item
        )
      );
      setEditingExam(null);
    } else {
      const newExam = {
        ...examData,
        id: `exam-${Date.now()}`,
        completed: false,
      };
      setExams((prev) => [newExam, ...prev]);
    }
  };

  const handleToggleComplete = (id) => {
    setExams((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDeleteExam = (id) => {
    setExams((prev) => prev.filter((item) => item.id !== id));
    if (editingExam?.id === id) {
      setEditingExam(null);
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImportedJson(String(reader.result));
        saveImportBackup(exams);
        setExams(imported);
        setEditingExam(null);
        setCanUndoImport(true);
        setImportError('');
      } catch (err) {
        setImportError(err.message || 'Не удалось прочитать JSON-файл.');
      }
    };
    reader.onerror = () => {
      setImportError('Не удалось прочитать выбранный JSON-файл.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUndoImport = () => {
    try {
      const backup = loadImportBackup();
      if (!backup) {
        throw new Error('Сохранённая копия плана не найдена.');
      }

      saveExams(backup);
      clearImportBackup();
      setExams(backup);
      setEditingExam(null);
      setCanUndoImport(false);
      setImportError('');
    } catch (err) {
      setImportError(err.message || 'Не удалось восстановить сохранённый план.');
    }
  };

  const visibleExams = useMemo(() => {
    return exams
      .filter((exam) => {
        const matchesSearch = exam.title
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase());
        const matchesType = typeFilter === 'ALL' || exam.type === typeFilter;
        const matchesStatus =
          statusFilter === 'ALL' ||
          (statusFilter === 'DONE' && exam.completed) ||
          (statusFilter === 'ACTIVE' && !exam.completed);
        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'readiness') {
          return (b.completed ? 100 : b.readiness) - (a.completed ? 100 : a.readiness);
        }
        return a.date.localeCompare(b.date);
      });
  }, [exams, searchQuery, typeFilter, statusFilter, sortBy]);

  return (
    <div className="container">
      <header className="app-header">
        <div>
          <h1>SessionFlow</h1>
          <p className="subtitle">Умный трекер подготовки к сессии и дедлайнам</p>
        </div>

        <div className="backup-actions">
          <a
            className="btn btn-secondary"
            href="/demo-exams.json"
            download="sessionflow-demo-exams.json"
          >
            Скачать пример JSON
          </a>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => exportExamsToJson(exams)}
          >
            Экспорт JSON
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            Импорт JSON
          </button>
          {canUndoImport && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleUndoImport}
            >
              Вернуть план до импорта
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            hidden
            onChange={handleImportFile}
          />
        </div>
      </header>

      {importError && <div className="alert-error">{importError}</div>}

      <StatsPanel exams={exams} />

      <ExamForm
        onSave={handleSaveExam}
        editingExam={editingExam}
        onCancelEdit={() => setEditingExam(null)}
      />

      <section className="card filter-bar" aria-label="Поиск и фильтры">
        <input
          type="search"
          placeholder="Поиск по предмету..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="ALL">Все типы контроля</option>
          {EXAM_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Все статусы</option>
          <option value="ACTIVE">В процессе</option>
          <option value="DONE">Сдано</option>
        </select>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="date">Сортировка: по дате</option>
          <option value="readiness">Сортировка: по готовности</option>
        </select>
      </section>

      <ExamList
        exams={visibleExams}
        onToggleComplete={handleToggleComplete}
        onEdit={setEditingExam}
        onDelete={handleDeleteExam}
      />
    </div>
  );
}

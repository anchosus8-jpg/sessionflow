import React, { useEffect, useState } from 'react';
import { EXAM_TYPES, validateExamInput } from '../utils/validation';

const INITIAL_STATE = {
  title: '',
  type: 'Экзамен',
  date: '',
  readiness: 50,
  notes: '',
};

export default function ExamForm({ onSave, editingExam, onCancelEdit }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingExam) {
      setFormData({
        title: editingExam.title,
        type: editingExam.type,
        date: editingExam.date,
        readiness: editingExam.readiness,
        notes: editingExam.notes || '',
      });
      setErrors({});
    } else {
      setFormData(INITIAL_STATE);
    }
  }, [editingExam]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateExamInput(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    onSave({
      ...formData,
      title: formData.title.trim(),
      readiness: Number(formData.readiness),
      notes: formData.notes.trim(),
    });

    setFormData(INITIAL_STATE);
    setErrors({});
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <h2>{editingExam ? 'Редактировать дисциплину' : 'Добавить дисциплину'}</h2>

      <div className="form-row">
        <label>
          Название предмета *
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Например: Базы данных"
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </label>

        <label>
          Тип контроля *
          <select name="type" value={formData.type} onChange={handleChange}>
            {EXAM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errors.type && <span className="error-text">{errors.type}</span>}
        </label>
      </div>

      <div className="form-row">
        <label>
          Дата сдачи *
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
          />
          {errors.date && <span className="error-text">{errors.date}</span>}
        </label>

        <label>
          Готовность ({formData.readiness}%)
          <input
            type="range"
            name="readiness"
            min="0"
            max="100"
            value={formData.readiness}
            onChange={handleChange}
          />
          {errors.readiness && (
            <span className="error-text">{errors.readiness}</span>
          )}
        </label>
      </div>

      <label>
        Заметки / список билетов
        <input
          type="text"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Темы для повторения, аудитория, преподаватель..."
        />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editingExam ? 'Сохранить изменения' : 'Добавить в план'}
        </button>
        {editingExam && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancelEdit}
          >
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}

import React from 'react';

export default function ExamList({
  exams,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  if (exams.length === 0) {
    return (
      <div className="card empty-state">
        <p>Дисциплины не найдены. Измените фильтры или добавьте новый предмет.</p>
      </div>
    );
  }

  return (
    <div className="exam-list">
      {exams.map((exam) => (
        <article
          key={exam.id}
          className={`card exam-card ${exam.completed ? 'exam-card--done' : ''}`}
        >
          <div className="exam-header">
            <div>
              <span className="badge">{exam.type}</span>
              <span className="exam-date">📅 {exam.date}</span>
              <h3>{exam.title}</h3>
            </div>
            <span className="readiness-pill">
              {exam.completed ? 'Сдано (100%)' : `Готовность: ${exam.readiness}%`}
            </span>
          </div>

          {exam.notes && <p className="exam-notes">{exam.notes}</p>}

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${exam.completed ? 100 : exam.readiness}%` }}
            />
          </div>

          <div className="exam-actions">
            <button
              type="button"
              className="btn btn-success"
              onClick={() => onToggleComplete(exam.id)}
            >
              {exam.completed ? 'Вернуть в работу' : 'Отметить сданным'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onEdit(exam)}
            >
              Редактировать
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => onDelete(exam.id)}
            >
              Удалить
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

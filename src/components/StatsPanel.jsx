import React from 'react';

export default function StatsPanel({ exams }) {
  const totalCount = exams.length;
  const completedCount = exams.filter((e) => e.completed).length;

  const averageReadiness =
    totalCount === 0
      ? 0
      : Math.round(
          exams.reduce((sum, item) => sum + (item.completed ? 100 : item.readiness), 0) /
            totalCount
        );

  const upcomingExam = [...exams]
    .filter((e) => !e.completed)
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <section className="stats-grid" aria-label="Сводка по сессии">
      <div className="stat-card">
        <span className="stat-label">Сдано дисциплин</span>
        <strong className="stat-value">
          {completedCount} из {totalCount}
        </strong>
      </div>

      <div className="stat-card">
        <span className="stat-label">Общая готовность</span>
        <strong className="stat-value">{averageReadiness}%</strong>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${averageReadiness}%` }}
          />
        </div>
      </div>

      <div className="stat-card">
        <span className="stat-label">Ближайшая сдача</span>
        <strong className="stat-value stat-value--small">
          {upcomingExam ? `${upcomingExam.title} (${upcomingExam.date})` : 'Всё сдано!'}
        </strong>
      </div>
    </section>
  );
}

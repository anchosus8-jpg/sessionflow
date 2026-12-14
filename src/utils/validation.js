export const EXAM_TYPES = ['Экзамен', 'Зачёт', 'Курсовая'];

export function validateExamInput(formData) {
  const errors = {};
  const trimmedTitle = formData.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Введите название дисциплины.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Название должно содержать минимум 2 символа.';
  } else if (trimmedTitle.length > 80) {
    errors.title = 'Название не должно превышать 80 символов.';
  }

  if (!formData.date) {
    errors.date = 'Укажите дату сдачи.';
  } else if (Number.isNaN(Date.parse(formData.date))) {
    errors.date = 'Некорректный формат даты.';
  }

  if (!EXAM_TYPES.includes(formData.type)) {
    errors.type = 'Выберите корректный тип контроля.';
  }

  const readinessNum = Number(formData.readiness);
  if (
    formData.readiness === '' ||
    Number.isNaN(readinessNum) ||
    readinessNum < 0 ||
    readinessNum > 100
  ) {
    errors.readiness = 'Готовность должна быть числом от 0 до 100.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

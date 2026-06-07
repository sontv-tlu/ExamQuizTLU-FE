export const getAcademicYears = (startYear = 2026, count = 10) => {
  const years = [];
  for (let i = 0; i < count; i++) {
    const y = startYear + i;
    years.push(`${y}-${y + 1}`);
  }
  return years;
};

export const ACADEMIC_YEARS = getAcademicYears(2026, 10);

export const formatDateTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('vi-VN');
};

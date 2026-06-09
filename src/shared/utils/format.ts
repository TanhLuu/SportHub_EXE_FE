// src/shared/utils/format.ts

/**
 * Định dạng ngày theo dd/MM/yyyy HH:mm:ss
 */
export function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const format = {
  formatDateTime,
};

export function parseTime(timeStr: string): {hours: number; minutes: number} {
  const [h, m] = timeStr.split(':').map(Number);
  return {hours: h, minutes: m};
}

export function timeToMinutes(timeStr: string): number {
  const {hours, minutes} = parseTime(timeStr);
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(timeStr: string): string {
  const {hours, minutes} = parseTime(timeStr);
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function addMinutes(timeStr: string, mins: number): string {
  const total = timeToMinutes(timeStr) + mins;
  return minutesToTime(total);
}

export function isTimeBefore(a: string, b: string): boolean {
  return timeToMinutes(a) < timeToMinutes(b);
}

export function isTimeAfter(a: string, b: string): boolean {
  return timeToMinutes(a) > timeToMinutes(b);
}

export function getTimeDiffMinutes(start: string, end: string): number {
  return timeToMinutes(end) - timeToMinutes(start);
}

export function getCurrentTimeStr(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function getTodayDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDayOfWeek(): number {
  return new Date().getDay(); // 0=Sun
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

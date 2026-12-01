export const isBlank = (v: any) => v === '' || v === null || (Array.isArray(v) && v.length === 0);

export const sanitize = (obj: Record<string, any>) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => !isBlank(v)));

const toIsoIfValid = (year: string, month: string, day: string): string | undefined => {
  const date = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

export const formatDate = (d?: string) => {
  const trimmed = d?.trim();
  if (!trimmed) return undefined;

  const ymd = trimmed.match(/^(\d{4})[-/](\d{2})[-/](\d{2})$/);
  if (ymd) {
    return toIsoIfValid(ymd[1], ymd[2], ymd[3]) ?? trimmed;
  }

  const dmy = trimmed.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (dmy) {
    return toIsoIfValid(dmy[3], dmy[2], dmy[1]) ?? trimmed;
  }

  return trimmed;
};

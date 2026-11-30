export type Department = 'Engineering' | 'Design' | 'Sales' | 'Support';
export type Employee = {
  id: number;
  name: string;
  email: string;
  department: Department;
  salary: number;
  active: boolean;
};
export type SortDirection = 'asc' | 'desc';
const first = ['Alex', 'Camille', 'Jules', 'Lina', 'Morgan', 'Noa', 'Sasha', 'Yanis'];
const last = ['Bernard', 'Cohen', 'Dubois', 'Garcia', 'Leclerc', 'Martin', 'Petit', 'Roux'];
const departments: Department[] = ['Engineering', 'Design', 'Sales', 'Support'];
export const DATASET_SIZES = [1000, 10000, 50000, 100000] as const;
export function createEmployees(count = 10000): Employee[] {
  return Array.from({ length: count }, (_, i) => {
    const f = first[i % first.length];
    const l = last[Math.floor(i / first.length) % last.length];
    return {
      id: i + 1,
      name: `${f} ${l} ${i + 1}`,
      email: `${f}.${l}.${i + 1}@example.test`.toLowerCase(),
      department: departments[i % 4],
      salary: 32000 + ((i * 7919) % 88000),
      active: i % 7 !== 0,
    };
  });
}
export function filterAndSortEmployees(
  rows: Employee[],
  query: string,
  activeOnly: boolean,
  direction: SortDirection,
) {
  const q = query.trim().toLowerCase();
  return rows
    .filter(
      (e) =>
        (!activeOnly || e.active) && (!q || `${e.name} ${e.email} ${e.department}`.toLowerCase().includes(q)),
    )
    .toSorted((a, b) => (direction === 'desc' ? b.salary - a.salary : a.salary - b.salary));
}
export async function mockMetadata() {
  await new Promise((resolve) => setTimeout(resolve, 120));
  return { source: 'mock-api', latencyMs: 120, generatedAt: new Date().toISOString() };
}
export function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

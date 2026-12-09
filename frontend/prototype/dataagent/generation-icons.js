// Compact colored outlines and soft offset accents, inspired by the supplied Dokie reference.
const shapes = {
  Gauge: '<circle cx="11" cy="14" r="9" fill="currentColor" opacity=".13" stroke="none"/><path d="M5 20a10 10 0 1 1 16 0H5Z"/><path d="M13 5v3M6 8l2 2m12-2-2 2m-5 6 4-5"/><circle cx="13" cy="16" r="1.5"/>',
  Monitor: '<rect x="2" y="7" width="19" height="14" rx="2" fill="currentColor" opacity=".16" stroke="none"/><rect x="4" y="3" width="19" height="14" rx="2"/><path d="M9 22h9m-4.5-5v5M8 7h4v6H8zM16 7h3m-3 3h3m-3 3h3"/>',
  Table: '<rect x="2" y="5" width="17" height="17" rx="2" fill="currentColor" opacity=".16" stroke="none"/><rect x="6" y="3" width="16" height="17" rx="1.5"/><path d="M6 8h16M6 14h16M12 8v12"/>',
  SquaresFour: '<path d="m2 18 18-7 2 5-18 7Z" fill="currentColor" opacity=".16" stroke="none"/><rect x="4" y="3" width="17" height="14" rx="2"/><path d="m7 13 4-4 3 3 4-5M12.5 17v3m-4 3 4-3 4 3"/>',
  BookOpen: '<circle cx="5" cy="5" r="4" fill="currentColor" opacity=".2" stroke="none"/><path d="M8 3h8l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a3 3 0 0 1 3-3Z"/><path d="M15 3v5h6M9 12h8M9 16h8M9 19h5"/>',
  TreeStructure: '<path d="M4 5h10v15H7" stroke-width="4" opacity=".17"/><rect x="2" y="9" width="6" height="6" rx="1"/><rect x="17" y="2" width="6" height="6" rx="1"/><rect x="17" y="17" width="6" height="6" rx="1"/><path d="M8 12h5V5h4m-4 7v8h4"/>',
};
export const GENERATION_ICONS = Object.fromEntries(Object.entries(shapes).map(([name,body])=>[name,`<svg class="generation-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`]));

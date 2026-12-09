// Filled resource glyphs share a 24 × 24 canvas and inherit category color.
const svg = paths => `<svg class="ui-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${paths}</svg>`;
export const RESOURCE_ICONS = {
  Skill: svg('<path d="M8 5H5a1 1 0 0 0-1 1v4h1a2.5 2.5 0 1 1 0 5H4v5a1 1 0 0 0 1 1h5v-1a2.5 2.5 0 1 1 5 0v1h4a1 1 0 0 0 1-1v-5h1a2.5 2.5 0 1 0 0-5h-1V6a1 1 0 0 0-1-1h-5V4a2.5 2.5 0 1 0-5 0v1Z" fill="currentColor"/>'),
  Folder: svg('<path d="M3 4h6l2 2h10a1 1 0 0 1 1 1v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Z"/>'),
  FolderOpen: svg('<path d="M3 4h6l2 2h9a1 1 0 0 1 1 1v2H7a2 2 0 0 0-1.9 1.4L2 19V5a1 1 0 0 1 1-1Z"/><path d="M7 11h15a1 1 0 0 1 .94 1.34l-2.7 7.32A2 2 0 0 1 18.36 21H4l3-10Z"/>'),
  FileText: svg('<path fill-rule="evenodd" d="M5 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9h-7V2H5zm2 10h10v2H7v-2zm0 4h8v2H7v-2z"/><path d="M16 2.5V7h4.5L16 2.5Z"/>'),
  Database: svg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 8c1.8 1.3 4.8 2 8 2s6.2-.7 8-2v4c0 1.7-3.6 3-8 3s-8-1.3-8-3zm0 7c1.8 1.3 4.8 2 8 2s6.2-.7 8-2v4c0 1.7-3.6 3-8 3s-8-1.3-8-3z"/>'),
  Table: svg('<path fill-rule="evenodd" d="M4 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4zm0 6h4v4H4V9zm6 0h10v4H10V9zm-6 6h4v4H4v-4zm6 0h10v4H10v-4z"/>'),
  BookOpen: svg('<path d="M2 4.5C5.4 3.1 8.3 3.3 11 5v16c-2.7-1.7-5.6-1.9-9-.5V4.5zm20 0C18.6 3.1 15.7 3.3 13 5v16c2.7-1.7 5.6-1.9 9-.5V4.5z"/>'),
  Sparkle: svg('<path d="m12 2 3.1 6.9L22 12l-6.9 3.1L12 22l-3.1-6.9L2 12l6.9-3.1L12 2Z"/>'),
  ChartBar: svg('<rect x="3" y="13" width="5" height="8" rx="1"/><rect x="10" y="8" width="5" height="13" rx="1"/><rect x="17" y="3" width="5" height="18" rx="1"/>'),
  SquaresFour: svg('<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>'),
  MagnifyingGlass: svg('<path fill-rule="evenodd" d="M10 2a8 8 0 1 0 4.9 14.3l5.1 5.1a1.6 1.6 0 0 0 2.3-2.3l-5.1-5.1A8 8 0 0 0 10 2zm-4 8a4 4 0 1 1 8 0 4 4 0 0 1-8 0z"/>'),
};

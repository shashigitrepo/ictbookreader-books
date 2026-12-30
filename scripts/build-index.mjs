#!/usr/bin/env node
// Writes index.json: the books in this repository in the Padhaku app's catalogue format.
// The app downloads it on every start, so files uploaded here appear without an app update.
// Runs automatically on every push (.github/workflows/build-index.yml); no dependencies.
//
// Layout: <section>/<subject>[/<book>]/NN-chapter-title.pdf, and chapter-wise material in
// solutions/, notes/ and teacher-notes/: <folder>/class-N/<subject>[/<book>]/NN-chapter-title.pdf, where
// <subject> is one of scripts/subjects.json and NN is the textbook's chapter number. See README.md.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const BASE_URL = 'https://raw.githubusercontent.com/shashigitrepo/ictbookreader-books/main/';

const FILE_PATTERN = /^(\d\d)([a-z]?)-([a-z0-9]+(?:-[a-z0-9]+)*)\.pdf$/;
const FOLDER_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with', 'using']);
const ACRONYMS = new Set(['ict', 'it', 'ites', 'html', 'css', 'ai', 'ncert', 'cbse', 'scert', 'evs', 'pdf']);

const titleCase = (slug) => slug.split('-').map((word, i) => {
  if (ACRONYMS.has(word)) return word.toUpperCase();
  if (i > 0 && SMALL_WORDS.has(word)) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}).join(' ');

const readInfo = (folder) => {
  const path = join(ROOT, folder, 'info.json');
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
};

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  // boards/ holds the state boards: their lists are written by hand (boards/<board>/index.json), never put in this index.
  if (name.startsWith('.') || name === 'scripts' || (dir === ROOT && name === 'boards')) return [];
  const full = join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [relative(ROOT, full).split(sep).join('/')];
});

// Notes belong to the class subjects of the app (scripts/subjects.json, made from its catalogue).
const NOTES_SECTIONS = {
  solutions: { type: 'solutions', label: 'NCERT Solutions', order: 50 },
  notes: { type: 'notes', label: 'Notes', order: 100 },
  'teacher-notes': { type: 'teacher_notes', label: 'Teacher Notes', order: 200 },
};
const SUBJECTS = JSON.parse(readFileSync(join(ROOT, 'scripts', 'subjects.json'), 'utf8'));

const errors = [];
const folders = new Map();
// Our solutions of CBSE papers: solutions/papers/class-N/<paper>/NN-….pdf with an info.json that names the paper
// (see paperBook below). Listed as hidden books that only the app's Previous Year Papers / Sample Papers screens open.
const paperFolders = new Map();
for (const path of walk(ROOT)) {
  if (!path.endsWith('.pdf')) continue;
  const parts = path.split('/');
  const file = parts.pop();
  // notes/<board>/class-N/… and solutions/<board>/…: a state board's own files, listed by hand in boards/<board>/index.json (checked below).
  if (NOTES_SECTIONS[parts[0]] && existsSync(join(ROOT, 'boards', parts[1] ?? '', 'index.json'))) {
    if (!FILE_PATTERN.test(file)) errors.push(`${path}: file name must look like 01-chapter-title.pdf`);
    continue;
  }
  if (parts[0] === 'solutions' && parts[1] === 'papers') {
    if (parts.length !== 4 || !/^class-(10|12)$/.test(parts[2])) {
      errors.push(`${path}: put paper solutions in solutions/papers/class-10/<paper>/ or solutions/papers/class-12/<paper>/`);
      continue;
    }
    if (!FOLDER_PATTERN.test(parts[3])) errors.push(`${path}: folder name "${parts[3]}" may only use lowercase letters, digits and hyphens`);
    if (!FILE_PATTERN.test(file)) errors.push(`${path}: file name must look like 01-set-1.pdf`);
    const folder = parts.join('/');
    if (!paperFolders.has(folder)) paperFolders.set(folder, []);
    paperFolders.get(folder).push(file);
    continue;
  }
  if (NOTES_SECTIONS[parts[0]]) {
    const [section, classFolder, subjectFolder] = parts;
    if (parts.length < 3 || parts.length > 4) {
      errors.push(`${path}: put notes in ${section}/class-N/<subject>/ or ${section}/class-N/<subject>/<book>/`);
      continue;
    }
    if (!SUBJECTS[classFolder]) {
      errors.push(`${path}: "${classFolder}" must be class-6 … class-12`);
      continue;
    }
    if (!SUBJECTS[classFolder][subjectFolder]) {
      errors.push(`${path}: "${subjectFolder}" is not a subject of ${classFolder}. Use one of: ${Object.keys(SUBJECTS[classFolder]).join(', ')}`);
      continue;
    }
  } else if (parts.length < 2 || parts.length > 3) {
    errors.push(`${path}: put PDFs in <section>/<subject>/ or <section>/<subject>/<book>/`);
    continue;
  }
  const bad = parts.find((p) => !FOLDER_PATTERN.test(p));
  if (bad) errors.push(`${path}: folder name "${bad}" may only use lowercase letters, digits and hyphens`);
  if (!FILE_PATTERN.test(file)) errors.push(`${path}: file name must look like 01-chapter-title.pdf`);
  const folder = parts.join('/');
  if (!folders.has(folder)) folders.set(folder, []);
  folders.get(folder).push(file);
}

const grades = new Map();
const subjects = new Map();
const books = [];
const byPath = ([a], [b]) => a.localeCompare(b, 'en', { numeric: true });
for (const [folder, names] of [...folders].sort(byPath)) {
  if (NOTES_SECTIONS[folder.split('/')[0]]) {
    books.push(notesBook(folder, names));
    continue;
  }
  const [top, subjectFolder, bookFolder] = folder.split('/');
  const gradeMatch = /^grade-(\d+)$/.exec(top);
  if (gradeMatch && !(Number(gradeMatch[1]) >= 6 && Number(gradeMatch[1]) <= 12)) {
    errors.push(`${folder}: classes go from grade-6 to grade-12`);
    continue;
  }
  const gradeId = gradeMatch ? `g${gradeMatch[1]}` : top;
  if (!gradeMatch && !grades.has(gradeId)) {
    // Any other top-level folder is a section of its own on the home screen, e.g. cyber-safety.
    const sectionInfo = readInfo(top);
    grades.set(gradeId, { id: gradeId, title: sectionInfo.title ?? titleCase(top), order: sectionInfo.order ?? 100, kind: 'collection' });
  }
  const info = readInfo(folder);
  const subjectId = `${gradeId}-${subjectFolder}`;
  const subjectName = info.subject ?? titleCase(subjectFolder);
  if (!subjects.has(subjectId)) {
    subjects.set(subjectId, {
      id: subjectId,
      gradeId,
      name: subjectName,
      order: info.order ?? 50,
      medium: info.medium ?? 'en',
      ...(gradeMatch ? { productKey: subjectFolder.replaceAll('-', '_') } : {}),
    });
  }
  const bookId = bookFolder ? `${subjectId}-${bookFolder}` : subjectId;
  const defaultTitle = bookFolder ? titleCase(bookFolder) : gradeMatch ? `${subjectName} – Class ${gradeMatch[1]}` : subjectName;
  const chapters = names.filter((n) => FILE_PATTERN.test(n)).sort().map((name, i) => {
    const [, digits, letter, rest] = FILE_PATTERN.exec(name);
    const number = Number(digits);
    return {
      id: `${bookId}-${digits}${letter}`,
      title: info.chapters?.[name] ?? titleCase(rest),
      order: i + 1,
      source: { type: 'remote', url: `${BASE_URL}${folder}/${name}` },
      ...(number >= 1 && number <= 98 && !letter ? { number } : {}),
    };
  });
  books.push({
    id: bookId,
    gradeId,
    subjectId,
    title: info.title ?? defaultTitle,
    order: info.bookOrder ?? books.filter((b) => b.subjectId === subjectId).length + 1,
    publisher: info.publisher ?? 'Padhaku',
    medium: info.medium ?? 'en',
    ...(info.section ? { section: info.section } : {}),
    chapters,
  });
}

for (const [folder, names] of [...paperFolders].sort(byPath)) {
  const book = paperBook(folder, names);
  if (book) books.push(book);
}

/**
 * Our solution of one CBSE paper (owner, 28 Nov 2026: protected + share-as-link). The folder's info.json says which paper:
 *   { "kind": "pyq", "year": 2025, "exam": "main", "subject": "Science", "title": "Science 2025 – Solution", "medium": "en",
 *     "chapters": { "01-set-1.pdf": "Set 1 (31/1/1)" } }
 * kind "pyq" = Previous Year Paper (year required, exam main | second | compartment), "sqp" = Sample Paper (session
 * optional, e.g. "2026-27"). subject must be written exactly as the papers list (cbse-papers.json /
 * cbse-sample-papers.json) shows it. The book has no class subject (gradeId "papers"), so it appears in no subject list.
 */
function paperBook(folder, names) {
  const [, , classFolder, paperFolder] = folder.split('/');
  const grade = Number(classFolder.slice('class-'.length));
  const info = readInfo(folder);
  const bad = (why) => { errors.push(`${folder}/info.json: ${why}`); return null; };
  if (!['pyq', 'sqp'].includes(info.kind)) return bad('"kind" must be "pyq" (previous year paper) or "sqp" (sample paper)');
  if (typeof info.subject !== 'string' || !info.subject.trim()) return bad('"subject" is missing (write it as the papers list shows it)');
  const exam = info.exam ?? 'main';
  if (info.kind === 'pyq') {
    if (!Number.isInteger(info.year) || info.year < 2000 || info.year > 2100) return bad('"year" (e.g. 2025) is needed for a previous year paper');
    if (!['main', 'second', 'compartment'].includes(exam)) return bad('"exam" must be main, second or compartment');
  }
  if (info.session !== undefined && !/^\d{4}-\d{2}$/.test(info.session)) return bad('"session" must look like 2026-27');
  if (info.medium !== undefined && !['en', 'hi'].includes(info.medium)) return bad('"medium" must be en or hi');
  const bookId = `papers-g${grade}-${paperFolder}`;
  const defaultTitle = info.kind === 'pyq' ? `${info.subject} ${info.year} – Solution` : `${info.subject} Sample Paper – Solution`;
  return {
    id: bookId,
    gradeId: 'papers',
    subjectId: `papers-g${grade}`,
    title: info.title ?? defaultTitle,
    order: info.bookOrder ?? 1,
    publisher: info.publisher ?? 'Padhaku',
    medium: info.medium ?? 'en',
    type: 'solutions',
    paper: {
      kind: info.kind,
      grade,
      ...(info.kind === 'pyq' ? { year: info.year, exam } : {}),
      ...(info.session ? { session: info.session } : {}),
      subject: info.subject.trim(),
    },
    chapters: names.filter((n) => FILE_PATTERN.test(n)).sort().map((name, i) => {
      const [, digits, letter, rest] = FILE_PATTERN.exec(name);
      return {
        id: `${bookId}-${digits}${letter}`,
        title: info.chapters?.[name] ?? titleCase(rest),
        order: i + 1,
        source: { type: 'remote', url: `${BASE_URL}${folder}/${name}` },
      };
    }),
  };
}

/** Notes of one subject (or one book of it): listed in the class subject, not as a section of its own. */
function notesBook(folder, names) {
  const [section, classFolder, subjectFolder, bookFolder] = folder.split('/');
  const { type, label, order } = NOTES_SECTIONS[section];
  const number = classFolder.slice('class-'.length);
  const subjectId = `g${number}-${subjectFolder}`;
  const info = readInfo(folder);
  const bookId = `${subjectId}-${section}${bookFolder ? `-${bookFolder}` : ''}`;
  const subjectName = SUBJECTS[classFolder][subjectFolder];
  return {
    id: bookId,
    gradeId: `g${number}`,
    subjectId,
    title: info.title ?? `${bookFolder ? titleCase(bookFolder) : subjectName} – ${label}`,
    order: info.bookOrder ?? order + books.filter((b) => b.subjectId === subjectId).length,
    publisher: info.publisher ?? 'Padhaku',
    medium: info.medium ?? 'en',
    type,
    chapters: names.filter((n) => FILE_PATTERN.test(n)).sort().map((name, i) => {
      const [, digits, letter, rest] = FILE_PATTERN.exec(name);
      const chapter = Number(digits);
      return {
        id: `${bookId}-${digits}${letter}`,
        title: info.chapters?.[name] ?? titleCase(rest),
        order: i + 1,
        source: { type: 'remote', url: `${BASE_URL}${folder}/${name}` },
        // 05a, 05b… are extra notes for chapter 5, so they keep its number.
        ...(chapter >= 1 && chapter <= 98 ? { number: chapter } : {}),
      };
    }),
  };
}

// YouTube lessons: videos.csv at the top of this repository, one row per video:
// class,subject,chapter,title,url[,important,topic,topic_hi]  e.g.  10,science,1,Balancing equations,https://youtu.be/…,yes,Balancing chemical equations,रासायनिक समीकरण का संतुलन
// chapter may be empty for a video about the whole subject. The app shows them under Videos and
// as a Video button on that textbook chapter.
const videos = [];
const VIDEO_URL = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//;
const parseCsvLine = (line) => {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { cells.push(cell); cell = ''; } else cell += c;
  }
  cells.push(cell);
  return cells.map((v) => v.trim());
};
const videosFile = join(ROOT, 'videos.csv');
if (existsSync(videosFile)) {
  const lines = readFileSync(videosFile, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  // Columns by name, so optional ones can be added: important (yes = "Most important topics" in the
  // app, 2–3 per chapter from our own channel), topic and topic_hi (the topic the video explains).
  const header = parseCsvLine(lines[0] ?? '').map((h) => h.toLowerCase());
  const col = (name, fallback) => (header.includes(name) ? header.indexOf(name) : fallback);
  const at = { klass: col('class', 0), subject: col('subject', 1), chapter: col('chapter', 2), title: col('title', 3), url: col('url', 4),
    important: col('important', -1), topic: col('topic', -1), topicHi: col('topic_hi', -1) };
  lines.forEach((line, i) => {
    if (i === 0 || !line.trim()) return; // header
    const row = i + 1;
    const cells = parseCsvLine(line);
    const cell = (k) => (at[k] >= 0 ? cells[at[k]] ?? '' : '');
    const [klass, subject, chapter, title, url] = ['klass', 'subject', 'chapter', 'title', 'url'].map(cell);
    const important = /^(yes|y|1|true|important)$/i.test(cell('important'));
    const topic = cell('topic');
    const topicHi = cell('topicHi');
    const classFolder = `class-${klass}`;
    if (!SUBJECTS[classFolder]) return errors.push(`videos.csv row ${row}: class must be 6 … 12`);
    if (!SUBJECTS[classFolder][subject]) {
      return errors.push(`videos.csv row ${row}: "${subject}" is not a subject of class ${klass}. Use one of: ${Object.keys(SUBJECTS[classFolder]).join(', ')}`);
    }
    if (chapter && !/^\d{1,2}$/.test(chapter)) return errors.push(`videos.csv row ${row}: chapter must be a number or empty`);
    if (!title) return errors.push(`videos.csv row ${row}: title is empty`);
    if (!VIDEO_URL.test(url ?? '')) return errors.push(`videos.csv row ${row}: url must be a YouTube link (https://youtu.be/… or https://www.youtube.com/…)`);
    videos.push({
      gradeId: `g${klass}`,
      subjectId: `g${klass}-${subject}`,
      ...(chapter ? { chapter: Number(chapter) } : {}),
      title,
      url,
      ...(important ? { important: true } : {}),
      ...(topic ? { topic } : {}),
      ...(topicHi ? { topicHi } : {}),
    });
  });
}

// catalog/catalog.json: the NCERT catalogue the app downloads at start (chapter names, books, NCERT
// links). A broken file fails this Action (GitHub emails the owner); the app also ignores it.
const CATALOG = join(ROOT, 'catalog', 'catalog.json');
if (existsSync(CATALOG)) {
  try {
    const cat = JSON.parse(readFileSync(CATALOG, 'utf8'));
    if (!Number.isInteger(cat.version)) errors.push('catalog/catalog.json: "version" must be a whole number');
    for (const key of ['grades', 'subjects', 'books']) {
      if (!Array.isArray(cat[key]) || !cat[key].length) errors.push(`catalog/catalog.json: "${key}" is missing or empty`);
    }
    const ids = new Set();
    for (const book of cat.books ?? []) {
      if (ids.has(book.id)) errors.push(`catalog/catalog.json: book id "${book.id}" is used twice`);
      ids.add(book.id);
      if (!(cat.subjects ?? []).some((s) => s.id === book.subjectId)) errors.push(`catalog/catalog.json: book "${book.id}" has unknown subject "${book.subjectId}"`);
      for (const ch of book.chapters ?? []) {
        if (!ch.id || !ch.title || !Number.isInteger(ch.order)) errors.push(`catalog/catalog.json: a chapter of "${book.id}" needs id, title and order`);
        const url = ch.source?.url ?? '';
        if (ch.source?.type !== 'remote' || !/^https:\/\/(ncert\.nic\.in|raw\.githubusercontent\.com\/shashigitrepo\/ictbookreader-books)\//.test(url)) {
          errors.push(`catalog/catalog.json: chapter "${ch.id}" must link to ncert.nic.in or this repository (the app skips other links)`);
        }
      }
    }
  } catch (e) {
    errors.push(`catalog/catalog.json is not valid JSON: ${e.message}`);
  }
}

if (errors.length) {
  console.error(`Fix these first:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}

// State boards (boards/, used by app 114+): a broken file fails this Action (GitHub emails the owner); the app ignores it.
if (existsSync(join(ROOT, 'boards', 'boards.json'))) {
  const parse = (path) => {
    try { return JSON.parse(readFileSync(join(ROOT, path), 'utf8')); } catch (e) { errors.push(`${path}: ${e.message}`); return null; }
  };
  for (const board of parse('boards/boards.json')?.boards ?? []) {
    if (!/^[a-z][a-z0-9-]{1,30}$/.test(board.id ?? '') || !board.name) errors.push(`boards/boards.json: every board needs an id (small letters) and a name`);
    if (board.id === 'cbse') continue;
    if (!/^boards\/[a-z0-9-]+\/[a-z0-9-]+\.json$/.test(board.index ?? '')) { errors.push(`boards/boards.json: "${board.id}" needs an index like boards/${board.id}/index.json`); continue; }
    const own = parse(board.index);
    for (const [number, list] of Object.entries(own?.classes ?? {})) {
      for (const s of list) if (!s.use?.startsWith(`g${number}-`)) errors.push(`${board.index}: "${s.use}" is listed under class ${number}`);
    }
    for (const book of own?.books ?? []) for (const ch of book.chapters ?? []) {
      const url = ch.source?.url ?? '';
      const path = url.startsWith(BASE_URL) ? decodeURI(url.slice(BASE_URL.length)) : null;
      if (path ? !existsSync(join(ROOT, path)) : !/^https:\/\/(ncert\.nic\.in\/|github\.com\/shashigitrepo\/ictbookreader-books\/releases\/download\/)/.test(url)) {
        errors.push(`${board.index}: chapter "${ch.id}" links to a file that is not in this repository: ${url}`);
      }
    }
  }
}

// Solutions are listed apart from the books: app versions that do not know them ignore the list.
const solutions = books.filter((b) => b.type === 'solutions');
const index = {
  version: 1,
  grades: [...grades.values()],
  subjects: [...subjects.values()],
  books: books.filter((b) => b.type !== 'solutions'),
  solutions,
  videos,
};
writeFileSync(join(ROOT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
const count = books.reduce((n, b) => n + b.chapters.length, 0);
console.log(`index.json: ${grades.size} sections, ${subjects.size} subjects, ${books.length} books, ${count} chapters`);

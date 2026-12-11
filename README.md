# Padhaku – books

PDFs that the **Padhaku** app shows and downloads on demand. NCERT books are not stored
here: the app links to ncert.nic.in directly.

**Anything you upload here appears in the app by itself**, usually within a few minutes:
GitHub rebuilds `index.json` after every change (Actions tab → "Build index"), and the app
downloads that list each time it starts. No app update is needed.

## Folder layout

```
grade-6/ … grade-12/          one folder per class
  <subject>/                  e.g. ict
    info.json                 optional: names and exact chapter titles
    00-preface.pdf            front matter (not numbered in the app)
    01-chapter-title.pdf      chapters, numbered by their prefix
    99-answer-key.pdf         back matter (not numbered in the app)
cyber-safety/                 any other top-level folder is a card on the home screen
  info.json                   optional: {"title": "Cyber Safety", "order": 101}
  handbook/                   a group of books (shown like a subject)
    01-….pdf                  …with its chapters directly inside
    new-guide/01-….pdf        …or several books, one folder each
teacher-resources/            same rules
career-counselling/           the two handbooks of the Career Counselling screen
  after-class-10/01-handbook.pdf    "What to choose after Class 10"
  after-class-12/01-handbook.pdf    "Career options after Class 12"
```

Career Counselling has its own screen in the app, so keep these two folder names exactly.
A handbook can be one PDF (opens straight in the reader) or several chapters
(`01-….pdf`, `02-….pdf`); until a PDF is uploaded the app shows "Soon" on its card.

## NCERT Solutions, chapter notes (students) and teacher notes

```
solutions/                     everyone sees these (Home → NCERT Solutions, and the Solutions tab)
  class-10/
    science/
      01-chemical-reactions.pdf     answers to the exercises of chapter 1
      02-acids-bases-and-salts.pdf
```

NCERT Solutions follow exactly the same rules as notes below: the number is the textbook's
chapter number (the app shows a **Solutions** button on that chapter), and the subject folder is
one of the names in the table. Hindi-medium solutions: put them in a folder of their own, e.g.
`solutions/class-10/science/hindi-medium/`, with an `info.json` containing
`{ "title": "विज्ञान – NCERT समाधान", "medium": "hi" }`; the app then shows them to students who
chose Hindi.

```
notes/                         everyone sees these (Home → Chapter notes, and the Notes tab)
  class-10/
    science/
      01-chemical-reactions.pdf     01 = chapter 1 of the NCERT textbook
      01a-practice-questions.pdf    more notes for chapter 1
      02-acids-bases-and-salts.pdf
teacher-notes/                 only teachers see these (Teacher notes tab): presentations as PDF
  class-10/
    science/
      01-chemical-reactions.pdf
```

1. **The number is the textbook's chapter number.** The app shows a **Notes** button on that
   chapter. Extra files for the same chapter: `05a-…`, `05b-…`.
2. **The subject folder must be one of the names below** (exactly, lowercase). A typo stops the
   update and the **Actions** tab shows the right names.
3. **Presentations:** PowerPoint → *File → Save as → PDF*, then upload the PDF.
4. Subjects with several textbooks (e.g. English): put the notes of each book in a folder of its
   own, e.g. `notes/class-10/english/first-flight/01-a-letter-to-god.pdf`. These are listed in
   the Notes tab but not linked to chapters (the numbers would be ambiguous).

| Class folder | Subject folders |
|---|---|
| `class-6` | `english`, `hindi`, `sanskrit`, `mathematics`, `science`, `social-science`, `vocational-education`, `ict`, `arts`, `physical-education-and-well-being` |
| `class-7` | `english`, `hindi`, `sanskrit`, `mathematics`, `science`, `social-science`, `vocational-education`, `ict`, `arts`, `physical-education-and-well-being` |
| `class-8` | `english`, `hindi`, `sanskrit`, `mathematics`, `science`, `social-science`, `vocational-education`, `ict`, `arts`, `physical-education-and-well-being` |
| `class-9` | `english`, `hindi`, `sanskrit`, `mathematics`, `science`, `social-science`, `employability-skills`, `vocational-education`, `arts`, `physical-education-and-well-being`, `skill-education` |
| `class-10` | `english`, `hindi`, `sanskrit`, `mathematics`, `science`, `social-science`, `employability-skills`, `vocational-education`, `health-and-physical-education` |
| `class-11` | `english`, `hindi`, `sanskrit`, `mathematics`, `physics`, `chemistry`, `biology`, `accountancy`, `business-studies`, `economics`, `history`, `geography`, `political-science`, `psychology`, `sociology`, `employability-skills`, `vocational-education`, `biotechnology`, `computer-science`, `computers-and-communication-technology`, `creative-writing-and-translation`, `fine-art`, `graphics-design`, `health-and-physical-education`, `heritage-crafts`, `home-science`, `informatics-practices`, `knowledge-traditions-practices-of-india`, `sangeet` |
| `class-12` | `english`, `hindi`, `sanskrit`, `mathematics`, `physics`, `chemistry`, `biology`, `accountancy`, `business-studies`, `economics`, `history`, `geography`, `political-science`, `psychology`, `sociology`, `employability-skills`, `vocational-education`, `biotechnology`, `computer-science`, `creative-writing-and-translation`, `fine-art`, `heritage-crafts`, `home-science`, `informatics-practices`, `new-age-graphics-design`, `sangeet` |

## Rules

1. Folder and file names: lowercase letters, digits and hyphens only. No spaces.
2. Files start with a two-digit number that sets the order: `01-…` to `98-…` are chapters,
   `00-…` comes first and `99-…` last without a chapter number. Several front-matter files:
   `00a-…`, `00b-…`.
3. Without `info.json`, names come from the folder and file names:
   `03-word-processing.pdf` → "Word Processing". Use `info.json` for exact names.
4. Keep each PDF under 50 MB; chapters are better than whole books (less mobile data).

## info.json (all fields optional)

In a top-level section folder (not `grade-N`):

```json
{ "title": "Cyber Safety", "order": 101 }
```

In a subject or book folder:

```json
{
  "subject": "Cyber Safety",
  "title": "Cyber Safety Handbook",
  "publisher": "CBSE",
  "order": 1,
  "chapters": { "01-netizens-in-the-digital-world.pdf": "Netizens in the Digital World" }
}
```

## Adding a book from the GitHub website

1. Open the folder, e.g. `cyber-safety`, then **Add file → Upload files**.
2. To create a new folder, type its name followed by `/` in the file name box, or drag a whole
   folder from your computer onto the upload page.
3. **Commit changes**. After a minute, the **Actions** tab shows a green tick and the app shows
   the new book the next time it is opened.

## YouTube Shorts

Edit **`shorts.csv`** at the top of this repository (same way as videos.csv). The app shows them in **Shorts** (Study tab
and Home), grouped in rows by `section`; a tap plays the Short in YouTube. Keep the first line as it is:

```
class,subject,title,title_hi,url,section,section_hi,order
10,science,Boy or girl? Who decides?,लड़का या लड़की? तय कौन करता है?,https://www.youtube.com/shorts/fHAcyWLGHVI,Science in a minute,एक मिनट में विज्ञान,1
```

- **class** 6 … 12, or 0 for every class. **section** = the row title (e.g. "Trending", "Quick revision"); empty = "Shorts".
- **url**: any YouTube link to the Short. Only our own channel's Shorts (or ones we may show).
- **order**: smaller numbers come first in a row. Put a text in "double quotes" if it has a comma.
- **chapter** (optional extra column, add it to the first line): the NCERT chapter number. The Short then also appears under
  that chapter's **Video** button in the book, after the full lessons. The **Videos** screen shows a row of the class's Shorts on top.

## YouTube playlists (`playlists.csv`)

A row of playlist cards on the app's Videos screen (left–right scroll), filtered by the chosen class; a tap opens the
playlist in YouTube. One row per playlist; new rows appear without an app update.

```
class,subject,title,title_hi,url,cover,videos,order
0,science,Biology & Science Shorts | NCERT & CBSE,जीवविज्ञान और विज्ञान शॉर्ट्स | NCERT और CBSE,https://www.youtube.com/playlist?list=PLEtk1MVakAqs,https://www.youtube.com/shorts/fHAcyWLGHVI,1,1
```

- `class`: 6–12, or 0 / empty = shown for every class. `url`: the playlist link (must contain `list=`).
- `cover`: a link to one video of the playlist; its picture is the card's picture (optional).
- `videos`: how many videos it has, shown on the card (optional; update it when you add videos). `order`: smaller first.

## YouTube videos

Edit **`videos.csv`** at the top of this repository (on GitHub: open it → ✏️ Edit → Commit).
One row per video; keep the first line as it is:

```
class,subject,chapter,title,url,important,topic,topic_hi
10,science,1,How to balance any chemical equation,https://youtu.be/xxxxxxxxxxx,yes,Balancing chemical equations,रासायनिक समीकरणों का संतुलन
10,science,1,Oxidation and reduction in 10 minutes,https://youtu.be/yyyyyyyyyyy,yes,Oxidation and reduction,उपचयन और अपचयन
9,mathematics,,Number systems – full revision,https://www.youtube.com/watch?v=zzzzzzzzzzz,,,
```

- **class** 6 … 12, **subject** one of the subject folder names in the table above.
- **chapter**: the textbook chapter number; the app shows a **Video** button on that chapter.
  Leave it empty for a video about the whole subject.
- **title**: put it in "double quotes" if it contains a comma.
- **url**: a YouTube link (`https://youtu.be/…` or `https://www.youtube.com/…`).
- **important** (optional): `yes` for a **"Most important topics"** video (only our own channel's
  videos; usually 2–3 per chapter, one per important topic). These appear in a ★ strip on Home (for the
  student's class) and at the top of Videos, with an "Important" badge. Leave it empty for other videos.
- **topic**, **topic_hi** (optional): the topic the video explains, in English and Hindi. The app shows
  it in large type above the video title. A chapter with several videos asks which one to play.

The videos appear in the app under **Home → Videos** about a minute after you commit.
The channel button on that screen comes from Firebase Remote Config: add the parameter
`youtube_channel_url` (e.g. `https://www.youtube.com/@yourchannel`) and publish.

## CBSE previous year papers

`cbse-papers.json` lists CBSE's official question papers (Class X and XII, main, compartment and
second board exams) with links to **cbse.gov.in**. The app shows them under **Home → Previous Year
Papers** and downloads each paper from CBSE when a student opens it; no paper is stored here.

To add a new year: send the updated CBSE page (https://www.cbse.gov.in/cbsenew/question-paper.html)
to the developer, or add entries in the same format: `{"year":2027,"grade":10,"exam":"main",
"subject":"Science","url":"https://www.cbse.gov.in/cbsenew/question-paper/2027/X/Science.zip","size":"40 MB"}`
(`exam` is `main`, `compartment` or `second`). The app picks up changes without an update.


## Practical lists (`practicals/`)

Ready practicals for the app's Computer Lab / Practical File Maker, one file per class and subject:

```
practicals/class-12/computer-science/practicals.json       (CS 083)
practicals/class-12/informatics-practices/practicals.json  (IP 065)
practicals/<…>/img/<id>-N.png                              (charts drawn by the programs)
practicals/<…>/src/                                        (the programs themselves)
```

**Every output is real.** The JSON is made by `scripts/practicals/build.py`, which runs each program
(Python, and SQL on a real MySQL/MariaDB server) and stores what it actually printed. Never type an
output into the JSON by hand. To change a practical, edit its file in `src/` and rebuild:

```
python3 scripts/practicals/build.py practicals/class-12/computer-science
```

(Needs Python 3 with pandas 2.x, matplotlib, sqlalchemy, pymysql and mysql-connector-python, and a
local MySQL/MariaDB whose root password is `tiger`, the password shown in the programs.)

Source files (`src/`, run in name order):

- `NN-name.py`: a Python program. First lines `#: key: value`: `id`, `group`, `title`, `title_hi`,
  `syllabus: yes` (from CBSE's suggested list), `inputs` (keyboard input, separated by ` | `; shown on
  screen after the prompt, and every value must be used), `files` (sample files from `src/data/`),
  `setup` (an .sql file run first, not shown), `reset` (databases dropped first), `note`, `type`.
- `NN-name.sql`: an SQL set. First lines `--: key: value` as above; a `-- text` line before a statement
  is that query's question. The output is the mysql client's own.
- `meta.json`: subject, session, CBSE's report-file rule and practical marks, groups.

In `practicals.json` each practical has `id`, `group`, `type` (python, sql, python-sql), `title`,
`title_hi`, `syllabus`, `code`, `output`; Python ones also `inputs`, `inputFiles`, `outputFiles`,
`images`; SQL ones `steps` (question, sql, result).

### Practical exam pattern (`exam.json`)

Next to each `practicals.json` an `exam.json` feeds the teacher's **Teach → Practical Exam Paper** (sets A, B, C…
with marking scheme and viva). Edit it by hand (it has no outputs):

- `duration` / `duration_hi`, `maxMarks`, `instructions` / `instructions_hi` (General Instructions).
- `parts` in paper order, each with `id`, `kind`, `title`/`title_hi`, `marks`, optional `rubric`/`rubric_hi`
  (marking scheme line) and `note`/`note_hi`:
  - `program`: one ready practical from `groups` (practical group ids) per set; the scheme shows its real code and output.
  - `sql`: one SQL set per set; the paper shows its CREATE TABLE / INSERT statements and `queries` of its questions.
    Only SQL sets with at least `queries` real queries are offered.
  - `record` (report file, project): marks and the note only. `viva`: `questions` viva questions per set.
- `viva`: the viva bank, `{group, q, a, q_hi, a_hi}`; questions come from the groups the teacher ticks (and SQL).

## Solutions of CBSE papers (`solutions/papers/`)

Our own step-by-step solutions of Previous Year Papers and Sample Papers. The app shows a green **Solution** button
next to the paper (Previous Year Papers and Sample Papers screens) and opens the PDF in its reader. They are protected
like all solutions (read only inside the app); **Share** sends a link `https://gbsssictbookreader.web.app/s/<id>` that
opens the solution in the app. Nothing appears in the NCERT Solutions lists.

```
solutions/papers/class-10/pyq-2025-main-science/info.json
solutions/papers/class-10/pyq-2025-main-science/01-set-1.pdf      ← one PDF per set (or just 01-solution.pdf)
solutions/papers/class-10/pyq-2025-main-science-hindi-medium/…    ← Hindi medium in its own folder (medium "hi")
solutions/papers/class-12/sqp-2026-27-physics/01-sample-paper.pdf
```

`info.json` names the paper (required):

| Field | Previous Year Paper | Sample Paper |
|---|---|---|
| `kind` | `"pyq"` | `"sqp"` |
| `year` | e.g. `2025` (required) | – |
| `exam` | `"main"` (default), `"second"` or `"compartment"` | – |
| `session` | – | e.g. `"2026-27"` (optional; empty = any session) |
| `subject` | exactly as `cbse-papers.json` writes it, e.g. `"Science"` | exactly as `cbse-sample-papers.json` writes it |
| `medium` | `"en"` (default) or `"hi"` | same |
| `title`, `chapters` | optional: book title and a name per file, e.g. `{"01-set-1.pdf": "Set 1 (31/1/1)"}` | same |

Only class-10 and class-12 folders are allowed. The Action stops with a clear message if a field is missing.

## CBSE sample papers (`cbse-sample-papers.json`)

The list behind the app's **Practice → Sample Papers**: CBSE's Sample Question Papers and Marking Schemes
of the newest session (Classes 10 and 12, and skill subjects of Classes 9–12), with links to
cbseacademic.nic.in and the name of our copy in the Release `cbse-sqp-<session>`.

- Made by `scripts/cbse-sqp/build.py` (finds the newest session itself; papers whose file CBSE no longer
  serves are left out). Don't edit the JSON by hand.
- The workflow **CBSE sample papers** runs on the 2nd of every month: rebuilds the list and copies every
  PDF into the Release (`scripts/cbse-sqp/mirror.sh`). To refresh at once (e.g. the day CBSE publishes the new
  session): GitHub → this repository → Actions → CBSE sample papers → **Run workflow**.

## NCERT catalogue (`catalog/catalog.json`)

The app's list of NCERT classes, subjects, books, chapter names and links (app version 21.9 and later
download it at start). Fix a chapter name or add a book here, then push: no app update needed.
Every chapter link must start with `https://ncert.nic.in/` or this repository's raw address. The
"Build index" Action checks the file; if it reports an error, phones keep using their last good copy.
Never lower `"version"`.

## listen/

Ready-made, checked text of Hindi-medium chapters for the app's Listen (read aloud) mode: `listen/<chapter id>.txt`,
pages separated by a form feed. Made with poppler (Unicode books) and a Chanakya/Kruti Dev to Unicode converter
(old-font books), then cleaned (running headers, split words, misplaced vowel signs). The app downloads a chapter's
file when Listen is started and falls back to reading the PDF when there is none (`listen_text_url` in Remote Config).

English-subject books (Poorvi 6-8, Kaveri 9, First Flight, Footprints, Woven Words, Hornbill, Snapshots, Kaleidoscope, Flamingo,
Vistas) also have files here: only the story, play or poem itself (a title line before each further text in a chapter) — the
before-you-read activities, margin word meanings, questions and exercises are left out. The app speaks the chapter name first.

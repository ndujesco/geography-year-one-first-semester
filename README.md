# geography-year-one-first-semester

A study site for UNILAG Geography, 100 level, first semester. It covers 10 courses and 90 topics. GRY 122 is built from this semester's lecture slides. Each topic has notes, a quiz that explains every answer, and theory questions with model answers. The site also includes every past paper found in the NAGS drive.

| Course | Topics |
|---|---|
| GRY 111 Introduction to Physical Geography | 12 |
| GRY 114 Introductory Mathematics for Geographers | 10 |
| GRY 116 Introduction to Human Geography | 12 |
| GRY 122 Introduction to Environmental Science | 7 |
| GRY 139 Geography of Lagos State | 8 |
| Maps, Graphs & Map Interpretation | 5 |
| GST Use of English | 10 |
| GST Philosophy & Logic | 9 |
| SOC 112 Introduction to Anthropology (elective) | 9 |
| MAS 111 Introduction to Mass Communication (elective) | 8 |

## How it is built

It is a static site with no framework and no runtime dependencies.

- `content/<course>/*.md` holds the notes and quizzes, in the format described below.
- `src/` holds the page shell (`page.html`) and the app scripts.
- `./build.sh` compiles `content/` into `data/<course>.js` and assembles `index.html`.

```sh
./build.sh                      # needs python3
python3 -m http.server 8765     # then open http://localhost:8765
```

## Content format

````
intro: one paragraph shown on the course page (first file only)

# 3. Topic title
brief: one-sentence summary
source: where the notes come from
outcomes:
- one learning outcome per line

## Section title
Paragraphs, **bold**, *italic*, $inline TeX$ and [links](#/s/GRY111/2).
- bullet lists and 1. numbered lists (flat only; no indented sub-items)
def: Term :: definition
key: / note[Label]: / warn[Label]: callouts
table: Caption, then | pipe | rows |
eg: Worked example title / q: … / a: … / end
steps: followed by a list

## @quiz
Q: question text
- wrong option
+ right option (exactly one)
why: explanation (required)
src: Past exam · COURSE, 2016/17, Q2   (a "Past exam" source marks it as a past question)
flag: note about an error in the source (optional)

T: theory question
marks: 10
src: where it comes from
A: model answer (paragraphs and lists)
````

Check for indented list lines before building: `grep -n "^  \+[-0-9]" content/*/*.md` should print nothing.

## Deploying

The repo root is the site: `index.html` plus `data/`. On Vercel, use the "Other" framework preset with no build command and the root as the output directory. The committed `index.html` and `data/` are already built.

Progress is stored in each visitor's browser (`localStorage`); there is no backend.

## This semester's materials

Give a topic a `semester:` line under its title in `content/`, for example `semester: Lecture 2 slides`. It then appears in the "This semester" section on the home page and at `#/semester`, and gets a "This semester" label. Topics without the line count as earlier drive material.

## Uploads

The home page links to an Upload page (`#/upload`). There, Kene and classmates send new materials: pptx, PDF, Word, photos, or pasted text and links. The page also lists everything uploaded so far.

- Files open on the page itself (`src/viewer.js`): PDFs, photos, recordings and text in the browser, and pptx/Word/Excel in Microsoft's online viewer (up to 10 MB, Excel 5 MB). Opening uses a signed link that lasts two hours (`/link` and `/open` in the Worker, secret `LINK_SECRET`).
- Each upload shows "Not on the site yet" until it is listed in `content/uploads.json`. After that it shows "On the site" with its topics, and those topics get a button that opens the original file.
- Uploads go to a small Cloudflare Worker in `upload-worker/`. It stores them in a private R2 bucket, `gry100-uploads`; nothing is ever public.
- Every request needs the upload code. It is a Worker secret (`UPLOAD_CODE`), and a local copy sits in `upload-worker/.upload-code`, which is gitignored.
- Each upload sends the site owner an email through Gmail (`src/mail.js`). It needs two Worker secrets, `MAIL_USER` (the Gmail address) and `MAIL_PASS` (a Gmail app password); `MAIL_TO` is optional. If the email fails, the upload is still saved.
- The site only knows the Worker's address (`UPLOAD_API` in `src/subjects.js`). There are no keys in the site and no Vercel environment variables.

```sh
cd upload-worker
npx wrangler r2 bucket create gry100-uploads   # once
npx wrangler deploy
npx wrangler secret put UPLOAD_CODE            # paste the code
openssl rand -hex 32 | npx wrangler secret put LINK_SECRET
npx wrangler r2 object get gry100-uploads/<key> --remote --file <out>   # fetch a file
```

Updating the notes from uploads:

```sh
python3 tools/uploads.py                  # what is waiting
python3 tools/uploads.py pull             # download it to ../materials/uploads/<date>/
# ...write it into content/, with a `semester:` line on each topic...
python3 tools/uploads.py added <batch id> GRY122/1 GRY122/2
./build.sh                                # then commit and push
```

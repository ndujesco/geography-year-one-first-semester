#!/bin/sh
# Compiles content/*/ into data/*.js, then assembles src/* into index.html.
# Course content stays in data/ and is fetched on demand, so deploy the
# whole folder (index.html + data/).
set -e
cd "$(dirname "$0")"
SITE_URL="${SITE_URL:-https://geography-year-one-first-semester.vercel.app}"

python3 tools/build_content.py

{
  cat <<'HEAD'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>UNILAG 100L Geography, First Semester: Notes, Quizzes &amp; Past Questions</title>
<meta name="description" content="UNILAG 100L Geography, first semester: notes for GRY 111, 114, 116, 122, 139, map work, GST, SOC 112 and MAS 111, with @MCQ@ explained quiz questions and past exam questions.">
<link rel="canonical" href="@URL@/">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GRY 100L · First semester">
<meta property="og:locale" content="en_GB">
<meta property="og:url" content="@URL@/">
<meta property="og:title" content="UNILAG 100L Geography · First Semester">
<meta property="og:description" content="@TOPICS@ topics across all @COURSES@ first-semester courses, each ending in a quiz that explains every answer, plus past exam questions with model answers. Free, and it works on your phone.">
<meta property="og:image" content="@URL@/og.png">
<meta property="og:image:secure_url" content="@URL@/og.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="GRY 100L, first semester: every course, topic by topic. @COURSES@ courses, @TOPICS@ topics, @MCQ@ quiz questions.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="UNILAG 100L Geography · First Semester">
<meta name="twitter:description" content="@TOPICS@ topics across all @COURSES@ first-semester courses, each ending in a quiz that explains every answer, plus past exam questions.">
<meta name="twitter:image" content="@URL@/og.png">
<meta name="twitter:image:alt" content="GRY 100L, first semester: every course, topic by topic.">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F2F1EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110F" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"UNILAG 100L Geography · First Semester","url":"@URL@/","inLanguage":"en","description":"Notes, quizzes with explained answers and past exam questions for the first-semester 100 Level Geography courses at the University of Lagos."}</script>
</head>
<body>
HEAD
  grep -v '^<title>GRY 100L Study</title>$' src/page.html
  echo '<script>'
  [ -f data/stats.js ] && cat data/stats.js
  cat src/subjects.js src/papers.js src/math.js src/render.js src/app.js src/quiz.js src/viewer.js src/shell.js
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > index.html

# Fill the counts and site URL into the head tags, then write robots/sitemap.
eval "$(python3 -c 'import json,re;d=json.loads(re.search(r"\{.*\}",open("data/stats.js").read()).group());print("TOPICS=%d MCQ=%d"%(d["topics"],d["mcq"]))')"
COURSES=$(grep -c "^  { code: '" src/subjects.js)
sed -e "s#@URL@#$SITE_URL#g" -e "s/@TOPICS@/$TOPICS/g" -e "s/@MCQ@/$MCQ/g" -e "s/@COURSES@/$COURSES/g" index.html > index.tmp && mv index.tmp index.html
printf 'User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' "$SITE_URL" > robots.txt
printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>%s/</loc><lastmod>%s</lastmod></url>\n</urlset>\n' "$SITE_URL" "$(date +%Y-%m-%d)" > sitemap.xml

echo "built index.html  $(wc -c < index.html | tr -d ' ') bytes"

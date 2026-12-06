#!/bin/sh
# Compiles content/*/ into data/*.js, then assembles src/* into index.html.
# Course content stays in data/ and is fetched on demand, so deploy the
# whole folder (index.html + data/).
set -e
cd "$(dirname "$0")"

python3 tools/build_content.py

{
  cat <<'HEAD'
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GRY 100L Study</title>
<meta name="description" content="First-semester 100 Level Geography (UNILAG) courses as topic-by-topic notes, each topic ending in a quiz with explained answers, plus transcribed past exam questions.">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F2F1EC" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110F" media="(prefers-color-scheme: dark)">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='4' fill='%232F6B3A'/%3E%3Ccircle cx='16' cy='16' r='9' fill='none' stroke='%23FCFBF7' stroke-width='2.4'/%3E%3Cpath d='M7 16h18M16 7c-4 5-4 13 0 18M16 7c4 5 4 13 0 18' fill='none' stroke='%23FCFBF7' stroke-width='1.6'/%3E%3C/svg%3E">
</head>
<body>
HEAD
  grep -v '^<title>GRY 100L Study</title>$' src/page.html
  echo '<script>'
  [ -f data/stats.js ] && cat data/stats.js
  cat src/subjects.js src/papers.js src/math.js src/render.js src/app.js src/quiz.js src/shell.js
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > index.html

echo "built index.html  $(wc -c < index.html | tr -d ' ') bytes"

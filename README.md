# mkmath.co.uk

Plain HTML, CSS and JavaScript. No build step.

## Change sessions, prices or sign-ups

Edit `assets/js/config.js`. It's the only file you need.

- **Sessions:** empty for now, so the site says "Join the first session". Add one and it switches to a live list of dates.
- **Prices:** blank means hidden.
- **Sign-ups:** they arrive by email, at the same address as MK Chess. Add a form service address to receive them directly.

## Your paper

`paper/` writes each student their own GCSE paper, has them mark it line by line, and writes the next one from the marks they dropped.

- `assets/js/bank.js`: the questions, all our own, each made fresh from a seed. Every line of a mark scheme is one mark. Add new questions at the end of the file only, because a student's link stores each question by its place in the list.
- `assets/js/tutor.js`: works out a level for each topic from the marks, and chooses the next paper.
- `assets/js/paper.js` and `assets/css/paper.css`: the screens, and the printed paper.
- `tests/`: run these before every push. They need Node, Python with sympy, and Chrome with Playwright; `tests/README.md` says how.

Never add a question from a real past paper: they belong to the exam boards.

## Each year

Update the exam dates in `assets/js/data.js`. Dates that have passed hide themselves.

## Go live

1. Settings > Pages > Deploy from a branch > `main` > Save. The site appears at 2413003.github.io/mkmath-site.
2. Point mkmath.co.uk at GitHub Pages, then enter it under Custom domain on the same page.

## Where scores are kept

On the student's own device. Nothing is sent to a server.

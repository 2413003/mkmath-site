# mkmath.co.uk

Plain HTML, CSS and JavaScript. No build step.

## Change sessions, prices or sign-ups

Edit `assets/js/config.js`. It's the only file you need.

- **Sessions:** empty for now, so the site says "Join the first session". Add one and it switches to a live list of dates.
- **Prices:** blank means hidden.
- **Sign-ups:** they arrive by email, at the same address as MK Chess. Add a form service address to receive them directly.

## Each year

Update the exam dates in `assets/js/data.js`. Dates that have passed hide themselves.

## Go live

1. Settings > Pages > Deploy from a branch > `main` > Save. The site appears at 2413003.github.io/mkmath-site.
2. Point mkmath.co.uk at GitHub Pages, then enter it under Custom domain on the same page.

## Where scores are kept

On the student's own device. Nothing is sent to a server.

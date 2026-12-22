# mkmath.co.uk

Plain HTML, CSS and JavaScript. No build step.

MK Math is an in-person service. Students sit a GCSE paper written for them at one of MK Chess's hosted evenings, mark it, fix
what they dropped and go home. Their next paper is written from those marks. Being in the room is what no online competitor can
offer, so the site's job is to fill the room, and nothing on it should replace coming (Galen, 22 Dec 2026).

## How an evening works

1. Someone books on the home page. The booking is emailed to the host, with a link in it.
2. The host opens that link on one device. The student is on the list in `room/`.
3. On the day, the host taps "Print the evening": a host sheet with what to do minute by minute, each student's own paper, three
   spares for people who just turn up, and the mark schemes.
4. 6:05 to 7:00 is the paper, so the host is free to run the chess. Then students swap papers and mark.
5. Each student scans the code on their cover, taps in their marks and shows the host the code they get. The host scans it.
   Without a phone, the host enters the marks.
6. Their next paper is written from everything they have done so far.

## Change sessions, prices or bookings

Edit `assets/js/config.js`. It's the only file you need.

- **Sessions** follow MK Chess's own calendar and each venue's rule for under 16s. If MK Chess cancels one, add it to `cancelled`.
- **Prices:** sessions up to `freeTo` are free. People can book up to `bookTo`; later dates show as "Opens soon". Move `bookTo` on
  when there is a way to pay: put a payment link in that session's `book`, or keep them free by moving `freeTo`.
- **Bookings** go to the contact address through FormSubmit. The first one makes FormSubmit send that address an "Activate Form"
  link, and bookings are held until it is clicked.

## The papers

- `assets/js/bank.js`: the questions, all our own, each made fresh from a seed. Every line of a mark scheme is one mark. Add new
  questions at the end of the file only, because printed codes and links store each question by its place in the list.
- `assets/js/tutor.js`: works out a level for each topic from the marks, and chooses the next paper.
- `assets/js/sheet.js`: what the student's and host's pages share: how a question looks, the marks grid, and the codes.
- `assets/js/paper.js`: `paper/`. Anyone can sit one paper at home to find their level, and it books them in for the next. After a
  session it takes the marks from a printed paper and helps fix two questions.
- `assets/js/room.js`: `room/`, the host's page. Not linked from the site, and hidden from search.
- `assets/js/qr.js`: QR codes, by Kazuhiko Arase, MIT licence. Unchanged.
- `tests/`: run these before every push; `tests/README.md` says how.

Never add a question from a real past paper: they belong to the exam boards.

## Each year

Update the exam dates in `assets/js/data.js`. Dates that have passed hide themselves.

## Go live

1. Settings > Pages > Deploy from a branch > `main` > Save. The site appears at 2413003.github.io/mkmath-site.
2. Point mkmath.co.uk at GitHub Pages, then enter it under Custom domain on the same page.

## Where things are kept

- A student's record is on their own phone, and in a link if they choose to send it. It has no name in it.
- The host's list, with first names and marks, is on the host's device only. Use one device and tap "Back up" after each evening.
  If the site moves to mkmath.co.uk, back up first and restore there: a browser keeps each address's data apart.
- Bookings are in the host's email.

# Tests

    node tests/bank.js                                  # 1,500 versions of every question: marks add up, nothing broken
    node tests/dump.js && python3 tests/answers.py      # recomputes the answers a second way, in Python (needs sympy)
    node tests/students.js                              # invented students sit personal papers and ordinary ones
    python3 -I -m http.server 8766 --directory . &
    export NO_PROXY=127.0.0.1,localhost NODE_PATH=/opt/npm-tools/node_modules
    node tests/sit.js                                   # the level check at home, both tiers
    node tests/evening.js                               # book, print, scan, mark, next paper: two whole evenings
                                                        # (needs pdftoppm, and: pip install zxing-cpp opencv-python-headless)

`sit.js` and `evening.js` end with "clean" when nothing is wrong, and leave pictures and the printed evenings in /tmp/mkmath-shots.
Look at them. `evening.js` answers FormSubmit itself, so nothing is ever really sent.

# Tests

    node tests/bank.js                                  # 1,500 versions of every question: marks add up, nothing broken
    node tests/dump.js && python3 tests/answers.py      # recomputes the answers a second way, in Python
    node tests/students.js                              # invented students sit personal papers and ordinary ones
    python3 -I -m http.server 8766 --directory . &
    NO_PROXY=127.0.0.1,localhost NODE_PATH=/opt/npm-tools/node_modules node tests/sit.js     # sits and marks eight papers in Chrome

`sit.js` prints "clean" when nothing is wrong and leaves pictures in /tmp/mkmath-shots. Look at them.

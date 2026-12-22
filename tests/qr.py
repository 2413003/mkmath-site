# Reads the code in a picture, or every code in a PDF (one line a page), the way a phone would. Needs: pip install zxing-cpp opencv-python-headless
import sys, cv2, subprocess, tempfile, glob, zxingcpp
f = sys.argv[1]; files = [f]
if f.endswith('.pdf'):
    d = tempfile.mkdtemp(); subprocess.run(['pdftoppm', '-r', '150', '-gray', '-png', f, d + '/p'], check=True); files = sorted(glob.glob(d + '/p*.png'))
for i, x in enumerate(files):
    for r in zxingcpp.read_barcodes(cv2.imread(x)): print(i + 1, r.text)
print('pages', len(files))

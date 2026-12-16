CodeMirror 5.65.21, copied unchanged from the npm package codemirror@5.65.21
(integrity sha512-6teYk0bA0nR3QP0ihGMoxuKzpl5W80FpnHpBJpgy66NK3cZv5b/d/HY8PnRvfSsCG1MTfr92u2WUl+wT0E40mQ==).
MIT licence: see LICENSE.txt (the package's LICENSE).

  codemirror.js   lib/codemirror.js
  codemirror.css  lib/codemirror.css
  javascript.js   mode/javascript/javascript.js

The lesson pages load these from the site itself (ADR 0026). tests/vendor.test.mjs checks they
are unchanged; to move to another version, copy the new files and update the checksums there.

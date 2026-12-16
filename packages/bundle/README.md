# @office-format-facts/bundle

Consumer package for the office-format-facts JSON bundle. `prepack` copies
`dist/office-format-facts.bundle.json` into `bundle.json` (gitignored — not committed).

```js
import {
  loadBundle,
  findFactById,
  searchFacts,
  listConformanceSuites,
  verifyBundleSha256,
} from "@office-format-facts/bundle";

const bundle = loadBundle(); // packaged ./bundle.json, or ../../dist/ in-repo
const fact = findFactById(bundle, "opc.container");
const hits = searchFacts(bundle, "ByteRange");
const suites = listConformanceSuites(bundle); // 58 suites
verifyBundleSha256(bundle); // recomputes sources_sha256 from facts/mappings/conformance
```

On-demand JSONL (no duplicate blob in git):

```bash
npx office-format-facts-query --tag /ByteRange --count
npx office-format-facts-query --spec MS-CFB --limit 2 --jsonl
```

# Python Reference Conformance Harness

Zero-dependency Python 3 reference evaluator (standard library only) covering all 57 suites (668 vectors) in `conformance/` and bundle SHA-256 integrity.

```bash
python3 harness/python/run.py
python3 -m unittest discover -s harness/python
```

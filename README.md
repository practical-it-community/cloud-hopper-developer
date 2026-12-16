# Cloud Hopper — developer prototype
Internal working candidate, not a published release. Original browser game; no external art assets. Requires Node 22+ for logic tests and Python 3 for local preview.

```sh
node --test tests/engine.test.mjs
python -m http.server 8081 --bind 127.0.0.1 --directory public
```
Open http://127.0.0.1:8081. Click/tap or Space to hop; Enter resets. High score is local to the browser. The Dockerfile is a candidate only: container build and runtime have not been verified. No cloud resources are provisioned by these files. License decision pending; do not publish as open source yet.

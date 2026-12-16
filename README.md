# Cloud Hopper developer lab

Cloud Hopper is an original browser game for learning how to take a static site from local development to a container and Azure Container Apps. Click, tap, or press Space to hop. Press Enter to reset. The browser stores the high score locally.

## Run locally

```sh
node --test tests/engine.test.mjs
python -m http.server 8081 --bind 127.0.0.1 --directory public
```

Use Node.js 22 or newer for the tests and Python 3 for the preview. Open http://127.0.0.1:8081.

## Deploy and validate

Follow the [developer lab](labs/01-local-to-aca.md) to build the image and deploy it to Azure Container Apps. The v0.1.1 image was built in Azure Container Registry and validated on Container Apps over HTTPS. Keyboard and pointer controls passed in Edge, and the layout fit a 390 px emulated viewport.

The [verification workflow](.github/workflows/verify.yml) runs the engine tests, builds the container, and checks its HTTP routes. This repository is private pending a release and licensing decision.

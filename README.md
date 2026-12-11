# Happy Spins — a gentle fruit machine PWA

A simple, non-commercial three-picture-reel game designed with calm colours, large touch targets, short instructions and no time limit.

## Features
- Press **SPIN**, then touch each of the three reels to stop it independently.
- Every round awards stars: 10 for three matching pictures, 5 for a pair, and 1 for taking part.
- Change the picture collection in **Settings**. Select from the built-in pictures or add images from the device.
- Custom pictures and the score are saved in the browser on that device.
- PWA support: can be installed on a compatible device and cached for offline use after the first visit.
- Node.js serves the static application. No database or external services are required.

## Run locally
Requires Node.js 18 or later.

```bash
npm start
```

Open http://localhost:8080

## Run with Docker or Podman

```bash
docker build -t happy-spins .
docker run --rm -p 8080:8080 happy-spins
```

Podman can be used with the same commands by replacing `docker` with `podman`.

## Deploy to Google Cloud Run

Build and push to Artifact Registry, then deploy the image. For example:

```bash
gcloud builds submit --tag REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/happy-spins:1.0.0
gcloud run deploy happy-spins \
  --image REGION-docker.pkg.dev/PROJECT_ID/REPOSITORY/happy-spins:1.0.0 \
  --region REGION \
  --platform managed \
  --allow-unauthenticated
```

Choose authentication appropriate to your environment; `--allow-unauthenticated` is shown only for a publicly accessible demonstration. For private or care settings, use Cloud Run authentication and your organisation's access controls.

## Notes for use in care settings
This is a light-hearted activity, not a gambling product. It has no money, bets, losing state, countdown or flashing effects. Every completed round earns stars. Consider choosing familiar, meaningful photographs and testing the game with the intended player. Keep sessions short and offer help without pressure.

Uploaded images remain in the browser's local storage on the device and are not uploaded to the Node server. Clearing site data or using another browser/device may remove or hide them. Large uploads can exceed browser storage limits.

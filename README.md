# Yesterday, for Nikita

A one-page surprise from the 6 December date. Plain HTML, CSS, and JS. No build step.

**Live site:** https://akshat8171.github.io/ui-interaction-demo/

## What she does

1. Reads a note from Akshat.
2. Answers “would you like to date me?” The no button runs. Yes stays. After 7 dodges, no gives up.
3. Taps the six photos while they skate, and keeps each one.
4. Answers whether she had fun, what she thought of the orchids, and if she wants another evening. Then she marks how true a few feelings were, and writes him something.
5. Sends. Orchid petals fall if the send lands.

## Where the answers go

They POST to a phone notification topic:

https://ntfy.sh/akshat-nikita-7dec-q4n8v2m6k3

Open that link, or subscribe in the [ntfy app](https://ntfy.sh), before sending her the site. The topic name is in `app.js`, and this repo is public, so anyone who reads the source can open the same link.

To also email a personal inbox, set `CONFIG.submitEmail` in `app.js` to an address that is not work mail. FormSubmit will ask that inbox to confirm the first time.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

Photos live in `assets/images/date/`.

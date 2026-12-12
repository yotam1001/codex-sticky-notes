# Codex Sticky Notes

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/yotam1001)

Codex Sticky Notes is a local overlay prototype for annotating Codex responses.
Select text, add short notes, and have those notes appended to your next prompt
as a separate numbered section.

This is an unofficial experiment. It is not affiliated with or supported by
OpenAI.

## What It Does

- Shows an `Add note` button near selected response text.
- Saves notes in the current renderer's `localStorage`.
- Displays numbered note badges next to annotated excerpts.
- Keeps badges aligned with nested scroll containers.
- Appends sticky-note questions to normal prompts automatically.
- Instructs the model to answer sticky-note questions in a separate
  `Sticky note answers` section.

## Try The Demo

Open `demo.html` in a browser, select text in the sample response, click
`Add note`, save a note, type a follow-up in the composer, then press `Send`.

## Files

- `codex-sticky-notes.js` is the self-contained overlay script.
- `demo.html` is a static Codex-like page for testing the interaction.
- `Start-Codex-Sticky.cmd` and `Start-Codex-Sticky.vbs` are optional Windows
  launcher templates.
- `scripts/verify.mjs` runs syntax and privacy-pattern checks.

## Windows Launcher Templates

The launchers do not include machine-specific paths. Set these environment
variables before using them:

- `CODEX_STICKY_APP`: path to the patched `Codex.exe`.
- `CODEX_STICKY_USER_DATA`: optional user-data directory for the patched app.
- `CODEX_STICKY_PROFILE`: optional Chromium profile directory for the patched
  app.

If the optional directories are not set, the launchers use directories under the
current user's local application-data folder.

## Validation

```sh
npm ci
npm test
```

The test command checks JavaScript syntax and scans committed project files for
common private-path and secret patterns.

## Privacy

Notes are stored locally in browser storage for the page where the overlay runs.
The overlay does not call external APIs. When you send a prompt, the sticky-note
text is inserted into the visible composer so you can review it before or during
submission.

Do not publish app packages, extracted application bundles, generated profiles,
private transcripts, logs, or local user-data directories.

## Limitations

This project is a prototype overlay. Packaged desktop apps can change their DOM,
CSP, bundle layout, and storage behavior at any time. Store-managed apps can also
replace local package internals during updates. Treat any app patching as
local-only, reversible, and unsupported.

## License

MIT

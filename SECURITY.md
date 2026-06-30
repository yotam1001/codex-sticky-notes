# Security Policy

## Supported Versions

This project is a prototype. Security fixes apply to the latest commit on the
default branch.

## Reporting A Vulnerability

Please open a GitHub issue with a minimal reproduction. Do not include secrets,
private prompts, local profile data, logs containing tokens, or extracted app
bundles in public reports.

## Privacy Boundary

The overlay stores notes in local browser storage and does not make network
requests. If you use it inside another application, that application may still
send whatever text is present in its composer when you submit a prompt.

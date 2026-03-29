# superbeads

Thin compatibility layer for running Superpowers skills with Beads execution semantics in OpenCode.

## Why this exists

Superpowers provides strong process skills but assumes markdown-centered planning artifacts.
Beads workflows require explicit state and dependency tracking.
This repo bridges both by enforcing beads routing and allowing superpowers skills as execution behaviors.

## What this package provides

- OpenCode plugin (`src/plugin.js`) that auto-loads a compatibility bootstrap.
- A minimal compatibility skill that enforces Beads-as-source-of-truth semantics.
- Routing and tool-mapping guidance so Superpowers behavior runs on top of native `bd` commands.

## Install (global OpenCode config)

Add this plugin and superpowers together:

```json
{
  "plugin": [
    "superpowers@git+https://github.com/obra/superpowers.git",
    "superbeads@git+https://github.com/YOUR_ORG/superbeads.git"
  ]
}
```

Optional: set `SUPERPOWERS_SKILLS_PATH` if you want this plugin to add superpowers skills path directly.

## Repo structure

```
src/      OpenCode plugin bootstrap
skills/   Thin compatibility skill
```

## Operating model

- Beads owns workflow state (`bd ready`, `bd update --claim`, `bd dep add`, `bd close`).
- Superpowers skills provide process discipline (planning/debugging/verification).
- This repo stays intentionally thin and avoids replacing Beads primitives.
- If project `AGENTS.md` includes Beads integration rules, those rules are treated as highest precedence.

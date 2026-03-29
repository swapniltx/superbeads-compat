---
name: using-superbeads
description: Use when running OpenCode with superpowers and you need beads-enforced execution semantics for all projects.
---

# Using Beads + Superpowers

## Non-negotiable rule

Beads is the source of truth for execution state.
Markdown docs are allowed as generated artifacts, but they do not drive task state.

If project `AGENTS.md` includes Beads integration rules, those rules take precedence over generic superpowers defaults.

## Routing policy

1. Classify each user request into one of: discovery, design, implementation, verification, integration.
2. Route work to skills and agents, but always attach a beads task identity first.
3. If a skill asks for markdown plans, mirror the plan as beads tasks and dependencies.
4. Never mark work complete unless beads status is complete and verification evidence exists.

## Compatibility policy

- Superpowers process skills still apply (`brainstorming`, `systematic-debugging`, `verification-before-completion`).
- Replace markdown-only workflow assumptions with beads graph operations.
- Keep markdown files as read-only snapshots for humans.
- Never treat `todowrite` output as canonical state in Beads-managed projects.

## Execution contract

- One active bead in progress unless explicit parallelization is requested.
- Parallel work requires independent beads and explicit merge checkpoints.
- Every major action must map to a bead transition: ready -> in_progress -> completed/blocked.

## Beads command policy

Use native `bd` commands directly. Do not introduce wrapper commands that duplicate core Beads behavior.

- Pull ready work with `bd ready`.
- Update lifecycle with `bd update --claim` and `bd close`.
- Manage dependencies with `bd dep add`.

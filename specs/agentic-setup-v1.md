# Spec: Add PAIC agentic structure + first workflow (v1)

## Objective

Introduce a lightweight, IndyDevDan-style agentic workflow structure in this repo so future work is faster, more reliable, and more repeatable.

## Constraints / non-goals

- Keep changes minimal (docs + structure only for v1).
- No large refactors.
- No behavior changes unless explicitly required.

## Acceptance criteria

- Repo contains three new folders at root:
  - `ai-docs/`
  - `specs/`
  - `.claude/`
- `ai-docs/PROJECT_OVERVIEW.md` exists and gives a high-signal repo map + key config notes.
- `specs/agentic-setup-v1.md` (this file) exists and describes the workflow.
- `.claude/` contains at least one reusable prompt template (Plan-with-Team).
- README updated with a short section: “Agentic workflow (PAIC)”, explaining where to put specs and how we run Builder/Validator.

## Validation steps

- `git status` shows only the intended added/modified files.
- `npm test` (or project-specific tests) run successfully OR we document why they can’t.

## Implementation plan (task list)

- A1 (Reduce): Scan repo docs for how to run tests/lint/dev
- B1 (Build): Add folders + docs + prompt template
- B2 (Validate): Ensure acceptance criteria met; run basic commands; check README section is clear

## Deliverables

- `ai-docs/PROJECT_OVERVIEW.md`
- `specs/agentic-setup-v1.md`
- `.claude/plan-with-team.md`
- README update

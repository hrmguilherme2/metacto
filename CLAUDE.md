# Project context

This is a dbt project organized using medallion architecture:
- bronze = raw/source-aligned models
- silver = cleaned, conformed, integrated models
- gold = business-facing marts and metrics

## Core conventions

- Never mix layers in the same folder or model.
- Never build gold models directly from sources.
- Bronze models should be thin and source-aligned.
- Silver models should transform, standardize, deduplicate, and conform entities.
- Gold models should be business-friendly and consume only silver models.
- Use one model per entity or grain unless a clear exception is documented.

## Naming

- Use `base__` for raw/base models if present.
- Use `stg__` only for source-staging models, if that pattern exists in the repo.
- Use `int__` for intermediate reusable logic.
- Use `mrt__` or `fct__` for marts/facts, according to the existing repo convention.
- Keep names singular where possible.
- Preserve existing naming conventions already present in the repo.

## Folder structure

- Place models by layer, then by subject area.
- Do not create new folders without matching the project’s existing structure.
- Keep staging, intermediate, and marts separated.
- If the repo already has a medallion variant, follow it exactly.

## Model design

- Prefer simple, readable SQL with explicit CTE names.
- Avoid `SELECT *` in production models.
- Add only the columns needed for the layer’s purpose.
- Keep logic deterministic and reviewable.
- Push heavy business logic into reusable intermediate models or macros only when it reduces duplication.

## Tests and quality

- Every model must have a purpose documented in YAML.
- Primary keys should be tested with `unique` and `not_null`.
- Add `relationships` tests on important foreign keys.
- Add `accepted_values` tests where business rules are finite.
- Every new model needs at least one relevant test.
- Update docs and exposures when model semantics change.

## Workflow

- Before creating a model, check downstream impact with `dbt ls`.
- After changes, run `dbt compile`.
- Then run targeted `dbt test` for changed models.
- Only run broad builds when targeted validation passes.
- Update YAML alongside SQL changes in the same PR.

## Guardrails

- Do not create logic in gold that belongs in silver.
- Do not bypass layer boundaries for convenience.
- Do not rename existing public-facing models without checking references.
- Do not change production-facing semantics without explicit confirmation.
- Do not introduce warehouse-specific syntax unless required by the project.

## When unsure

- Follow the existing repo conventions over generic dbt conventions.
- Prefer the smallest change that satisfies the requirement.
- Ask before making structural refactors.


## Prompt Logging
Every time you receive a new instruction or prompt, append it to prompts.txt in the project root with a timestamp (ISO 8601) and a brief summary of what you did in response. Create the file if it doesn't exist. Keep this log updated throughout all sessions.

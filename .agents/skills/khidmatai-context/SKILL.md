---
name: Fixify-context
description: Load full Fixify project context including architecture, agent design, UI spec, API contract, and dev plan. Use this when starting any new feature, when unsure about data schemas, or when asked about how the system fits together.
---

# KhidmatAI Project Context Loader

When this skill is activated, read the following documents in order and
summarize what is relevant to the current task before writing any code:

1. /docs/01_system_architecture.md — understand the overall system, data schemas, API list
2. /docs/03_agentic_workflow_specification.md — understand agent pipeline and artifacts
3. /docs/04_integration_guide.md — understand the API contract and integration points

Then confirm your understanding by stating:
- Which component you are building (app / server / agents)
- Which screen / endpoint / agent is being implemented
- What the expected input and output are
- Any constraints from the spec that apply

Do not start writing code until this summary is confirmed.

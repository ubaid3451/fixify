# Fixify — Project Master Brief for Antigravity

## What We Are Building
Fixify is an Agentic AI Service Orchestrator for Pakistan's informal economy.
It matches users (typing in Roman Urdu, Urdu, or English) with local service providers
(AC technicians, plumbers, electricians, tutors, etc.) using a multi-agent pipeline
orchestrated through Google Antigravity.

## Stack
- Mobile App: React Native + Expo (mandatory deliverable)
- Backend: FastAPI (Python) on port 8000
- Database: SQLite (dev), PostgreSQL-ready schema
- Agent Layer: Google Antigravity + Gemini 3.1 Pro
- External APIs: Google Maps Distance Matrix, Google Places, Google Geocoding
- Languages supported: Urdu, Roman Urdu, English, mixed/code-switched

## Full Documentation
All architecture, UI specs, agent specs, integration guide, and dev plan
are in the /docs/ folder. Read the relevant doc before starting any task:

- /docs/01_system_architecture.md     → System design, data schemas, API list
- /docs/02_uiux_specification.md      → Colors, fonts, spacing, screen layouts, animations
- /docs/03_agentic_workflow_specification.md → All 7 agents, scoring, prompts, artifacts
- /docs/04_integration_guide.md       → API keys, env setup, running the system, API contract
- /docs/05_development_plan.md        → 5-day sprint, tasks per role, demo script

## Non-Negotiable Rules
1. ALWAYS read the relevant /docs/ file before writing any code for a new area
2. NEVER hardcode colors, fonts, or spacing — use theme tokens from the UI spec
3. NEVER skip the planning artifact — always use Plan Mode for complex tasks
4. ALL API responses must match the contract defined in 04_integration_guide.md exactly
5. Agent artifacts (JSON trace logs) must be saved to /traces/ on every pipeline run
6. Provider data is always mock — never use real personal information
7. Every agent must produce a confidence_score and reasoning field in its output

## App Name
Fixify (Khidmat = Service in Urdu)

## Hackathon Deadline
5 days. Prioritize working end-to-end over feature completeness.

---
name: api-contract
description: Load the KhidmatAI API contract. Use when writing or modifying any API endpoint, when writing API calls in the mobile app, or when debugging a mismatch between frontend and backend data shapes.
---

# API Contract Reference

Read /docs/04_integration_guide.md Section 7 (API Contract) completely.

For each endpoint involved in the current task, state:
- HTTP method and path
- Request body fields (name, type, required/optional)
- Response body fields (name, type, always-present/conditional)
- Any error response shapes

Do not write code that deviates from this contract.
If the contract needs to change, state the proposed change and wait for confirmation.

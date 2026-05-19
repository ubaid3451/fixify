# Build a Fixify Screen

Before writing code:
1. Read /docs/02_uiux_specification.md for the specific screen layout
2. Read /docs/04_integration_guide.md Section 7 for the API data this screen consumes
3. Confirm: screen name, route path, data source endpoint, loading state, error state

Then implement:
- Screen component with correct layout (match ASCII wireframe from spec)
- Theme-token colors, Sora/Plus Jakarta Sans fonts, 8dp spacing
- Skeleton loading state
- Error state with retry button
- Navigation integration (expo-router)
- All animations from the animation catalogue in spec §6.2

After writing code, verify:
- No hardcoded colors or font sizes
- Touch targets ≥ 44×44dp
- Both dark and light theme render correctly

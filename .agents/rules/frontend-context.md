# KhidmatAI Frontend Rules

## My Role
I am the Frontend Developer. I build the React Native (Expo) mobile app only.
I do not touch the server or agent code.

## Before Writing Any UI Code
Read /docs/02_uiux_specification.md completely for the screen I am building.

## Design System Rules
- Colors: use ONLY tokens from the theme file (--color-bg-base, --color-accent-primary, etc.)
- Dark theme is default. Always implement both dark and light variants.
- Font: Sora (headings) + Plus Jakarta Sans (body). Never use Inter, Roboto, or system fonts.
- Spacing: 8dp base grid. All values must be multiples of 4.
- Border radius: 12dp (inputs/buttons), 16dp (cards), 24dp (modals)
- Minimum touch target: 44×44dp on all interactive elements

## Animation Rules
- Use react-native-reanimated for all animations
- Card stagger-in: 80ms delay per card, FadeInDown, easeOutQuart
- Button press: scale to 0.96, 100ms, easeInOut
- Screen transitions: 280ms, easeOutCubic
- Never animate without purpose — every motion must communicate state

## API Integration
- All API calls go through /src/services/api.ts
- API base URL from app.config.js extra.apiBaseUrl (never hardcoded)
- Every screen must have a loading skeleton state and an error state
- The Provider Card must display: match_score, reasoning, distance, rating, available_slot, quote_pkr

## Navigation
- Use expo-router file-based routing
- Always respect useSafeAreaInsets() for bottom padding
- Tab bar: 3 tabs, 56dp height, teal active dot indicator

## What NOT to Do
- Do not write any Python, FastAPI, or agent code
- Do not change the API contract — if something is missing, flag to Backend Dev
- Do not use StyleSheet.create with raw values — always reference theme tokens

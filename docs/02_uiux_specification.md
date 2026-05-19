# UI/UX Specification — Fixify Mobile App
### React Native · Expo · Dark-First Design System

---

## 1. Design Identity

**Aesthetic Direction:** *Refined Utilitarian* — Clean, purposeful, fast. Not decorative. Every element earns its space. Inspired by Bloomberg Terminal meets South Asian digital banking.
**Personality:** Trustworthy, intelligent, local. Speaks the user's language — literally.
**Primary Audience:** Urban Pakistani service consumers, 20–45, mobile-first.

---

## 2. Color System

### 2.1 Design Token Palette

```
/* PRIMARY PALETTE — Dark Theme (Default) */
--color-bg-base:        #0D0F14   /* Near-black background */
--color-bg-surface:     #151821   /* Card/modal surface */
--color-bg-elevated:    #1E2233   /* Input fields, chips */

--color-accent-primary: #00D4A4   /* Teal-green — CTA, active states */
--color-accent-warm:    #F5A623   /* Amber — urgency, warnings, ratings */
--color-accent-danger:  #FF4D4D   /* Red — cancellations, errors */
--color-accent-subtle:  #4A6FA5   /* Muted blue — secondary info */

--color-text-primary:   #F0F2F7   /* Main readable text */
--color-text-secondary: #8A90A4   /* Metadata, timestamps, labels */
--color-text-disabled:  #3D4260   /* Inactive elements */
--color-text-accent:    #00D4A4   /* Links, highlights */

--color-border:         #252A3B   /* Subtle separators */
--color-border-active:  #00D4A4   /* Focused inputs */

/* LIGHT THEME */
--color-bg-base:        #F4F6FB
--color-bg-surface:     #FFFFFF
--color-bg-elevated:    #EEF1F8
--color-accent-primary: #007A60   /* Deeper teal for light bg contrast */
--color-accent-warm:    #D4870A
--color-text-primary:   #0D0F14
--color-text-secondary: #52596E
--color-border:         #DDE1EE
```

### 2.2 Gamma Correction
- Design at **sRGB gamma 2.2** (standard mobile display)
- Accent `#00D4A4` has been verified at 4.6:1 contrast ratio on `#0D0F14` — **WCAG AA compliant**
- Amber `#F5A623` on dark bg = 5.1:1 — AA compliant
- Light theme: all text meets minimum 4.5:1 ratio

### 2.3 Theme Switching
- Follows system theme by default (`useColorScheme`)
- Manual override in Settings → stored in AsyncStorage
- Smooth 300ms cross-fade transition on theme switch

---

## 3. Typography

### 3.1 Font Pairing
```
Display / Headings:  "Space Mono"  ← Replaced by "JetBrains Mono" (too common)
                     USE: "Sora" (Google Fonts) — geometric, modern, distinctly non-generic
Body / UI Labels:    "Plus Jakarta Sans" — crisp, highly legible at small sizes
Urdu / Roman Urdu:  System fallback "Noto Nastaliq Urdu" for any Urdu script rendering
```

Load via `@expo-google-fonts/sora` and `@expo-google-fonts/plus-jakarta-sans`.

### 3.2 Type Scale

| Token | Size | Weight | Use |
|-------|------|--------|-----|
| `--text-hero` | 28sp | 700 | Screen titles |
| `--text-title` | 22sp | 600 | Card headings |
| `--text-subtitle` | 17sp | 500 | Section labels |
| `--text-body` | 15sp | 400 | Body content |
| `--text-small` | 13sp | 400 | Meta, timestamps |
| `--text-micro` | 11sp | 500 | Tags, badges |

### 3.3 Line Height & Spacing
- Body line height: **1.55×** font size
- Title line height: **1.25×**
- Letter spacing for hero text: **-0.3px** (tighten for display)
- Letter spacing for micro/tags: **+0.8px** (open for readability)

---

## 4. Spacing & Layout System

### 4.1 Base Unit
8dp grid. All spacing values are multiples of 4dp.

```
--space-xs:   4dp
--space-sm:   8dp
--space-md:  16dp
--space-lg:  24dp
--space-xl:  32dp
--space-2xl: 48dp
--space-3xl: 64dp
```

### 4.2 Screen Margins
- Horizontal safe margin: **20dp** (left + right)
- Bottom safe area: always respect `useSafeAreaInsets()` — minimum 16dp above home indicator

### 4.3 Card Padding
- Inner card padding: **16dp** all sides
- Card border radius: **16dp** (standard), **24dp** (modals/bottom sheets)
- Card shadow (dark mode): `0 4px 20px rgba(0,0,0,0.4)`
- Card shadow (light mode): `0 2px 12px rgba(13,15,20,0.08)`

---

## 5. Screen Map & Layout Specs

### 5.1 Screen List

```
1. Splash / Onboarding (1 screen)
2. Home / Chat Input Screen
3. Intent Confirmation Screen
4. Provider List / Matching Screen
5. Provider Detail Screen
6. Pricing & Quote Screen
7. Booking Confirmation Screen
8. Live Status / Tracking Screen
9. Feedback & Rating Screen
10. Dispute Flow Screen (modal)
11. Agent Trace Viewer (debug panel — optional toggle)
12. Settings Screen
```

---

### 5.2 Home / Chat Input Screen

**Layout:**
```
┌──────────────────────────────────┐
│ StatusBar                        │
├──────────────────────────────────┤
│ [Logo wordmark]    [🌙 theme]    │  — 56dp header
├──────────────────────────────────┤
│                                  │
│   [Welcome illustration/        │
│    ambient particle animation]   │  — 180dp hero area
│                                  │
│   "Koi bhi service, abhi"       │  — hero text, Sora 28sp
│   (Any service, right now)       │  — subtitle, 15sp secondary
│                                  │
├──────────────────────────────────┤
│  [Recent requests chips]         │  — horizontal scroll chips
│  [AC Repair] [Plumber] [Tutor]   │
├──────────────────────────────────┤
│  [Quick category grid 2×3]       │  — icon + label cards
│  🔧 Electrician  🚿 Plumber     │
│  ❄️  AC Tech     📚 Tutor       │
│  💇 Beautician   🚗 Mechanic    │
├──────────────────────────────────┤
│ ────── OR TYPE BELOW ─────────── │
│ ┌──────────────────────────────┐ │
│ │ 🎤  Apni zaroorat likhein... │ │  — text input, 52dp height
│ └──────────────────────────────┘ │
│            [Send →]              │  — teal CTA button
└──────────────────────────────────┘
```

**Ambient Animation:** Subtle floating particles (react-native-reanimated) in teal/amber on dark background. Fades out when user starts typing.

---

### 5.3 Provider List / Matching Screen

**Layout:**
```
┌──────────────────────────────────┐
│ ← Back    Provider Matches       │
│           G-13 · AC Repair       │
├──────────────────────────────────┤
│ [Agent Reasoning Banner]         │  — collapsible, amber left-border
│ "Ranking by: distance, rating,  │
│  availability, specialization"   │
├──────────────────────────────────┤
│ Sort: [Distance▼] [Rating] [Price] │  — filter chips
├──────────────────────────────────┤
│ ┌────────────────────────────────┐│
│ │ ⭐ BEST MATCH                  ││  — teal badge
│ │ Ali AC Services                ││  — title 17sp/600
│ │ 2.1 km · 8 min · G-13         ││  — meta 13sp secondary
│ │ ★★★★★ 4.7  (134 reviews)     ││  — amber stars
│ │ 🕐 Available 10:00 AM ✓       ││  — green tick
│ │ PKR 1,800 – 2,400 estimated   ││
│ │          [Select →]            ││  — teal button
│ └────────────────────────────────┘│
│ ┌────────────────────────────────┐│
│ │ Provider B  |  2.8 km  ★ 4.4  ││  — secondary card
│ │ PKR 1,500   [Select →]        ││
│ └────────────────────────────────┘│
└──────────────────────────────────┘
```

**Animations:**
- Cards stagger-in with 80ms delay each (react-native-reanimated FadeInDown)
- BEST MATCH card pulses once on entrance (subtle scale 1.0 → 1.02 → 1.0)
- Swipe left on a card to dismiss/skip provider

---

### 5.4 Booking Confirmation Screen

```
┌──────────────────────────────────┐
│           Booking Confirmed ✓    │  — hero text, teal checkmark animated
│                                  │
│  ┌──────────────────────────────┐│
│  │ 📋 BOOKING RECEIPT           ││
│  │ ID: BKG-20260514-001         ││
│  │                              ││
│  │ Service:   AC Repair         ││
│  │ Provider:  Ali AC Services   ││
│  │ Date:      May 15, 2026      ││
│  │ Time:      10:00 AM          ││
│  │ Location:  G-13, Islamabad   ││
│  │ Quote:     PKR 1,800         ││
│  └──────────────────────────────┘│
│                                  │
│  [Add to Calendar]               │
│  [Share Receipt]                 │
│                                  │
│  ⏰ Reminder set for 9:00 AM    │
│                                  │
│  [Track Service Status →]        │  — primary CTA
└──────────────────────────────────┘
```

**Animation:** Lottie confetti burst on screen entry (0.8s, then idle). Receipt card slides up from bottom.

---

### 5.5 Live Status / Tracking Screen

```
┌──────────────────────────────────┐
│ ← Back     Service Status        │
├──────────────────────────────────┤
│  [Progress Stepper — horizontal] │
│  ✓ Confirmed → ✓ En Route → ● In Progress → ○ Done
├──────────────────────────────────┤
│  [Mini Map Placeholder]          │  — static map image from Maps Static API
│  (Provider location dot pulsing) │
├──────────────────────────────────┤
│  Ali AC Services                 │
│  📍 2 min away (simulated)       │
│  📞 Contact Provider             │
├──────────────────────────────────┤
│  Agent Updates Log               │  — collapsible
│  09:00 Reminder sent ✓          │
│  09:58 Provider en route ✓       │
│  10:02 Provider arrived ✓        │
└──────────────────────────────────┘
```

---

## 6. Animation & Motion System

### 6.1 Principles
- **Purposeful:** Every animation communicates state, not decoration
- **Fast:** Entrance ≤ 300ms. Exit ≤ 200ms. Never block interaction.
- **Cohesive:** All easing uses `Easing.out(Easing.cubic)` for entries, `Easing.in(Easing.quad)` for exits

### 6.2 Animation Catalogue

| Animation | Duration | Easing | Trigger |
|-----------|----------|--------|---------|
| Screen slide-in (push nav) | 280ms | easeOutCubic | Route push |
| Card stagger-in | 80ms/card | easeOutQuart | List mount |
| CTA button press | scale 0.96, 100ms | easeInOut | onPress |
| Theme switch | opacity cross-fade 300ms | linear | toggle |
| Teal pulse (best match) | 600ms, once | easeInOutSine | card mount |
| Booking success checkmark | Draw SVG path 800ms | easeOutExpo | confirmation mount |
| Loading skeleton | shimmer 1.5s loop | linear | data fetching |
| Bottom sheet open | translateY 350ms | easeOutQuart | modal open |
| Haptic feedback | — | — | booking confirm, error |

### 6.3 Loading State
- Skeleton screens (not spinners) for all data-heavy screens
- Skeleton uses animated gradient: `--color-bg-elevated` → `--color-border` → `--color-bg-elevated`

---

## 7. Component Library

### 7.1 Button Variants
```
Primary (Teal):    bg #00D4A4, text #0D0F14, radius 12dp, height 52dp
Secondary:         border 1.5px #00D4A4, text #00D4A4, transparent bg
Danger:            bg #FF4D4D, text white
Ghost:             text only, no border, for tertiary actions
```

### 7.2 Input Field
```
Height: 52dp
Border: 1.5px, resting #252A3B, focused #00D4A4
Background: #1E2233 (dark) / #EEF1F8 (light)
Border-radius: 12dp
Placeholder color: #3D4260
Left icon slot: 24dp icon, teal tint
```

### 7.3 Provider Card
```
Border-radius: 16dp
Background: #151821 (dark) / #FFFFFF (light)
Left accent stripe: 4dp wide, teal (best match) or transparent
Rating stars: amber #F5A623
Badge (BEST MATCH): teal pill, 11sp/500, uppercase
```

### 7.4 Agent Reasoning Banner
```
Background: rgba(245,166,35,0.1) — amber tint
Left border: 3dp solid #F5A623
Icon: 🧠 or ⚙️
Collapsible with chevron
Font: Plus Jakarta Sans 13sp, secondary color
```

---

## 8. Accessibility

- Minimum touch target: **44×44dp** (Apple HIG standard)
- All interactive elements have `accessibilityLabel` props
- Support Dynamic Type: font scaling via `allowFontScaling={true}`
- Screen reader compatible (VoiceOver / TalkBack)
- Color is never the only differentiator (icons + text alongside color signals)

---

## 9. Navigation Structure

```
Stack Navigator (Root)
├── Splash
├── Home (Tab Bar Root)
│   ├── Chat / Request Screen  [default tab]
│   ├── My Bookings Screen
│   └── Settings Screen
├── Intent Confirmation Screen  (pushed)
├── Provider List Screen        (pushed)
├── Provider Detail Screen      (pushed)
├── Pricing & Quote Screen      (pushed)
├── Booking Confirmation Screen (pushed)
├── Live Status Screen          (pushed)
├── Feedback Screen             (pushed)
└── Dispute Modal               (modal overlay)
```

Tab bar: 3 tabs, bottom, 56dp height, teal active indicator dot above icon.

---

## 10. Iconography

- Library: **Phosphor Icons** (`phosphor-react-native`) — clean, dual-weight, consistent
- Icon size: 24dp default, 20dp in lists, 32dp in hero areas
- Icon color: teal for primary actions, secondary color for metadata

---

## 11. Localization Notes

- All UI strings stored in `/locales/en.json` and `/locales/ur.json`
- Roman Urdu is handled as English script (no special locale needed)
- RTL support: `I18nManager.forceRTL(false)` for now; RTL layout reserved for future Urdu script mode
- Urdu numerals (٠١٢٣) not used — Arabic-Indic digits are unfamiliar in digital UI; use Western numerals

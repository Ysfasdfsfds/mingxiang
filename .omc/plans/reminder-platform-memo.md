# Reminder Platform Memo

## Decision
- Shell / stack: Expo managed workflow + React Native + TypeScript + Expo Router
- Launch platforms: iOS + Android
- Reminder mechanism: local daily notifications via `expo-notifications`

## Why this path
- V1 requires daily reminders at launch.
- Expo supports a single TypeScript codebase across iOS and Android.
- `expo-notifications` provides the local daily notification trigger shape needed for a mobile-first meditation app.
- This keeps reminder implementation inside the approved narrow platform gate without blocking the core meditation flow architecture.

## Delivery notes
- Reminder permissions are requested only after a completed session, never on first launch.
- Android uses a dedicated notification channel: `daily-reminders`.
- Reminder enable / decline must not block session completion, calm-response capture, or unlock progression.
- Verification must cover both iOS and Android because both are confirmed launch platforms.

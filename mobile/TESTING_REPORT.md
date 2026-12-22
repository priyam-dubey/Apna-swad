# Testing report

Date: 2026-12-22 · Environment: Linux sandbox, Node 22, MongoDB 8.0 (local), repo backend run unmodified.

## What ran, and the result
| Check | Result |
|---|---|
| `npm install` (SDK 58 pinned versions) | OK |
| `tsc --noEmit` (strict) | 0 errors |
| ESLint (`eslint-config-expo`) | 0 errors, 0 warnings |
| Unit tests (cart maths, validation, redirect parsing, API interceptor, cart store queue) | 18/18 pass |
| Integration tests — real services/stores vs. real Express + MongoDB | 7/7 pass |
| `expo export --platform android` (Metro → Hermes bundle, all imports/assets resolved) | OK, 4.1 MB bundle |
| `expo prebuild --platform android` (native config, plugins, cleartext flag) | OK |

Integration test covers: register / duplicate email / login / wrong password; menu shape + image fetch; 12 rapid cart taps ⇒ server holds exactly 12; checkout amount (= subtotal + ₹2) and stored items/address; Stripe redirect parsing → `verify` → order paid; cancel → order deleted → cart restored; 401 ⇒ automatic sign-out; unreachable server ⇒ network error.

A bug found by the tests and fixed: after a failed cart request the re-sync wiped the error message the user should see.

## NOT verified
* **No APK was built.** `eas build` needs an Expo login and api.expo.dev; a local Gradle build needs the Android SDK and Google/Maven hosts — all blocked in this sandbox (`prebuild` succeeded, Gradle failed resolving plugins). Follow README "Building an Android APK".
* **The UI was never run on an emulator/device** — layouts, navigation transitions, keyboard behaviour, Android back button, and the Stripe WebView redirect interception are verified by type-check/bundle only, not by watching them run.
* **Stripe was a test double** (returns the success URL); the real hosted checkout page and Stripe's cancel redirect were not exercised. The cancel path was simulated by rewriting `success=true` → `false`.
* Expo Notifications not implemented.

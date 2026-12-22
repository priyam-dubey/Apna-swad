# Apna Swad — Android app (React Native + Expo)

Mobile client for the existing Apna Swad MERN backend (`../backend`). The web frontend and backend are **not modified**.

## Stack
Expo SDK 58 · React Native 0.88 · TypeScript (strict) · Expo Router (typed routes) · Axios · Zustand · React Hook Form + Zod · Expo SecureStore · Expo Image · react-native-webview (Stripe Checkout) · Jest.

## Architecture

```
app/                    Expo Router screens
  _layout.tsx           Splash handling + Stack.Protected: auth screens vs. signed-in screens
  (auth)/login|register
  (tabs)/index|explore|cart|orders|profile
  food/[id]  checkout/index  checkout/payment  orders/[id]
src/
  services/             api.ts (central Axios) + auth/food/cart/order/payment/user services
  store/                Zustand: auth (SecureStore), food, cart, orders, checkout
  components/ theme/ utils/ constants/ types/
__tests__/              unit tests + integration test (needs a running backend)
```

### How it maps to the backend (read from the real code)
| Feature | Endpoint | Notes |
|---|---|---|
| Register / login | `POST /api/user/register`, `/login` | returns `{success, token, role}`; JWT sent in the `token` header |
| Menu | `GET /api/food/list` | images at `${API}/images/<file>` |
| Cart | `POST /api/cart/get`, `/add`, `/remove` | server cart is the source of truth; add/remove change quantity by 1 |
| Checkout | `POST /api/order/place` | body `{items, amount, address}`; returns Stripe `session_url`; **also empties the server cart** |
| Payment confirm | `POST /api/order/verify` | `{orderId, success:"true"/"false"}` |
| Orders | `POST /api/order/userorders` | |

Delivery fee is a flat ₹2 (same as web and backend).

### Payment flow
Stripe Checkout URL → opened in an in-app WebView (card data stays on Stripe's page). The backend builds the redirect as `FRONTEND_URL/verify?success=…&orderId=…`; the WebView intercepts that navigation (the web site is never loaded), calls `/api/order/verify`, and **shows "Order placed" only after the backend answers success**. On cancel the backend deletes the unpaid order and the app rebuilds your cart. If verification fails (e.g. offline) the app says so and lets you retry — it never reports success optimistically.

### Cart correctness
The backend's add/remove is read-modify-write, so parallel requests lose updates (reproduced: 20 parallel adds → 11 stored). The cart store updates the UI instantly but sends requests **one at a time**, and re-reads the server cart after any failure.

## Setup
```bash
cd mobile
npm install
cp .env.example .env      # then edit EXPO_PUBLIC_API_URL
npm run start             # press "a" for Android emulator, or scan the QR in Expo Go / a dev build
```

### Backend URL (`EXPO_PUBLIC_API_URL`, no trailing slash)
| Where the app runs | Value |
|---|---|
| Android emulator | `http://10.0.2.2:4000` |
| Physical phone, same Wi-Fi | `http://<computer LAN IP>:4000` (e.g. `http://192.168.1.23:4000`). `localhost` on a phone is the phone itself. Allow port 4000 in your firewall. |
| Deployed | `https://your-backend.example.com` |

Plain `http://` URLs automatically enable Android cleartext traffic at build time (`app.config.ts`); use `https://` for anything real. The backend's `ALLOWED_ORIGINS` (CORS) does not affect native apps. Restart `expo start -c` after changing `.env`.

For a backend running locally with Stripe test keys, use card `4242 4242 4242 4242`, any future date, any CVC.

## Scripts
`npm run typecheck` · `npm run lint` · `npm test` · `npm run export:android` (Hermes bundle check)

Integration test against a real backend (needs ≥1 food item; Stripe test keys or a test double):
```bash
INTEGRATION_API_URL=http://localhost:4000 npm test -- integration
```
It creates a throw-away user and orders in that backend's database — use a dev database.

## Building an Android APK
1. **Quick testing:** Expo Go works for this app (no custom native modules beyond Expo's). 
2. **Installable APK with EAS** (needs a free Expo account):
   ```bash
   npm i -g eas-cli && eas login
   eas build:configure            # first time only
   # edit eas.json -> build.preview.env.EXPO_PUBLIC_API_URL to your backend
   eas build -p android --profile preview     # outputs an .apk
   ```
3. **Local build** (needs JDK 17 + Android SDK): `npx expo prebuild -p android && cd android && ./gradlew assembleRelease`; APK is in `android/app/build/outputs/apk/release/`. A release build is signed with the debug key by default — fine for testing, not for the Play Store.

## Known limitations (backend-driven)
* **No profile API** — the backend has no get/update profile endpoint, so Profile shows email/role (and the name if you registered in the app) and has no edit form. Login does not return the name.
* **No popularity data** — "Featured" is the newest dishes (by creation time); there is no "Popular" ranking source.
* **One payment method** — the backend only supports Stripe Checkout, so the selector shows that single method.
* **Abandoned payment** — the order is created before payment. If the app is killed mid-payment, an unpaid order stays in My Orders ("Payment pending") and the cart is empty (the backend clears it at order creation).
* **Backend security issues that also affect this app** (not changed, because the backend must stay untouched): `/api/order/verify` is unauthenticated and trusts the redirect parameters, and `/api/order/place` trusts the price/amount sent by the client. These should be fixed server-side (verify via Stripe session, compute totals from the DB).
* Push notifications are not implemented (optional in the brief; the backend has no push endpoint).

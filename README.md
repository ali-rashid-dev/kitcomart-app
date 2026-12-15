# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Native authentication

The Better Auth client and native operations are in `src/lib/auth.ts`. Set
`EXPO_PUBLIC_API_URL` to the reachable origin of the Better Auth server before
starting the app; there is no default. Use `https://www.kitcomart.com` for
production. Local development requires a reachable development-server address:
Android emulators can use `http://10.0.2.2:3000`, iOS simulators can use
`http://localhost:3000`, and physical devices need the development server's LAN
address.

The server uses the Expo plugin and permits the `kitcomart://` app origin for
native requests. OAuth callback endpoints do not trust custom app schemes, so
the Expo plugin cannot forward a session cookie through a deep-link URL. Native
Google sign-in uses Google's native SDK and exchanges its ID token directly
with Better Auth; it does not use a redirect callback.

Configure `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` to the same OAuth client ID as the
backend's `GOOGLE_CLIENT_ID`. For iOS, also set
`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` to the iOS OAuth client ID. These are public
client IDs, not secrets. The iOS ID is used to configure the native URL scheme;
rebuild the native app after adding or changing it. The backend still requires
`GOOGLE_CLIENT_SECRET`, which must remain server-side. Android Google OAuth
must be configured for the app's package name and signing certificate in
Google Cloud Console. Native sign-in requires a development or production
build; it is not supported in Expo Go.
Password-reset emails open the existing `/reset-password` web flow; the client
also exports `resetPassword` for a native screen that receives a reset token.

The exported operations are `signUpWithEmail`, `signInWithEmail`,
`signInWithGoogle`, `getSession`, `renewSession`, `logout`,
`revokeAllSessions`, `requestPasswordReset`, and `resetPassword`. Session and
cookie data are stored with Expo SecureStore.

For an end-to-end check, verify email signup and login, session retrieval after
relaunch, Google sign-in and return, forced session retrieval, logout, revocation
of all sessions, and password reset with the new password. The app typecheck
also verifies these operations against the installed Better Auth client API.

## Storefront parity

The mobile storefront currently supports the API-backed home page, category
browsing, server-side product search and filters, paginated product listings,
product details, and variant selection. Login, signup, Google sign-in, and
password reset are also implemented. These screens use the Kitcomart web
storefront's visual identity and mobile shopping patterns.

Cart, guest-cart merge, checkout, order history and details, profile editing,
and in-app notifications are not yet available through the mobile API. Do not
add client-only or mock versions of these flows. Implement them after their
server contracts are available. See
[`../kitcomart-web/docs/mobile-api/README.md`](../kitcomart-web/docs/mobile-api/README.md)
for the current API scope and audit.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

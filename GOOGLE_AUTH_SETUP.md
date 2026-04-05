# CryptoX Google Auth Setup

Use these values for the Android Google sign-in setup.

## App identity

- App name: `CryptoX`
- Android package name: `com.cryptox.mobile`
- Redirect scheme: `cryptox`

## What to create in Google Cloud

Create these OAuth clients:

1. `Web application`
2. `Android`

## Web application client

Use the Web client ID in:

- `EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID`
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`

## Android client

Use:

- Package name: `com.cryptox.mobile`
- SHA-1 certificate fingerprint: required by Google for Android client

Put the Android client ID in:

- `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`

## Current env file

Edit:

- `mobile/.env`

## Important note

Google sign-in on Android is most reliable with a development build or production build.
Expo Go may not fully match the final app identity.

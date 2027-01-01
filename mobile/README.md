# Fieldwork Mobile

Expo and React Native mobile client for merchandisers. It shares authentication and profile permissions with the web client and stores native session tokens with Expo SecureStore.

## Run

```powershell
npm install
npm start
```

During Expo development, the API host is derived from the Expo development server address. If the backend runs on a different machine, or you use a tunnel, set `EXPO_PUBLIC_API_BASE_URL` to an address reachable from the device before starting Expo. For an Android emulator, `http://10.0.2.2:4000` reaches the host computer; for a physical device, use the computer's LAN IP. The backend must be running and reachable from the device.

Run `npm run typecheck` to validate TypeScript. Use `npm run android` or `npm run ios` to open the corresponding simulator/device workflow.

The current backend does not expose attendance, visit, or merchandising record endpoints. The Field tab displays role permissions but does not fabricate operational data.
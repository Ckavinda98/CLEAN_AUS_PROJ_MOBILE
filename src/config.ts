// On Android emulator use 10.0.2.2 to reach host machine. On iOS simulator use localhost.
// For physical device use your machine's LAN IP (e.g. http://192.168.1.x:5032).
export const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5032';

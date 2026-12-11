import { Platform } from "react-native";

const DEV_FALLBACK_API_URL =
  Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

const resolvedUrl =
  rawApiUrl && rawApiUrl.length > 0
    ? rawApiUrl
    : __DEV__
      ? DEV_FALLBACK_API_URL
      : "";

export const API_BASE_URL = resolvedUrl.replace(/\/+$/, "");

export function assertApiBaseUrl(): string {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend API URL is not configured. Set EXPO_PUBLIC_API_URL to your HTTPS backend URL before building the APK."
    );
  }
  return API_BASE_URL;
}

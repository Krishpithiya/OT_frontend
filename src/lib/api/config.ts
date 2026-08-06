export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "";

/** Launcher login is always mock unless explicitly disabled. */
export const USE_MOCK_AUTH =
  process.env.NEXT_PUBLIC_USE_MOCK_AUTH !== "false";

/** Reserved — launcher no longer issues SSO tokens; external tiles use login prefill only. */
export const SSO_ENABLED = false;

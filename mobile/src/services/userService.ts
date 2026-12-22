import type { SessionUser } from "@/types";

/**
 * The backend exposes no "get/update profile" endpoint (routes: /api/user/login and
 * /api/user/register only), so profile data is limited to what login/register returned.
 * This module is the single place to change if such an endpoint is added later.
 */
export const buildSessionUser = (
  email: string,
  role: SessionUser["role"],
  name?: string,
): SessionUser => ({ email: email.trim().toLowerCase(), role, name: name?.trim() || undefined });

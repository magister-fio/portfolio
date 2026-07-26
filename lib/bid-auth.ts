import "server-only";

import { cookies } from "next/headers";

export async function hasBidAccess(): Promise<boolean> {
  const expectedToken = process.env.BID_SESSION_TOKEN;

  if (!expectedToken) {
    console.error("BID_SESSION_TOKEN is missing.");
    return false;
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("bid_access")?.value;

  return accessToken === expectedToken;
}
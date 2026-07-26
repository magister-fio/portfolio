import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { hasBidAccess } from "../../lib/bid-auth";

type BidLayoutProps = {
  children: ReactNode;
};

export default async function BidLayout({
  children,
}: BidLayoutProps) {
  const isAuthenticated = await hasBidAccess();

  if (!isAuthenticated) {
    redirect("/bid-login");
  }

  return <>{children}</>;
}
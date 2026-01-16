"use client";

import { ReactNode } from "react";
import { OverrideProvider } from "@/lib/contract/override-store";

export default function Providers({ children }: { children: ReactNode }) {
  return <OverrideProvider>{children}</OverrideProvider>;
}

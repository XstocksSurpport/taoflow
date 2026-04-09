"use client";

import type { ReactNode } from "react";
import { LocaleProvider } from "@/providers/LocaleProvider";

export function ClientProviders({ children }: { children: ReactNode }) {
  return <LocaleProvider>{children}</LocaleProvider>;
}

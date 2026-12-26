"use client";

import { useLenis } from "@/motion/useLenis";

/**
 * LenisProvider
 * Initialises the singleton Lenis smooth-scroll instance once at the top of
 * the component tree. Must be a Client Component; rendered inside RootLayout.
 */
export default function LenisProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useLenis();
  return <>{children}</>;
}

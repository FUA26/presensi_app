import type { ReactNode } from "react"

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Light mode only, no theme switching
  return <div className="light">{children}</div>
}

import type { Metadata } from "next"
import type { ReactNode } from "react"
import { pageSeo } from "@/lib/seo"

// La page est cliente — elle dérive un mot de passe dans le navigateur — donc
// ce qu'un lien vers elle annonce se déclare ici.
export const metadata: Metadata = pageSeo({
  title: "Create an account",
  description:
    "A free Zyvro account: share captures from Studio and keep them 30 days, and publish agent plugins.",
  path: "/signup",
})

export default function Layout({ children }: { children: ReactNode }) {
  return children
}

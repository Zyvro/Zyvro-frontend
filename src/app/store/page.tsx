import type { Metadata } from "next"
import { StoreBrowser } from "@/components/StoreBrowser"
import { pageSeo } from "@/lib/seo"

// Une boutique qu'aucun moteur ne peut lire est une boutique que personne ne
// trouve : la coquille est serveur pour annoncer ce qu'elle contient, le
// parcours reste client.
export const metadata: Metadata = pageSeo({
  title: "Store — agent plugins for Zyvro Studio",
  description:
    "Agent plugins for Zyvro Studio: Markdown skills and prompts for the Studio agent, with no executable code. Read one here, install it from Zyvro Studio.",
  path: "/store",
})

export default function Page() {
  return <StoreBrowser />
}

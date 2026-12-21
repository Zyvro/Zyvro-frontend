import type { Metadata } from "next"
import { DownloadPage } from "@/components/DownloadPage"
import { pageSeo } from "@/lib/seo"

export const metadata: Metadata = pageSeo({
  title: "Download Zyvro Studio for macOS",
  description:
    "Zyvro Studio for macOS, Apple Silicon and Intel: your agents, every project, one window.",
  path: "/download/mac",
})

export default function Page() {
  return <DownloadPage focus="mac" />
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { BadgeCheck, Box, Copy, Loader2, LogIn, SearchIcon } from "lucide-react"
import { AppShell } from "@/components/AppShell"
import { WorkflowThumb } from "@/components/WorkflowThumb"
import { Input } from "@/components/ui/input"
import { useDuplicateWorkflow, useMe, usePublicWorkflows } from "@/lib/hooks"
import type { WorkflowCard } from "@/lib/api"

// The store is the workflows people made here and chose to publish. Publishing
// is the editor's Publish button, which makes a workflow public; copying one
// makes it yours, in the editor, ready to change.
//
// Nothing else is sold here any more: no node packs, no agent plugins, and
// nothing published from the desktop app. The server lists only workflows
// built from the built-in nodes, so everything on this page runs as is.

// matches is the search: name, description and author, case-insensitive. The
// list is small enough to filter here rather than ask the server per keystroke.
function matches(card: WorkflowCard, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [card.name, card.description, card.author_name].some((field) => (field || "").toLowerCase().includes(q))
}

function WorkflowStoreCard({
  card,
  signedIn,
  onCopy,
  copying,
}: {
  card: WorkflowCard
  signedIn: boolean
  onCopy: () => void
  copying: boolean
}) {
  return (
    <article className="panel flex flex-col overflow-hidden">
      {/* The picture first, the way it is on every other listing of workflows:
          what went in on the left, what came out on the right. */}
      <div className="border-b border-white/[0.06]">
        <WorkflowThumb preview={card.preview} />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-medium">{card.name}</span>
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            by {card.author_name || "unknown"}
            {card.is_official && <BadgeCheck className="h-3 w-3 text-sky-300" aria-label="Official" />}
          </span>
        </h2>
        <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
          {card.description || "No description."}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {card.node_count} nodes
          {card.duplicate_count > 0 && ` · copied ${card.duplicate_count} time${card.duplicate_count === 1 ? "" : "s"}`}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-1">
          <button
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-2.5 py-1.5 text-[12px] hover:bg-white/[0.06] disabled:opacity-50"
            disabled={!signedIn || copying}
            onClick={onCopy}
            title={signedIn ? "Make your own editable copy" : "Sign in to copy this"}
          >
            {copying ? <Loader2 className="h-3.5 w-3.5 zy-spin" /> : <Copy className="h-3.5 w-3.5" />}
            Copy
          </button>
          {!signedIn && (
            <a href="/login" className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
              <LogIn className="h-3 w-3" /> sign in
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function StoreBrowser() {
  const router = useRouter()
  const { data: me } = useMe()
  const workflows = usePublicWorkflows()
  const copy = useDuplicateWorkflow()
  const [query, setQuery] = useState("")

  const items = (workflows.data ?? []).filter((card) => matches(card, query))

  return (
    <AppShell wide>
      <div className="space-y-6">
        <section>
          <div className="flex items-center gap-2">
            <Box className="h-6 w-6 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">Store</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Workflows people made on Zyvro and published. Copy one to get your own version in the
            editor, then change it and run it with your keys. To add yours, open it in the editor and
            press Publish.
          </p>
        </section>

        <div className="relative max-w-xl">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search workflows"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {workflows.isLoading && (
          <p className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 zy-spin" /> Loading
          </p>
        )}

        {copy.isError && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {(copy.error as Error).message}
          </p>
        )}

        {workflows.isError && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {(workflows.error as Error).message}
          </p>
        )}

        {workflows.isSuccess && items.length === 0 && (
          <p className="py-10 text-sm text-muted-foreground">
            Nothing published yet{query ? ` for “${query}”` : ""}.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((card) => (
            <WorkflowStoreCard
              key={card.id}
              card={card}
              signedIn={Boolean(me)}
              copying={copy.isPending && copy.variables === card.id}
              onCopy={() =>
                copy.mutate(card.id, {
                  // Straight into the editor: the reason to copy a workflow is
                  // to change it, and a copy that lands in a list somewhere
                  // makes that a second errand.
                  onSuccess: (created) => router.push(`/builder/${created.id}`),
                })
              }
            />
          ))}
        </div>
      </div>
    </AppShell>
  )
}

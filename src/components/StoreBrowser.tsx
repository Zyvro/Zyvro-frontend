"use client"

import { useState } from "react"
import {
  BookOpen,
  Bug,
  Code2,
  Laptop,
  Loader2,
  PenLine,
  Puzzle,
  Rocket,
  Sparkles,
  Wand2,
  SearchIcon,
  ShieldAlert,
} from "lucide-react"
import { AppShell } from "@/components/AppShell"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  useStorePlugin,
  useStorePlugins,
} from "@/lib/storeHooks"
import type { StoreAgentPlugin } from "@/lib/api"

const PLUGIN_ICONS = {
  puzzle: Puzzle,
  sparkles: Sparkles,
  wand: Wand2,
  book: BookOpen,
  bug: Bug,
  rocket: Rocket,
  code: Code2,
  pen: PenLine,
} as const

function PluginFiles({ name }: { name: string }) {
  const plugin = useStorePlugin(name)
  if (plugin.isLoading) {
    return (
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 zy-spin" /> Fetching the files
      </p>
    )
  }
  if (plugin.isError) {
    return <p className="text-xs text-destructive">{(plugin.error as Error).message}</p>
  }
  const files = plugin.data?.files ?? []
  if (files.length === 0) {
    return <p className="text-xs text-muted-foreground">This plugin carries no readable files.</p>
  }
  return (
    <div className="space-y-2">
      {files.map((file) => (
        <div key={file.path} className="overflow-hidden rounded-lg border border-white/[0.08] bg-black/40">
          <div className="border-b border-white/[0.06] px-3 py-1.5">
            <span className="font-mono text-[11px] text-muted-foreground">{file.path}</span>
          </div>
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap px-3 py-2 font-mono text-[11px] leading-relaxed text-foreground/90">
            {file.code}
          </pre>
        </div>
      ))}
    </div>
  )
}

function PluginCard({ plugin }: { plugin: StoreAgentPlugin }) {
  const [reading, setReading] = useState(false)
  const Icon = PLUGIN_ICONS[plugin.icon as keyof typeof PLUGIN_ICONS] ?? Puzzle
  const signed = Boolean(plugin.signature)

  return (
    <article className="panel p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.04] text-violet-300">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-medium">{plugin.name}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{plugin.version}</span>
            <span className="text-[11px] text-muted-foreground">
              by {plugin.publisher_name || plugin.author || "unknown"}
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide",
                signed ? "bg-emerald-400/15 text-emerald-300" : "bg-white/[0.07] text-muted-foreground"
              )}
              title={signed ? "Signed by the publisher's key" : "Published without a signature"}
            >
              {signed ? "Signed" : "Unsigned"}
            </span>
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            {plugin.description || "No description."}
          </p>

          {plugin.actions?.length > 0 && (
            <div className="mt-2">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Actions</p>
              <ul className="mt-1 space-y-0.5">
                {plugin.actions.map((a) => (
                  <li key={a.id} className="text-[12px] leading-relaxed">
                    <span className="font-medium">{a.label}</span>
                    {a.description && <span className="text-muted-foreground"> — {a.description}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {plugin.skills?.length > 0 && (
            <div className="mt-2">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Skills</p>
              <ul className="mt-1 space-y-0.5">
                {plugin.skills.map((k) => (
                  <li key={k.dir} className="text-[12px] leading-relaxed">
                    <span className="font-medium">{k.name}</span>
                    {k.description && <span className="text-muted-foreground"> — {k.description}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <Laptop className="mt-0.5 h-3 w-3 shrink-0" />
            <span>
              Plugins install from Zyvro Studio: they work through its agent, which the web app
              cannot run.
            </span>
          </p>
        </div>

        <button
          className="shrink-0 rounded-lg border border-white/[0.1] px-2.5 py-1.5 text-[12px] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
          onClick={() => setReading((r) => !r)}
        >
          {reading ? "Hide files" : "Read files"}
        </button>
      </div>

      {reading && (
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <PluginFiles name={plugin.name} />
        </div>
      )}
    </article>
  )
}

// La boutique du site ne montre plus que les plugins d'agent (21/11/2026) :
// le site ne sert plus qu'à télécharger Studio et à retrouver ses captures, et
// les workflows et les packs de nœuds s'installent depuis Studio. Les routes
// /api/store/* restent servies — c'est Studio qui les lit.
export function StoreBrowser() {
  const [query, setQuery] = useState("")
  const plugins = useStorePlugins(query)
  const items = plugins.data?.plugins ?? []

  return (
    <AppShell wide>
      <div className="space-y-6">
        <section>
          <div className="flex items-center gap-2">
            <Puzzle className="h-6 w-6 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">Plugins</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Agent plugins other people published: Markdown skills and prompts for the Studio agent, with no
            executable code. Read anything before you trust it, and install it from Zyvro Studio.
          </p>
        </section>

        <div className="relative min-w-[240px]">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search plugins" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>

        {plugins.isLoading && (
          <p className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 zy-spin" /> Loading
          </p>
        )}

        {plugins.isError && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {(plugins.error as Error).message}
          </p>
        )}

        {plugins.isSuccess && items.length === 0 && (
          <p className="py-10 text-sm text-muted-foreground">
            Nothing published yet{query ? ` for “${query}”` : ""}.
          </p>
        )}

        <div className="space-y-3">
          {items.map((p) => (
            <PluginCard key={p.id || p.name} plugin={p} />
          ))}
        </div>

        <footer className="flex gap-2 rounded-lg border border-amber-400/25 bg-amber-400/[0.06] p-3 text-[12px] leading-relaxed">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-foreground/80">
            Nothing here is reviewed by us. A plugin is text the Studio agent reads; read it before you install it.
          </p>
        </footer>
      </div>
    </AppShell>
  )
}

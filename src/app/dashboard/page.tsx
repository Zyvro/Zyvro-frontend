"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Check, Copy, Download, ExternalLink, Film, ImageIcon, Loader2, Trash2 } from "lucide-react"
import { AppShell } from "@/components/AppShell"
import type { Shot } from "@/lib/api"
import { useDeleteShot, useMe, useShots } from "@/lib/hooks"
import { cn } from "@/lib/utils"

// L'historique des captures.
//
// Depuis le 21/11/2026 le site ne sert plus qu'à deux choses : télécharger
// Zyvro Studio, et retrouver ce qu'on a publié depuis son icône de capture.
// Workflows, chat, providers et la boutique (hors plugins) sont partis ; cette
// page a pris la place du tableau de bord des workflows, à la même adresse,
// parce que c'est là que la connexion mène.
//
// Rien n'est tenu en base : la liste est le dossier du compte côté serveur, et
// une capture en sort d'elle-même au bout de trente jours.

// Mount-time navigation without useEffect: the callback ref fires once the
// (real, visible) redirect node commits, which is when we push to /login.
function AuthRedirect() {
  const router = useRouter()
  return (
    <div
      ref={(node) => {
        if (node) router.push("/login")
      }}
      className="flex min-h-screen items-center justify-center text-muted-foreground"
    >
      Redirecting…
    </div>
  )
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

function daysLeft(expiresAt: string): string {
  const ms = Date.parse(expiresAt) - Date.now()
  const days = Math.floor(ms / (24 * 3600 * 1000))
  if (days >= 2) return `${days} days left`
  const hours = Math.max(0, Math.floor(ms / (3600 * 1000)))
  return hours >= 1 ? `${hours} h left` : "expires soon"
}

function dayLabel(iso: string): string {
  const d = new Date(iso)
  const today = new Date()
  const yesterday = new Date(today.getTime() - 24 * 3600 * 1000)
  if (d.toDateString() === today.toDateString()) return "Today"
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
  return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })
}

// Les captures groupées par jour, dans l'ordre où le serveur les donne (les
// plus récentes d'abord).
function byDay(shots: Shot[]): { label: string; shots: Shot[] }[] {
  const groups: { label: string; shots: Shot[] }[] = []
  for (const shot of shots) {
    const label = dayLabel(shot.created_at)
    const last = groups[groups.length - 1]
    if (last?.label === label) last.shots.push(shot)
    else groups.push({ label, shots: [shot] })
  }
  return groups
}

function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      className="rounded-md p-1.5 text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
      title="Copy link"
      onClick={() => {
        void navigator.clipboard.writeText(url).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        })
      }}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
    </button>
  )
}

function ShotCard({ shot }: { shot: Shot }) {
  const remove = useDeleteShot()
  const [confirming, setConfirming] = useState(false)
  const time = new Date(shot.created_at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  const downloadUrl = shot.url + (shot.url.includes("?") ? "&" : "?") + "download=1"

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-card">
      <a href={shot.url} target="_blank" rel="noreferrer" className="relative block aspect-video bg-black/40">
        {shot.kind === "video" ? (
          // preload=metadata : la première image sert de vignette sans
          // télécharger le clip entier pour chaque carte.
          <video src={shot.url} preload="metadata" muted playsInline controls className="h-full w-full object-contain" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shot.url} alt="" loading="lazy" className="h-full w-full object-contain" />
        )}
      </a>
      <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] px-3 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm">
            {shot.kind === "video" ? <Film className="h-3.5 w-3.5 text-muted-foreground" /> : <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" />}
            <span>{time}</span>
            <span className="text-xs text-muted-foreground">· {formatBytes(shot.size)}</span>
          </div>
          <div className="text-[11px] text-muted-foreground">{daysLeft(shot.expires_at)}</div>
        </div>
        <div className="flex shrink-0 items-center">
          <CopyLink url={shot.url} />
          <a className="rounded-md p-1.5 text-muted-foreground hover:bg-white/[0.06] hover:text-foreground" href={downloadUrl} title="Download">
            <Download className="h-4 w-4" />
          </a>
          {shot.gif_url && (
            <a
              className="rounded-md px-1.5 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
              href={shot.gif_url}
              title={`Download as GIF (${formatBytes(shot.gif_size ?? 0)})`}
            >
              GIF
            </a>
          )}
          <a className="rounded-md p-1.5 text-muted-foreground hover:bg-white/[0.06] hover:text-foreground" href={shot.url} target="_blank" rel="noreferrer" title="Open">
            <ExternalLink className="h-4 w-4" />
          </a>
          {confirming ? (
            <span className="ml-1 flex items-center gap-1 text-[11px]">
              <button
                className="rounded-md bg-destructive/20 px-2 py-1 text-destructive hover:bg-destructive/30"
                disabled={remove.isPending}
                onClick={() => remove.mutate(shot.id, { onSettled: () => setConfirming(false) })}
              >
                {remove.isPending ? <Loader2 className="h-3 w-3 zy-spin" /> : "Delete"}
              </button>
              <button className="px-1 text-muted-foreground hover:text-foreground" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </span>
          ) : (
            <button
              className="rounded-md p-1.5 text-muted-foreground hover:bg-white/[0.06] hover:text-destructive"
              title="Delete — the link stops working"
              onClick={() => setConfirming(true)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default function CapturesPage() {
  const { data: me, isLoading: meLoading } = useMe()
  const shots = useShots()
  const [filter, setFilter] = useState<"all" | "image" | "video">("all")

  const authenticated = meLoading || me
  if (!authenticated) {
    return <AuthRedirect />
  }

  const all = shots.data?.captures ?? []
  const visible = filter === "all" ? all : all.filter((s) => s.kind === filter)
  const used = shots.data?.used_bytes ?? 0
  const capacity = shots.data?.capacity_bytes ?? 0

  return (
    <AppShell wide>
      <div className="space-y-8">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Captures</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Screenshots and recordings you published from Zyvro Studio. Each one stays online for{" "}
              {shots.data?.lifetime_days ?? 30} days, then it is deleted.
            </p>
          </div>
          {capacity > 0 && (
            <div className="w-56 text-right text-xs text-muted-foreground">
              {formatBytes(used)} of {formatBytes(capacity)}
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (used / capacity) * 100)}%` }} />
              </div>
            </div>
          )}
        </section>

        {all.length > 0 && (
          <div className="flex rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5 w-fit">
            {(["all", "image", "video"] as const).map((value) => (
              <button
                key={value}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm",
                  filter === value ? "bg-white/[0.09] text-foreground" : "text-muted-foreground"
                )}
                onClick={() => setFilter(value)}
              >
                {value === "all" ? `All (${all.length})` : value === "image" ? "Screenshots" : "Videos"}
              </button>
            ))}
          </div>
        )}

        {shots.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 zy-spin" /> Loading
          </p>
        ) : shots.isError ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {(shots.error as Error).message}
          </p>
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 p-12 text-center">
            <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              {all.length === 0
                ? "Nothing published yet. Use the Zyvro icon in your menu bar to capture the screen, then Publish."
                : "No capture of that kind."}
            </p>
            {all.length === 0 && (
              <Link href="/download" className="mt-4 inline-flex text-sm text-primary hover:underline">
                Download Zyvro Studio
              </Link>
            )}
          </div>
        ) : (
          byDay(visible).map((group) => (
            <section key={group.label} className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground">{group.label}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.shots.map((shot) => (
                  <ShotCard key={shot.id} shot={shot} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </AppShell>
  )
}

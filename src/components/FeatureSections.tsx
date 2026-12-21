import Link from "next/link"
import {
  ArrowRight,
  Camera,
  Code2,
  Layers,
  MousePointerClick,
  RadioTower,
  Sparkles,
} from "lucide-react"
import { GithubMark } from "@/components/brand/icons"
import { ModeShowcase } from "@/components/ModeShowcase"
import { PILL_OUTLINE, PILL_PRIMARY, PILL_LARGE } from "@/components/ui/cta"
import { SOURCE_URL } from "@/lib/releases"
import { cn } from "@/lib/utils"

// Ce que fait le produit, montré plutôt que listé.
//
// Refait le 21/12/2026. La page de septembre montrait onze sections — le
// canvas, la palette des nœuds, les modèles locaux, la complétion, la
// recherche, git, les devtools… — prises sur une version de Studio qui
// n'existe plus : les workflows en sont partis en octobre, la colonne de chat
// est devenue « Shell + Agents ». Jeremy : « supprimer les parties […] faire
// de nouvelles captures car c'est plus du tout pareil ».
//
// Donc six arguments, les siens, en une grille qu'on lit d'un regard ; puis
// les deux dispositions de la fenêtre ; puis seulement ce qui mérite une image
// à soi : le navigateur, le pilotage à distance, la capture. Tout le reste
// (éditeur, git, recherche) est ce qu'on attend d'un environnement de
// développement, et le dire ne convainc personne.
//
// Les captures viennent d'une vraie session : trois projets ouverts, claude et
// codex lancés sur une question en lecture seule. Le navigateur intégré est un
// <webview>, que la capture de la page hôte ne voit pas : son image est prise
// à part et posée à sa place.

const ARGUMENTS: { icon: React.ComponentType<{ className?: string }>; title: string; body: string }[] = [
  {
    icon: GithubIcon,
    title: "Open source",
    body: "Every line is on GitHub. Fork it, change the editor, ship your own version — nothing is hidden behind a build step.",
  },
  {
    icon: Layers,
    title: "No layer on top",
    body: "Each agent is its own CLI in its own interface, signed in with your own subscription. Zyvro passes it flags; it never wraps it.",
  },
  {
    icon: Sparkles,
    title: "Simple",
    body: "Open a folder, pick an agent, type. No key to paste, no config file to learn, no account needed to start.",
  },
  {
    icon: Code2,
    title: "Every project, one window",
    body: "Projects open as tabs, each with its files, shells and agents. Switching from one to the other stops nothing.",
  },
  {
    icon: RadioTower,
    title: "Driven from elsewhere",
    body: "From any MCP client or from Home Assistant: open a project, start an agent, send it a prompt, read what it answered.",
  },
  {
    icon: Camera,
    title: "Captures, kept 30 days",
    body: "Click the camera, then a panel. Share uploads it and copies a link, stored free for thirty days.",
  },
]

// La marque GitHub dans la forme d'une icône lucide : la grille les affiche
// toutes de la même façon.
function GithubIcon({ className }: { className?: string }) {
  return <GithubMark className={className} />
}

type Feature = {
  eyebrow: string
  title: string
  body: string
  shot: { src: string; alt: string; width: number; height: number }
  /** Une capture prise serrée sur un dialogue : l'agrandir la rend molle.
   *  Elle reste à sa densité et se centre. */
  narrow?: boolean
  /** L'image à droite plutôt qu'à gauche. */
  flip?: boolean
  /** Toute la largeur, titre au-dessus : une fenêtre entière ne se lit pas
   *  en demi-page. */
  wide?: boolean
}

const BROWSER: Feature = {
  eyebrow: "The browser",
  title: "A browser your agents can drive.",
  body:
    "A Chromium page inside the window, in a session of its own. An agent opens it, reads it, clicks, types and " +
    "takes a picture of what it did — in view, or headless while you keep working. Import your sign-ins from " +
    "Chrome, Brave or Arc, or a password export: the agent can log in where you are, and never sees a password.",
  shot: {
    src: "/shots/browser.webp",
    alt: "A GitHub page open in Studio's own browser, listed in the sidebar, with a codex session beside it",
    width: 2160,
    height: 1350,
  },
  wide: true,
}

const CAPTURE: Feature = {
  eyebrow: "Screenshots",
  title: "Show someone what you are looking at.",
  body:
    "Click the camera, then the panel you mean: the app knows where its panels are, so the image stops on their " +
    "edges. Download keeps it on this machine. Share uploads it to your Zyvro account and copies a link — free, " +
    "kept for thirty days, and listed on zyv.ro where you can delete it sooner.",
  shot: {
    src: "/shots/capture.webp",
    alt: "The capture dialog: a codex session cropped to its panel, with Download and Share a link",
    width: 1200,
    height: 1300,
  },
  narrow: true,
  flip: true,
}

// Ce que Home Assistant et un client MCP peuvent demander, par groupe. Les mots
// sont ceux des actions elles-mêmes (Zyvro-desktop, src/shared/homeassistant.ts),
// pas une liste rêvée.
const REMOTE: { label: string; actions: string[] }[] = [
  { label: "Projects", actions: ["list", "open a recent one"] },
  { label: "Agents", actions: ["start", "resume by session id", "prompt", "read", "stop"] },
  { label: "Browser", actions: ["open", "read", "click", "type", "scroll", "log in", "screenshot"] },
]

function Shot({ feature, cap }: { feature: Feature; cap?: boolean }) {
  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-primary/15 blur-[60px]"
        aria-hidden="true"
      />
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-white/[0.09] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-inset ring-white/[0.04]",
          cap && !feature.narrow && "max-h-[460px]",
          feature.narrow && "mx-auto max-w-full"
        )}
        // Rendue à la moitié de ses pixels, donc à la densité où elle a été
        // prise (écran Retina) : plus large, le texte devient mou.
        style={feature.narrow ? { width: feature.shot.width / 2 } : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={feature.shot.src}
          alt={feature.shot.alt}
          width={feature.shot.width}
          height={feature.shot.height}
          loading="lazy"
          className="block w-full"
        />
      </div>
    </div>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/90">{children}</p>
}

function WideSection({ feature }: { feature: Feature }) {
  return (
    <section className="mx-auto max-w-6xl px-6 text-center">
      <Eyebrow>{feature.eyebrow}</Eyebrow>
      <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight sm:text-[2.75rem]">
        {feature.title}
      </h2>
      <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{feature.body}</p>
      <div className="mt-12">
        <Shot feature={feature} />
      </div>
    </section>
  )
}

function SplitSection({ feature, children }: { feature: Feature; children?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-6">
      <div
        className={cn(
          "grid items-center gap-10 lg:grid-cols-2 lg:gap-16",
          // En pile, l'image reste sous le texte : sur un téléphone, l'ordre
          // de lecture est le seul ordre qui existe.
          feature.flip && "lg:[&>*:first-child]:order-2"
        )}
      >
        <div>
          <Eyebrow>{feature.eyebrow}</Eyebrow>
          <h2 className="mt-4 text-2xl font-semibold leading-[1.15] tracking-tight sm:text-[2rem]">{feature.title}</h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{feature.body}</p>
          {children}
        </div>
        <Shot feature={feature} cap />
      </div>
    </section>
  )
}

export function FeatureSections() {
  return (
    <div className="space-y-28 py-8 sm:space-y-36">
      {/* Les six arguments, d'un regard. Sans image : ce sont des promesses,
          et chacune est tenue par une section plus bas ou par le dépôt. */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ARGUMENTS.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-xl border border-white/[0.08] bg-card p-5 transition-colors hover:border-white/15"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <h3 className="mt-4 text-[15px] font-semibold">{title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <ModeShowcase />

      <WideSection feature={BROWSER} />

      {/* Le pilotage à distance n'a pas de bonne capture : ce qu'on y voit est
          l'interface d'un autre logiciel. On montre plutôt ce qu'il permet,
          action par action. */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>Remote control</Eyebrow>
            <h2 className="mt-4 text-2xl font-semibold leading-[1.15] tracking-tight sm:text-[2rem]">
              Ask from the couch. It runs on your computer.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              Studio connects to your Home Assistant when you decide to, over its own sign-in — its assistant can
              then open a project, start an agent and read you what it found, even from outside the house. Every shell also
              hands its MCP servers to any client, so another agent can drive Studio&apos;s browser the same way.
              A permission request is never answered from afar: that stays at the keyboard.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.09] bg-card p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <MousePointerClick className="h-3.5 w-3.5" />
              What Home Assistant and MCP clients can ask for
            </div>
            <div className="mt-5 space-y-5">
              {REMOTE.map((group) => (
                <div key={group.label}>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {group.label}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.actions.map((a) => (
                      <span
                        key={a}
                        className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-mono text-[12px] text-foreground/90"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SplitSection feature={CAPTURE}>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Your captures <ArrowRight className="h-4 w-4" />
        </Link>
      </SplitSection>

      {/* La fin de page reprend le premier argument, avec ses deux portes. */}
      <section className="mx-auto max-w-3xl px-6 pb-24 text-center">
        <Eyebrow>Open source</Eyebrow>
        <h2 className="mx-auto mt-4 text-3xl font-semibold leading-[1.12] tracking-tight sm:text-[2.75rem]">
          Make it yours.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          The app, its engine and this site are public repositories. Use the build, or fork the editor and make the
          version that fits the way you work.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
          <Link href="/download" className={cn(PILL_PRIMARY, PILL_LARGE, "w-full sm:w-auto")}>
            Download desktop
          </Link>
          <a href={SOURCE_URL} className={cn(PILL_OUTLINE, PILL_LARGE, "w-full sm:w-auto")}>
            <GithubMark className="h-[17px] w-[17px]" />
            Source on GitHub
          </a>
        </div>
      </section>
    </div>
  )
}

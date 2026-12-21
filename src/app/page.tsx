import type { Metadata } from "next"
import Link from "next/link"
import { AppleMark, GithubMark, WindowsMark } from "@/components/brand/icons"
import { FeatureSections } from "@/components/FeatureSections"
import { NAV_LINK, PILL_LARGE, PILL_MUTED, PILL_OUTLINE, PILL_PRIMARY } from "@/components/ui/cta"
import { SOURCE_URL } from "@/lib/releases"
import { pageSeo, SITE_CATEGORY, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/seo"
import { cn } from "@/lib/utils"

export const metadata: Metadata = pageSeo({
  // La catégorie, pas le slogan : c'est le titre de l'onglet et la ligne bleue
  // d'un résultat de recherche, donc la même seconde que le héros.
  title: `${SITE_NAME} — ${SITE_CATEGORY}`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
})

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-full.png" alt="Zyvro" className="hidden h-7 w-auto sm:block" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-icon.png" alt="Zyvro" className="h-8 w-8 rounded-lg sm:hidden" />
          </Link>
          {/* Un seul bouton dans cette barre. « Desktop » et « Log in » sont
              des liens : les encadrer en faisait trois boutons de rangs
              différents collés les uns aux autres, ce qui n'est plus une
              hiérarchie. */}
          <nav className="flex items-center gap-2">
            <Link href="/store" className={cn(NAV_LINK, "hidden sm:inline-flex")}>
              Plugins
            </Link>
            <Link href="/login" className={cn(PILL_MUTED, "hidden sm:inline-flex")}>
              Log in
            </Link>
            <Link href="/download" className={PILL_PRIMARY}>
              Download
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)",
          }}
        />
        <div className="pointer-events-none absolute left-1/2 top-[-10rem] -z-10 h-[28rem] w-[48rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />

        {/* Le héros dit ce que c'est, en une seconde.

            Repris le 21/12/2026, à la demande de Jeremy : « rename en ADE,
            c'est plus trop un IDE ». Le titre d'avant — « An IDE built around
            the agent » — décrivait l'outil de septembre, quand le canvas de
            workflows en était le centre et que l'éditeur l'entourait. Les
            workflows sont partis de Studio en octobre ; ce qui reste, c'est
            une fenêtre où tournent les agents qu'on utilise déjà.

            Les arguments sont les siens, dans son ordre : open source (chacun
            peut faire sa version), compatible avec les harnais les plus
            utilisés sans surcouche, d'une grande simplicité, plusieurs projets
            dans la même fenêtre, pilotable par MCP ou Home Assistant, et l'outil
            de capture avec 30 jours de stockage gratuit. Le titre porte les
            deux premiers ; la grille juste dessous porte les six.

            Le gros logo à slogan reste en tête, à la demande de Jeremy (18/09) :
            c'est sa marque, et le titre en texte qui suit lui donne son sens. */}
        <section className="mx-auto max-w-4xl px-6 pb-16 pt-24 text-center">
          <span className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            ADE · Agent Development Environment
          </span>
          <div className="mt-10 flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-full-with-slogan.png"
              alt={`${SITE_NAME} — ${SITE_TAGLINE}`}
              className="w-full max-w-xl drop-shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
            />
          </div>
          <h1 className="mx-auto mt-8 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            The agents you already use, in one window.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Claude Code, Codex, Gemini, Copilot, Qwen and sixteen more run{" "}
            <em className="not-italic text-foreground">exactly as they are</em> — their own interface, your own
            subscription, nothing layered on top. Every project side by side, and the whole thing open source.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
            {/* La plateforme est nommée dans le bouton : « macOS and Windows ·
                free » en gris sous les boutons était une note de bas de page
                pour une information qui décide du clic. */}
            <Link href="/download" className={cn(PILL_PRIMARY, PILL_LARGE, "w-full sm:w-auto")}>
              {/* Les deux marques comme un seul signe : un filet les sépare
                  au lieu d'un blanc, sinon on lit deux icônes hésitantes
                  plutôt que « les deux plateformes ». */}
              <span className="flex items-center gap-1.5">
                <AppleMark className="h-[17px] w-[17px]" />
                <span className="h-3.5 w-px bg-current opacity-25" />
                <WindowsMark className="h-[17px] w-[17px]" />
              </span>
              Download desktop
            </Link>
            {/* Le second argument a son bouton : « open source » qu'on ne peut
                pas ouvrir d'un clic est une affirmation, pas un argument. */}
            <a href={SOURCE_URL} className={cn(PILL_OUTLINE, PILL_LARGE, "w-full sm:w-auto")}>
              <GithubMark className="h-[17px] w-[17px]" />
              Source on GitHub
            </a>
          </div>
        </section>

        <FeatureSections />
      </main>

      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-muted-foreground">
        Free and open source. Your agents, your subscriptions, your machine.
      </footer>
    </div>
  )
}

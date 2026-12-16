import {
  type CSSProperties,
  type KeyboardEventHandler,
  type PointerEventHandler,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Link2,
  Maximize2,
  Network,
  PackageCheck,
  Tag,
  UserRound,
  X,
} from "lucide-react"
import { Analytics } from "@vercel/analytics/react"
import DOMPurify from "dompurify"
import { marked } from "marked"

type PageId = "home" | "about" | "projects" | "work" | "contact"

const pages: { id: PageId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
]

type Project = {
  slug: string
  number: string
  title: string
  type: string
  year: string
  featured: boolean
  images: string[]
  role?: string
  client?: string
  tags?: string[]
  deliverables?: string[]
  description?: string
}

type WorkItem = {
  slug: string
  title: string
  year: string
  media: string[]
  order?: number | null
  description?: string
}

type HomePortfolioItem =
  | { kind: "project"; project: Project }
  | { kind: "work"; item: WorkItem }

type HeroImage = { source: string; caption: string }

type HeroMarqueeCard = {
  id: number
  image: HeroImage
  x: number
}

type SiteSettings = {
  siteTitle: string
  homeEyebrow: string
  heroHeading: string
  heroDescription: string
  aboutHeading: string
  aboutBio: string
  aboutExperience: string
  skills: string[]
  contactHeading: string
  email: string
  socials: { label: string; url: string; description: string; image: string }[]
  footerNote: string
  copyrightYear: string
}

type Post = {
  slug: string
  title: string
  date: string
  excerpt: string
  body: string
  published: boolean
}

const defaultSettings: SiteSettings = {
  siteTitle: "itghostlan",
  homeEyebrow: "Welcome · itsghostlan",
  heroHeading: "Welcome to my suite",
  heroDescription:
    "I'm an independent artist, graphic designer and occasional animator. Thanks for checking out my portfolio. Below are some things I've done.",
  aboutHeading: "Design should feel inevitable, never obvious.",
  aboutBio:
    "I’m itsghostlan, an independent designer working across identity, digital, and art direction. My practice is built on curiosity, clarity, and a healthy respect for the strange.",
  aboutExperience:
    "Previously at Studio North. Currently collaborating with founders, artists, and teams who care about making things with a point of view.",
  skills: ["Strategy", "Art direction", "Digital design", "Identity"],
  contactHeading: "Find me at these places",
  email: "",
  socials: [
    {
      label: "YouTube",
      url: "https://www.youtube.com/@itsGhostLan",
      description: "Check out my occasional gaming videos over here.",
      image: "/images/youtube-channel-avatar.jpg",
    },
    {
      label: "TikTok",
      url: "https://www.tiktok.com/@itsghostlan",
      description: "Similar to my YouTube, just short-form clips or other funny things.",
      image: "/images/tiktok-profile-avatar.jpg",
    },
    {
      label: "Instagram",
      url: "https://www.instagram.com/dylanisalweg/",
      description: "My main Instagram, expect this to be updated later.",
      image: "/images/instagram-profile-avatar.jpg",
    },
  ],
  footerNote: "Independent since 2021",
  copyrightYear: "2025",
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function contentOrEmpty(value: string): string {
  return value.trim() || "No content yet."
}

function SocialIcon({ label }: { label: string }) {
  const platform = label.trim().toLowerCase()
  if (platform.includes("instagram")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (platform.includes("linkedin")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M6 9v9" />
        <circle cx="6" cy="5.5" r="1" fill="currentColor" stroke="none" />
        <path d="M10 18v-9m0 4c0-2.3 1.2-4 3.3-4s3.2 1.3 3.2 3.7V18" />
      </svg>
    )
  }
  if (platform.includes("are.na") || platform.includes("arena")) {
    return <Network aria-hidden="true" />
  }
  return <Link2 aria-hidden="true" />
}

function isVideoFile(source: string): boolean {
  const pathname = source.split(/[?#]/, 1)[0].toLowerCase()
  return /\.(mp4|webm|mov|m4v|ogv)$/.test(pathname)
}

function isImageFile(source: string): boolean {
  const pathname = source.split(/[?#]/, 1)[0].toLowerCase()
  return (
    /^data:image\//i.test(source) ||
    /\.(avif|bmp|gif|jpe?g|png|svg|tiff?|webp)$/.test(pathname)
  )
}

function MediaPreview({
  source,
  alt,
  className,
}: {
  source: string
  alt: string
  className?: string
}) {
  return isVideoFile(source) ? (
    <video
      className={className}
      src={source}
      aria-label={alt}
      controls
      playsInline
      preload="metadata"
    />
  ) : (
    <img className={className} src={source} alt={alt} />
  )
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function Markdown({
  text,
  className = "markdown-content",
}: {
  text: string
  className?: string
}) {
  if (!text.trim()) return null
  const html = marked.parse(text, { async: false }) as string
  const sanitizedHtml = DOMPurify.sanitize(html)
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  )
}

function parseSiteSettings(value: unknown): SiteSettings | null {
  if (!isRecord(value)) return null
  const skills = Array.isArray(value.skills) ? value.skills : []
  const socials = Array.isArray(value.socials) ? value.socials : []
  return {
    siteTitle: asString(value.siteTitle),
    homeEyebrow: asString(value.homeEyebrow),
    heroHeading: asString(value.heroHeading),
    heroDescription: asString(value.heroDescription),
    aboutHeading: asString(value.aboutHeading),
    aboutBio: asString(value.aboutBio),
    aboutExperience: asString(value.aboutExperience),
    skills: skills.filter((skill): skill is string => typeof skill === "string"),
    contactHeading: asString(value.contactHeading),
    email: asString(value.email),
    socials: socials.filter(isRecord).map((social) => ({
      label: asString(social.label),
      url: asString(social.url),
      description: asString(social.description),
      image: asString(social.image),
    })),
    footerNote: asString(value.footerNote),
    copyrightYear: asString(value.copyrightYear),
  }
}

function parseProject(value: unknown): Project | null {
  if (!isRecord(value)) return null
  const images = Array.isArray(value.images) ? value.images : []
  const tags = Array.isArray(value.tags) ? value.tags : []
  const deliverables = Array.isArray(value.deliverables)
    ? value.deliverables
    : []
  return {
    slug: asString(value.slug),
    number: asString(value.number),
    title: asString(value.title),
    type: asString(value.type),
    year: asString(value.year),
    featured: value.featured === true,
    images: images.filter((image): image is string => typeof image === "string"),
    role: asString(value.role),
    client: asString(value.client),
    tags: tags.filter((tag): tag is string => typeof tag === "string"),
    deliverables: deliverables.filter(
      (deliverable): deliverable is string => typeof deliverable === "string",
    ),
    description: asString(value.description),
  }
}

function parseWorkItem(value: unknown): WorkItem | null {
  if (!isRecord(value)) return null
  const media = Array.isArray(value.media) ? value.media : []
  return {
    slug: asString(value.slug),
    title: asString(value.title),
    year: asString(value.year),
    media: media.filter((file): file is string => typeof file === "string"),
    description: asString(value.description),
    order:
      typeof value.order === "number" || value.order === null
        ? value.order
        : undefined,
  }
}

function parsePost(value: unknown): Post | null {
  if (!isRecord(value)) return null
  return {
    slug: asString(value.slug),
    title: asString(value.title),
    date: asString(value.date),
    excerpt: asString(value.excerpt),
    body: asString(value.body),
    published: value.published === true,
  }
}

const needleAngles: Record<PageId, number> = {
  home: 14,
  about: 22,
  projects: 30,
  work: 38,
  contact: 46,
}

function ArrowIcon() {
  return <ArrowRight aria-hidden="true" />
}

type VinylProps = {
  spin: number
  page: PageId
  dragRotation: number
  isDragging: boolean
  activePageIndex: number
  onPointerDown: PointerEventHandler<HTMLDivElement>
  onPointerMove: PointerEventHandler<HTMLDivElement>
  onPointerUp: PointerEventHandler<HTMLDivElement>
  onKeyDown: KeyboardEventHandler<HTMLDivElement>
  onWheelNavigate: (deltaY: number) => void
}

function Vinyl({
  spin,
  page,
  dragRotation,
  isDragging,
  activePageIndex,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyDown,
  onWheelNavigate,
}: VinylProps) {
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      event.stopPropagation()
      onWheelNavigate(event.deltaY)
    }

    stage.addEventListener("wheel", handleWheel, { passive: false })
    return () => stage.removeEventListener("wheel", handleWheel)
  }, [onWheelNavigate])

  return (
    <div
      ref={stageRef}
      className={`vinyl-stage ${isDragging ? "is-dragging" : ""}`}
      role="slider"
      tabIndex={0}
      aria-label="Drag or swipe the vinyl to choose a page"
      aria-valuemin={0}
      aria-valuemax={pages.length - 1}
      aria-valuenow={activePageIndex}
      aria-valuetext={pages[activePageIndex].label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
    >
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div
        className="vinyl"
        style={{ transform: `rotate(${spin * 165 + dragRotation}deg)` }}
      >
        <div className="grooves" />
        <div className="vinyl-shine" />
        <div className="label">
          <img
            className="vinyl-logo"
            src="/images/uploads/main-logo.svg"
            alt=""
            aria-hidden="true"
          />
        </div>
        <div className="spindle" />
      </div>
      <div className="needle">
        <div className="needle-pivot" />
        <div
          className="needle-arm"
          style={{ transform: `rotate(${needleAngles[page]}deg)` }}
        />
        <div
          className="needle-head"
          style={{ transform: `rotate(${needleAngles[page]}deg)` }}
        />
      </div>
    </div>
  )
}

function ScrollProgressButton() {
  const [progress, setProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [bottomOffset, setBottomOffset] = useState(18)

  useEffect(() => {
    const updateProgress = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const nextProgress =
        scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0
      const footer = document.querySelector("footer")
      const footerTop = footer?.getBoundingClientRect().top
      const footerIsEnteringViewport =
        typeof footerTop === "number" &&
        footerTop < window.innerHeight &&
        footerTop > 62
      const nextBottomOffset =
        footerIsEnteringViewport
          ? Math.max(18, window.innerHeight - footerTop + 18)
          : 18
      setProgress(Math.max(0, Math.min(100, nextProgress)))
      setIsVisible(
        window.scrollY > 180 &&
          (typeof footerTop !== "number" ||
            footerTop > 62 ||
            footerTop >= window.innerHeight),
      )
      setBottomOffset(nextBottomOffset)
    }

    updateProgress()
    window.addEventListener("scroll", updateProgress, { passive: true })
    window.addEventListener("resize", updateProgress)
    return () => {
      window.removeEventListener("scroll", updateProgress)
      window.removeEventListener("resize", updateProgress)
    }
  }, [])

  return (
    <button
      className={`scroll-progress ${isVisible ? "is-visible" : ""}`}
      style={{ bottom: `${bottomOffset}px` }}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={`Back to top, ${Math.round(progress)}% down the page`}
    >
      <span className="scroll-progress-label">Back to top</span>
      <span className="scroll-progress-ring" aria-hidden="true">
        <svg viewBox="0 0 56 56">
          <circle className="scroll-progress-track" cx="28" cy="28" r="24" />
          <circle
            className="scroll-progress-value"
            cx="28"
            cy="28"
            r="24"
            pathLength="100"
            style={{ strokeDashoffset: 100 - progress }}
          />
        </svg>
        <ArrowUp className="scroll-progress-arrow" aria-hidden="true" />
      </span>
    </button>
  )
}

function ProjectDetailPage({
  project,
  projects,
  settings,
  onBack,
}: {
  project: Project
  projects: Project[]
  settings: SiteSettings
  onBack: () => void
}) {
  const media = project.images.map((source) => ({
    src: source,
    alt: project.title || "Project image",
  }))
  const displayMedia = media.length > 0 ? media : [{ src: "", alt: "" }]
  const [activeMedia, setActiveMedia] = useState(0)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  const moveMedia = (direction: number) => {
    if (media.length < 2) return
    setActiveMedia(
      (current) => (current + direction + media.length) % media.length,
    )
  }

  useEffect(() => {
    if (!isLightboxOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsLightboxOpen(false)
      if (event.key === "ArrowLeft") moveMedia(-1)
      if (event.key === "ArrowRight") moveMedia(1)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isLightboxOpen])

  return (
    <main className="project-detail-shell">
      <header className="project-detail-nav">
        <button className="project-detail-brand" onClick={onBack}>
          {contentOrEmpty(settings.siteTitle)}
        </button>
        <button className="project-back" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          All projects
        </button>
      </header>

      <article className="project-page">
        <header className="project-page-header">
          <div>
            <h1>{contentOrEmpty(project.title)}</h1>
          </div>
          <div className="project-facts">
            <div>
              <span>
                <UserRound aria-hidden="true" />
                Role
              </span>
            <strong>{contentOrEmpty(project.role ?? "")}</strong>
            </div>
            <div>
              <span>
                <Building2 aria-hidden="true" />
                Client
              </span>
            <strong>{contentOrEmpty(project.client ?? "")}</strong>
            </div>
            <div>
              <span>
                <CalendarDays aria-hidden="true" />
                Year
              </span>
              <strong>{contentOrEmpty(project.year)}</strong>
            </div>
          </div>
        </header>

        <section className="project-carousel" aria-label="Project media">
          <div className="project-carousel-stage">
            <button
              className="project-carousel-main"
              onClick={() => setIsLightboxOpen(true)}
              aria-label="Enlarge current image"
            >
              {displayMedia[activeMedia]?.src ? (
                <MediaPreview
                  key={displayMedia[activeMedia].src}
                  source={displayMedia[activeMedia].src}
                  alt={displayMedia[activeMedia].alt}
                />
              ) : (
                <span className="empty-content">No content yet.</span>
              )}
              <span>
                <Maximize2 aria-hidden="true" />
                Click to enlarge
              </span>
            </button>
            <button
              className="carousel-arrow carousel-arrow-left"
              onClick={() => moveMedia(-1)}
              aria-label="Previous image"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              className="carousel-arrow carousel-arrow-right"
              onClick={() => moveMedia(1)}
              aria-label="Next image"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
          <div className="project-carousel-footer">
            <div className="carousel-thumbnails">
              {displayMedia.map((item, index) => (
                <button
                  className={activeMedia === index ? "active" : ""}
                  key={item.src}
                  onClick={() => setActiveMedia(index)}
                  aria-label={`View image ${index + 1}`}
                >
                  {item.src ? <img src={item.src} alt="" /> : <span />}
                </button>
              ))}
            </div>
            <span>
              {String(activeMedia + 1).padStart(2, "0")} /{" "}
              {String(media.length).padStart(2, "0")}
            </span>
          </div>
        </section>

        {project.description?.trim() && (
          <section className="project-description" aria-label="Project description">
            <Markdown text={project.description} />
          </section>
        )}

        <div className="project-page-footer">
          <div>
            <p className="eyebrow detail-heading">
              <Tag aria-hidden="true" />
              Tags
            </p>
            <div className="detail-tags">
              {project.tags?.length ? (
                project.tags.map((tag) => <span key={tag}>{tag}</span>)
              ) : (
                <span className="empty-content">No content yet.</span>
              )}
            </div>
          </div>
          <div>
            <p className="eyebrow detail-heading">
              <PackageCheck aria-hidden="true" />
              Deliverables
            </p>
            {project.deliverables?.length ? (
              <ul>
                {project.deliverables.map((deliverable) => (
                  <li key={deliverable}>{deliverable}</li>
                ))}
              </ul>
            ) : (
              <p className="empty-content">No content yet.</p>
            )}
          </div>
        </div>
      </article>

      {isLightboxOpen && (
        <div
          className="project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged project image"
        >
          <button
            className="lightbox-close"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close enlarged image"
          >
            <X aria-hidden="true" />
            Close
          </button>
          <button
            onClick={() => moveMedia(-1)}
            aria-label="Previous enlarged image"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          {displayMedia[activeMedia]?.src ? (
            <MediaPreview
              source={displayMedia[activeMedia].src}
              alt={displayMedia[activeMedia].alt}
            />
          ) : (
            <span className="empty-content">No content yet.</span>
          )}
          <button onClick={() => moveMedia(1)} aria-label="Next enlarged image">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
      <footer>
        <p>{contentOrEmpty(settings.footerNote)}</p>
        <p className="now-playing">
          <span>Now playing</span>
          {contentOrEmpty(project.title)}
        </p>
        <div className="footer-meta">
          <p>© {contentOrEmpty(settings.copyrightYear)}</p>
          <a
            className="footer-admin"
            href="./admin/"
            aria-label="Editor CMS"
            title="Editor CMS"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.75-1.32-3.75-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 2.26 4.1 1.65.1-.72.4-1.21.7-1.49-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.41.11-2.94 0 0 .94-.3 3.06 1.14a10.64 10.64 0 0 1 5.57 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.66.11 2.94.72.78 1.15 1.77 1.15 2.99 0 4.29-2.6 5.24-5.09 5.52.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.76.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </a>
        </div>
      </footer>
      <ScrollProgressButton />
      <Analytics />
    </main>
  )
}

function HeroMarqueeRow({
  images,
  direction,
}: {
  images: HeroImage[]
  direction: "left" | "right"
}) {
  const rowRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HeroMarqueeCard[]>([])
  const cardElements = useRef(new Map<number, HTMLElement>())
  const cardCallbacks = useRef(
    new Map<number, (element: HTMLElement | null) => void>(),
  )
  const nextId = useRef(0)
  const imagePool = useRef(images)
  const [cards, setCards] = useState<HeroMarqueeCard[]>(() => {
    if (typeof window === "undefined" || images.length === 0) return []

    const viewportWidth = window.innerWidth
    const cardWidth =
      viewportWidth <= 560
        ? Math.min(155, Math.max(112, viewportWidth * 0.3))
        : Math.min(220, Math.max(130, viewportWidth * 0.18))
    const count = Math.ceil(viewportWidth / cardWidth) + 4
    const startX = -cardWidth - Math.random() * cardWidth
    const initialCards = Array.from({ length: count }, (_, index) => ({
      id: nextId.current++,
      image: images[Math.floor(Math.random() * images.length)],
      x: startX + index * cardWidth,
    }))
    cardsRef.current = initialCards
    return initialCards
  })

  imagePool.current = images

  const setCardPosition = (element: HTMLElement, x: number) => {
    element.style.transform = `translate3d(${x}px, 0, 0)`
  }

  const getCardRef = (card: HeroMarqueeCard) => {
    let callback = cardCallbacks.current.get(card.id)
    if (!callback) {
      callback = (element) => {
        if (element) {
          cardElements.current.set(card.id, element)
          const currentCard = cardsRef.current.find(
            (item) => item.id === card.id,
          )
          setCardPosition(element, currentCard?.x ?? card.x)
        } else {
          cardElements.current.delete(card.id)
          cardCallbacks.current.delete(card.id)
        }
      }
      cardCallbacks.current.set(card.id, callback)
    }
    return callback
  }

  useLayoutEffect(() => {
    const row = rowRef.current
    if (!row) return

    let frameId = 0
    let previousFrame = 0
    let rowWidth = 0
    let cardWidth = 0
    const speed = 22

    const pickImage = (previous?: HeroImage) => {
      const pool = imagePool.current
      if (pool.length < 2 || !previous) {
        return pool[Math.floor(Math.random() * pool.length)]
      }
      const alternatives = pool.filter((image) => image.source !== previous.source)
      const candidates = alternatives.length > 0 ? alternatives : pool
      return candidates[Math.floor(Math.random() * candidates.length)]
    }

    const rebuildRow = () => {
      rowWidth = row.clientWidth
      const viewportWidth = window.innerWidth
      cardWidth =
        viewportWidth <= 560
          ? Math.min(155, Math.max(112, viewportWidth * 0.3))
          : Math.min(220, Math.max(130, viewportWidth * 0.18))
      if (rowWidth <= 0 || imagePool.current.length === 0) {
        cardsRef.current = []
        setCards([])
        return
      }

      const count = Math.ceil(rowWidth / cardWidth) + 4
      const startX = -cardWidth - Math.random() * cardWidth
      const initialCards = Array.from({ length: count }, (_, index) => ({
        id: nextId.current++,
        image: pickImage(),
        x: startX + index * cardWidth,
      }))
      cardsRef.current = initialCards
      setCards(initialCards)
      previousFrame = 0
    }

    const animate = (time: number) => {
      const elapsed = previousFrame
        ? Math.min((time - previousFrame) / 1000, 0.05)
        : 0
      previousFrame = time
      const movement = speed * elapsed * (direction === "left" ? -1 : 1)
      const movedCards = cardsRef.current.map((card) => ({
        ...card,
        x: card.x + movement,
      }))
      let recycled = false

      if (direction === "left") {
        while (movedCards.length > 0 && movedCards[0].x + cardWidth <= 0) {
          const exitedCard = movedCards.shift()!
          const lastCard = movedCards[movedCards.length - 1]
          movedCards.push({
            id: nextId.current++,
            image: pickImage(exitedCard.image),
            x: lastCard ? lastCard.x + cardWidth : rowWidth,
          })
          recycled = true
        }
      } else {
        while (
          movedCards.length > 0 &&
          movedCards[movedCards.length - 1].x >= rowWidth
        ) {
          const exitedCard = movedCards.pop()!
          const firstCard = movedCards[0]
          movedCards.unshift({
            id: nextId.current++,
            image: pickImage(exitedCard.image),
            x: firstCard ? firstCard.x - cardWidth : -cardWidth,
          })
          recycled = true
        }
      }

      cardsRef.current = movedCards
      for (const card of movedCards) {
        const element = cardElements.current.get(card.id)
        if (element) setCardPosition(element, card.x)
      }
      if (recycled) setCards(movedCards)

      frameId = window.requestAnimationFrame(animate)
    }

    rebuildRow()
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
    if (!prefersReducedMotion && imagePool.current.length > 0) {
      frameId = window.requestAnimationFrame(animate)
    }

    const resizeObserver = new ResizeObserver(rebuildRow)
    resizeObserver.observe(row)

    return () => {
      window.cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
    }
  }, [direction, images])

  return (
    <div
      className={`hero-image-row ${
        direction === "left" ? "moves-left" : "moves-right"
      }`}
      ref={rowRef}
    >
      <div className="hero-image-track">
        {cards.map((card) => (
          <figure
            className="hero-image-card"
            key={card.id}
            ref={getCardRef(card)}
          >
            <img src={card.image.source} alt="" draggable={false} />
            <figcaption>{card.image.caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState<PageId>("home")
  const [visualizerBarCount, setVisualizerBarCount] = useState(32)
  const [spin, setSpin] = useState(0)
  const [featuredImageIndex, setFeaturedImageIndex] = useState(0)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [workItems, setWorkItems] = useState<WorkItem[]>([])
  const [settings, setSettings] = useState(defaultSettings)
  const [posts, setPosts] = useState<Post[]>([])
  const [contentError, setContentError] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const [previewPageIndex, setPreviewPageIndex] = useState<number | null>(null)
  const dragStart = useRef<{
    x: number
    y: number
    index: number
    isMobile: boolean
  } | null>(null)
  const visualizerRef = useRef<HTMLDivElement>(null)
  const trackNavRef = useRef<HTMLElement>(null)
  const wheelLocked = useRef(false)
  const isHome = page === "home"
  const activePageIndex = pages.findIndex((item) => item.id === page)
  const displayedPageIndex = previewPageIndex ?? activePageIndex
  const displayedPage = pages[displayedPageIndex].id
  const featuredProject = useMemo(
    () =>
      projects.find(
        (project) =>
          project.featured && project.images.some(isImageFile),
      ) ??
      projects.find((project) => project.images.some(isImageFile)) ??
      null,
    [projects],
  )
  const featuredProjectImages = useMemo(
    () => featuredProject?.images.filter(isImageFile) ?? [],
    [featuredProject],
  )
  const featuredImageCount = featuredProjectImages.length
  const activeFeaturedImageIndex =
    featuredImageCount > 0 ? featuredImageIndex % featuredImageCount : 0
  const homePortfolioItems = useMemo<HomePortfolioItem[]>(() => {
    const remainingProjects = projects.filter(
      (project) => project.slug !== featuredProject?.slug,
    )
    const items: HomePortfolioItem[] = []
    const itemCount = Math.max(remainingProjects.length, workItems.length)

    for (let index = 0; index < itemCount; index += 1) {
      const project = remainingProjects[index]
      const workItem = workItems[index]
      if (project) items.push({ kind: "project", project })
      if (workItem) items.push({ kind: "work", item: workItem })
    }

    return items
  }, [featuredProject?.slug, projects, workItems])
  const heroImages = useMemo<HeroImage[]>(
    () => [
      ...projects.flatMap((project) =>
        project.images
          .filter((source) => source.trim())
          .map((source) => ({
            source,
            caption: project.title.trim() || "Untitled project",
          })),
      ),
      ...workItems.flatMap((item) =>
        item.media
          .filter(isImageFile)
          .map((source) => ({
            source,
            caption: item.title.trim() || "Untitled work",
          })),
      ),
    ],
    [projects, workItems],
  )

  useEffect(() => {
    setFeaturedImageIndex(0)
    if (
      !isHome ||
      featuredImageCount < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    const intervalId = window.setInterval(() => {
      setFeaturedImageIndex((index) => (index + 1) % featuredImageCount)
    }, 5000)

    return () => window.clearInterval(intervalId)
  }, [featuredImageCount, featuredProject?.slug, isHome])

  useEffect(() => {
    document.documentElement.classList.toggle("home-page-active", isHome)
    return () => document.documentElement.classList.remove("home-page-active")
  }, [isHome])

  useEffect(() => {
    const visualizer = visualizerRef.current
    if (!visualizer) return

    const updateBarCount = () => {
      const width = visualizer.getBoundingClientRect().width
      const styles = window.getComputedStyle(visualizer)
      const gap = Number.parseFloat(styles.columnGap) || 0
      const maxBarWidth =
        Number.parseFloat(
          window.getComputedStyle(visualizer.firstElementChild ?? visualizer)
            .maxWidth,
        ) || 34

      if (width > 0) {
        setVisualizerBarCount(Math.max(1, Math.ceil(width / (maxBarWidth + gap))))
      }
    }

    const observer = new ResizeObserver(updateBarCount)
    observer.observe(visualizer)
    updateBarCount()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const trackNav = trackNavRef.current
    if (!trackNav) return

    const updateLabelOpacity = () => {
      const buttons = Array.from(
        trackNav.querySelectorAll<HTMLButtonElement>("button"),
      )
      const activeButton = buttons.find((button) =>
        button.classList.contains("active"),
      )
      if (!activeButton) return

      const activeCenter =
        activeButton.getBoundingClientRect().top +
        activeButton.getBoundingClientRect().height / 2
      const distances = buttons.map((button) =>
        Math.abs(
          button.getBoundingClientRect().top +
            button.getBoundingClientRect().height / 2 -
            activeCenter,
        ),
      )
      const maxDistance = Math.max(...distances)

      buttons.forEach((button, index) => {
        const opacity =
          maxDistance === 0 ? 1 : 1 - (distances[index] / maxDistance) * 0.72
        button.style.setProperty("--label-opacity", opacity.toFixed(2))
      })
    }

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.propertyName === "transform" || event.propertyName === "font-size") {
        updateLabelOpacity()
      }
    }

    updateLabelOpacity()
    const observer = new ResizeObserver(updateLabelOpacity)
    observer.observe(trackNav)
    trackNav.addEventListener("transitionend", handleTransitionEnd)
    return () => {
      observer.disconnect()
      trackNav.removeEventListener("transitionend", handleTransitionEnd)
    }
  }, [displayedPageIndex])

  useEffect(() => {
    let cancelled = false
    const loadJson = async (path: string): Promise<unknown> => {
      const response = await fetch(`${import.meta.env.BASE_URL}content/${path}`)
      if (!response.ok) {
        throw new Error(`Could not load content/${path} (${response.status}).`)
      }
      return response.json()
    }

    const loadContent = async () => {
      const [settingsData, projectsData, workData, postsData] = await Promise.all([
        loadJson("site-settings.json"),
        loadJson("projects-index.json"),
        loadJson("work-index.json"),
        loadJson("posts.json"),
      ])
      const loadedSettings = parseSiteSettings(settingsData)
      if (!loadedSettings) {
        throw new Error("content/site-settings.json has an invalid shape.")
      }
      if (
        !isRecord(projectsData) ||
        !Array.isArray(projectsData.projects)
      ) {
        throw new Error("content/projects-index.json must contain a list of valid projects.")
      }
      if (
        !isRecord(workData) ||
        !Array.isArray(workData.work)
      ) {
        throw new Error("content/work-index.json must contain a list of valid work items.")
      }
      if (
        !isRecord(postsData) ||
        !Array.isArray(postsData.posts)
      ) {
        throw new Error("content/posts.json must contain a list of valid posts.")
      }
      const loadedProjects = projectsData.projects.map(parseProject)
      const loadedWork = workData.work.map(parseWorkItem)
      const loadedPosts = postsData.posts.map(parsePost)
      if (
        loadedProjects.some((project) => project === null) ||
        loadedWork.some((item) => item === null) ||
        loadedPosts.some((post) => post === null)
      ) {
        throw new Error("Content entries must be JSON objects.")
      }
      if (cancelled) return
      setSettings(loadedSettings)
      setProjects(loadedProjects.filter((project): project is Project => project !== null))
      setWorkItems(loadedWork.filter((item): item is WorkItem => item !== null))
      setPosts(loadedPosts.filter((post): post is Post => post !== null))
      setContentError(null)
    }

    loadContent().catch((error: unknown) => {
      if (cancelled) return
      const message =
        error instanceof Error ? error.message : "Unknown content loading error."
      console.error("Portfolio content could not be loaded.", error)
      setContentError(message)
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    document.title = contentOrEmpty(settings.siteTitle)
    const syncPath = () => {
      const pathParts = window.location.pathname
        .replace(/^\/+|\/+$/g, "")
        .split("/")
        .filter(Boolean)

      if (pathParts[0] === "projects" && pathParts[1]) {
        const project = projects.find((item) => item.slug === pathParts[1])
        if (project) {
          setPage("projects")
          setSelectedProject(project)
          return
        }
      }

      if (pathParts.length === 0) {
        setPage("home")
        setSelectedProject(null)
        return
      }

      const pageFromPath = pathParts[0] as PageId
      if (pages.some((item) => item.id === pageFromPath)) {
        setPage(pageFromPath)
        setSelectedProject(null)
      }
    }

    syncPath()
    window.addEventListener("popstate", syncPath)
    return () => window.removeEventListener("popstate", syncPath)
  }, [projects, settings.siteTitle])

  const navigate = (nextPage: PageId, preserveScrollPosition = false) => {
    if (nextPage === page) {
      if (selectedProject) {
        setSelectedProject(null)
        window.history.pushState(null, "", `/${nextPage}`)
      }
      if (!preserveScrollPosition) {
        window.scrollTo({ top: 0, behavior: "smooth" })
      }
      return
    }
    setSpin((value) => value + 1)
    setPage(nextPage)
    setSelectedProject(null)
    window.history.pushState(null, "", nextPage === "home" ? "/" : `/${nextPage}`)
    if (!preserveScrollPosition) {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const openProject = (project: Project) => {
    setPage("projects")
    setSelectedProject(project)
    window.history.pushState(null, "", `/projects/${project.slug}`)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const closeProject = () => {
    setSelectedProject(null)
    window.history.pushState(null, "", "/projects")
    window.setTimeout(() => {
      document
        .getElementById("page-content")
        ?.scrollIntoView({ behavior: "smooth" })
    }, 0)
  }

  const clampPageIndex = (index: number) =>
    Math.max(0, Math.min(pages.length - 1, index))

  const handleVinylPointerDown: PointerEventHandler<HTMLDivElement> = (
    event,
  ) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = {
      x: event.clientX,
      y: event.clientY,
      index: activePageIndex,
      isMobile: window.matchMedia("(max-width: 560px)").matches,
    }
    setPreviewPageIndex(activePageIndex)
    setDragOffset(0)
  }

  const handleVinylPointerMove: PointerEventHandler<HTMLDivElement> = (
    event,
  ) => {
    if (!dragStart.current) return
    const distance = dragStart.current.isMobile
      ? event.clientX - dragStart.current.x
      : event.clientY - dragStart.current.y
    const pageDistance = dragStart.current.isMobile
      ? -distance / 85
      : distance / 110
    const targetIndex = clampPageIndex(
      Math.round(dragStart.current.index + pageDistance),
    )
    setDragOffset(distance * (dragStart.current.isMobile ? -0.85 : 0.85))
    setPreviewPageIndex(targetIndex)
  }

  const handleVinylPointerUp: PointerEventHandler<HTMLDivElement> = (event) => {
    if (!dragStart.current) return
    const distance = dragStart.current.isMobile
      ? event.clientX - dragStart.current.x
      : event.clientY - dragStart.current.y
    const pageDistance = dragStart.current.isMobile
      ? -distance / 85
      : distance / 110
    const targetIndex = clampPageIndex(
      Math.round(dragStart.current.index + pageDistance),
    )
    dragStart.current = null
    setDragOffset(0)
    setPreviewPageIndex(null)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (targetIndex !== activePageIndex) navigate(pages[targetIndex].id)
  }

  const handleVinylKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (
      !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)
    ) {
      return
    }
    event.preventDefault()
    const direction =
      event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1
    const targetIndex = clampPageIndex(activePageIndex + direction)
    if (targetIndex !== activePageIndex) navigate(pages[targetIndex].id)
  }

  const handleVinylWheel = (deltaY: number) => {
    if (wheelLocked.current || Math.abs(deltaY) < 8) return
    const direction = deltaY > 0 ? 1 : -1
    const targetIndex = clampPageIndex(activePageIndex + direction)
    if (targetIndex === activePageIndex) return
    wheelLocked.current = true
    navigate(pages[targetIndex].id)
    window.setTimeout(() => {
      wheelLocked.current = false
    }, 520)
  }

  const visibleSocials = settings.socials.filter(
    (social) => social.label.trim() && social.url.trim(),
  )

  if (selectedProject) {
    return (
      <ProjectDetailPage
        project={selectedProject}
        projects={projects}
        settings={settings}
        onBack={closeProject}
      />
    )
  }

  return (
    <main className={`site-shell ${isHome ? "is-home" : "is-inner"}`}>
      {contentError && (
        <p className="content-load-error" role="alert">
          The portfolio is showing its original content because an update could
          not be loaded: {contentError}
        </p>
      )}
      <div className="audio-hero">
        <div className="hero-image-marquee" aria-hidden="true">
          {Array.from({ length: 4 }, (_, rowIndex) => (
            <HeroMarqueeRow
              key={rowIndex}
              images={heroImages}
              direction={rowIndex % 2 === 0 ? "left" : "right"}
            />
          ))}
        </div>
        <div className="sound-visualizer" aria-hidden="true" ref={visualizerRef}>
          {Array.from({ length: visualizerBarCount }, (_, index) => {
            const baseHeight = 12 + ((index * 17) % 31)
            const pageBoost = displayedPageIndex * 14

            return (
              <span
                key={index}
                style={{
                  height: `${Math.min(92, baseHeight + pageBoost)}%`,
                  animationDelay: `${index * -83}ms`,
                  animationDuration: `${800 + (index % 7) * 55}ms`,
                }}
              />
            )
          })}
        </div>

        <div className="record-area">
          <Vinyl
            spin={spin}
            page={displayedPage}
            dragRotation={dragOffset}
            isDragging={previewPageIndex !== null}
            activePageIndex={displayedPageIndex}
            onPointerDown={handleVinylPointerDown}
            onPointerMove={handleVinylPointerMove}
            onPointerUp={handleVinylPointerUp}
            onKeyDown={handleVinylKeyDown}
            onWheelNavigate={handleVinylWheel}
          />
        </div>

        <nav
          className="track-nav"
          aria-label="Primary navigation"
          ref={trackNavRef}
        >
          {pages.map((item, index) => (
            <button
              className={displayedPageIndex === index ? "active" : ""}
              key={item.id}
              onClick={() => navigate(item.id)}
              aria-current={page === item.id ? "page" : undefined}
              style={
                {
                  "--angle": `${(index - displayedPageIndex) * 18}deg`,
                } as CSSProperties
              }
            >
              {item.label}
            </button>
          ))}
        </nav>

        <a
          className="scroll-cue"
          href="/"
          onClick={(event) => {
            event.preventDefault()
            document
              .getElementById("page-content")
              ?.scrollIntoView({ behavior: "smooth" })
          }}
        >
          Page content below
        </a>
      </div>

      <header className="sticky-site-header">
        <button
          className="sticky-site-header-brand"
          onClick={() => navigate("home", true)}
        >
          {contentOrEmpty(settings.siteTitle)}
        </button>
        <nav className="sticky-site-nav" aria-label="Section navigation">
          {pages.map((item) => (
            <button
              className={page === item.id ? "active" : ""}
              key={item.id}
              onClick={() => navigate(item.id, true)}
              aria-current={page === item.id ? "page" : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <section className="content-area" id="page-content">
        <div
          className="content-side-bars content-side-bars-left"
          aria-hidden="true"
        >
          {Array.from({ length: 64 }, (_, index) => (
            <span
              key={index}
              style={
                {
                  "--bar-width": `${28 + ((index * 37) % 72)}%`,
                  animationDelay: `${index * -71}ms`,
                  animationDuration: `${820 + (index % 6) * 90}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div
          className="content-side-bars content-side-bars-right"
          aria-hidden="true"
        >
          {Array.from({ length: 64 }, (_, index) => (
            <span
              key={index}
              style={
                {
                  "--bar-width": `${28 + (((index + 3) * 41) % 72)}%`,
                  animationDelay: `${index * -83}ms`,
                  animationDuration: `${860 + (index % 5) * 105}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div className={`page-panel page-${page}`} key={page}>
          {page === "home" && (
            <div className="home-copy">
              <div className="home-welcome">
                <div>
                  <h1>{contentOrEmpty(settings.heroHeading)}</h1>
                  <p className="intro">{contentOrEmpty(settings.heroDescription)}</p>
                </div>
              </div>

              {featuredProject && featuredProjectImages.length > 0 && (
                <section className="home-featured" aria-label="Featured project">
                  <button
                    className="home-featured-card"
                    onClick={() => openProject(featuredProject)}
                    aria-label={`View ${featuredProject.title} project`}
                  >
                    <span className="home-featured-media" aria-hidden="true">
                      {featuredProjectImages.map((source, index) => (
                        <img
                          className={`home-featured-slide${index === activeFeaturedImageIndex ? " is-active" : ""}`}
                          key={`${source}-${index}`}
                          src={source}
                          alt=""
                        />
                      ))}
                    </span>
                    <span className="home-featured-shade" aria-hidden="true" />
                    <span className="home-featured-caption">
                      <strong>{contentOrEmpty(featuredProject.title)}</strong>
                      <ArrowIcon />
                    </span>
                  </button>
                </section>
              )}

              <section className="home-portfolio" aria-label="Projects and work">
                <h2 className="home-portfolio-heading">Projects &amp; work</h2>
                <div className="home-portfolio-grid">
                  {homePortfolioItems.map((item) => {
                    if (item.kind === "project") {
                      const image = item.project.images.find(isImageFile)
                      return (
                        <button
                          className="home-portfolio-card"
                          key={`project-${item.project.slug}`}
                          onClick={() => openProject(item.project)}
                          aria-label={`Open ${item.project.title} project`}
                        >
                          <span className="home-portfolio-card-media">
                            {image ? (
                              <img src={image} alt="" loading="lazy" />
                            ) : (
                              <span className="home-portfolio-placeholder">Project</span>
                            )}
                          </span>
                          <span className="home-portfolio-card-copy">
                            <span className="home-portfolio-card-type">
                              Project · {item.project.year}
                            </span>
                            <strong>{contentOrEmpty(item.project.title)}</strong>
                            <ArrowIcon />
                          </span>
                        </button>
                      )
                    }

                    const image = item.item.media.find(isImageFile)
                    return (
                      <button
                        className="home-portfolio-card"
                        key={`work-${item.item.slug}`}
                        onClick={() => navigate("work")}
                        aria-label={`View ${item.item.title} on the work page`}
                      >
                        <span className="home-portfolio-card-media">
                          {image ? (
                            <img src={image} alt="" loading="lazy" />
                          ) : (
                            <span className="home-portfolio-placeholder">Work</span>
                          )}
                        </span>
                        <span className="home-portfolio-card-copy">
                          <span className="home-portfolio-card-type">
                            Work · {item.item.year}
                          </span>
                          <strong>{contentOrEmpty(item.item.title)}</strong>
                          <ArrowIcon />
                        </span>
                      </button>
                    )
                  })}
                  {projects.length > 0 && (
                    <button
                      className="home-portfolio-cta"
                      onClick={() => navigate("projects")}
                    >
                      <span>Keep exploring</span>
                      <strong>View all projects</strong>
                      <ArrowIcon />
                    </button>
                  )}
                  {workItems.length > 0 && (
                    <button
                      className="home-portfolio-cta"
                      onClick={() => navigate("work")}
                    >
                      <span>More to see</span>
                      <strong>View all work</strong>
                      <ArrowIcon />
                    </button>
                  )}
                </div>
              </section>

              {posts.some((post) => post.published) && (
                <section className="home-posts" aria-label="Studio notes">
                  <h2 className="home-posts-heading">Studio notes</h2>
                  {posts
                    .filter((post) => post.published)
                    .map((post) => (
                      <article className="home-post" key={post.slug}>
                        <time dateTime={post.date}>{contentOrEmpty(post.date)}</time>
                        <div>
                          <h3>{contentOrEmpty(post.title)}</h3>
                          <p>{contentOrEmpty(post.excerpt)}</p>
                          {post.body && (
                            <details>
                              <summary>Read note</summary>
                              <p>{post.body}</p>
                            </details>
                          )}
                        </div>
                      </article>
                    ))}
                </section>
              )}
            </div>
          )}

          {page === "about" && (
            <div className="editorial-copy">
              <h2>{contentOrEmpty(settings.aboutHeading)}</h2>
              <div className="two-column">
                <p>{contentOrEmpty(settings.aboutBio)}</p>
                <p>{contentOrEmpty(settings.aboutExperience)}</p>
              </div>
              <div className="credits">
                {settings.skills.filter((skill) => skill.trim()).length === 0 && (
                  <span className="empty-content">No content yet.</span>
                )}
                {settings.skills.filter((skill) => skill.trim()).map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </div>
          )}

          {page === "projects" && (
            <div className="editorial-copy">
              <h2>Projects I've done</h2>
              <div className="project-list">
                {projects.length === 0 && (
                  <p className="empty-content">No content yet.</p>
                )}
                {projects.map((project) => (
                  <button
                    className="project"
                    key={project.slug}
                    onClick={() => openProject(project)}
                  >
                    {project.images[0] ? (
                      <MediaPreview
                        className="project-thumb"
                        source={project.images[0]}
                        alt={project.title || "Project image"}
                      />
                    ) : (
                      <span className="project-thumb empty-content">
                        No content yet.
                      </span>
                    )}
                    <div className="project-details">
                      <div className="project-topline">
                        <span>{contentOrEmpty(project.number)}</span>
                      </div>
                      <strong>{contentOrEmpty(project.title)}</strong>
                      <small>{contentOrEmpty(project.type)}</small>
                      <small>{contentOrEmpty(project.year)}</small>
                      <ArrowIcon />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {page === "work" && (
            <div className="editorial-copy">
              <h2>Everything in view.</h2>
              <div className="work-masonry">
                {workItems.length === 0 && (
                  <p className="empty-content">No content yet.</p>
                )}
                {workItems.map((item) => (
                  <article className="work-card" key={item.slug}>
                    <div className="work-card-media">
                      {item.media.length > 0 ? (
                        item.media.map((source) => (
                          <MediaPreview
                            key={source}
                            source={source}
                            alt={item.title || "Work media"}
                          />
                        ))
                      ) : (
                        <span className="empty-content">No content yet.</span>
                      )}
                    </div>
                    <div>
                      <strong>{contentOrEmpty(item.title)}</strong>
                      <span>{contentOrEmpty(item.year)}</span>
                    </div>
                    {item.description?.trim() && (
                      <Markdown
                        text={item.description}
                        className="work-description markdown-content"
                      />
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {page === "contact" && (
            <div className="editorial-copy contact-copy">
              <h2>{contentOrEmpty(settings.contactHeading)}</h2>
              {settings.email.trim() ? (
                <a className="contact-email" href={`mailto:${settings.email}`}>
                  {settings.email}
                  <ArrowIcon />
                </a>
              ) : null}
              <div
                className="socials"
                role="region"
                aria-label="Social media profiles"
              >
                {visibleSocials.length === 0 && (
                  <p className="empty-content">No content yet.</p>
                )}
                {visibleSocials.map((social) => {
                  const label = social.label.trim()
                  const platform = label.toLowerCase()
                  const platformClass = platform.includes("youtube")
                    ? "youtube"
                    : platform.includes("tiktok")
                      ? "tiktok"
                      : platform.includes("instagram")
                        ? "instagram"
                        : platform.includes("linkedin")
                          ? "linkedin"
                          : platform.includes("are.na") || platform.includes("arena")
                            ? "arena"
                            : "other"

                  return (
                    <article
                      className={`social-card social-card-${platformClass}`}
                      aria-label={`${label} social profile`}
                      key={label}
                    >
                      <div className="social-card-banner">
                        {social.image.trim() ? (
                          <img
                            className="social-card-avatar"
                            src={social.image}
                            alt={`${label} profile picture`}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <SocialIcon label={label} />
                        )}
                      </div>
                      <p className="social-card-description">
                        {social.description.trim() || `Explore my ${label} profile and latest updates.`}
                      </p>
                      <a className="social-card-link" href={social.url}>
                        Visit {label}
                      </a>
                    </article>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <footer>
        <p>{contentOrEmpty(settings.footerNote)}</p>
        <p className="now-playing">
          <span>Now playing</span>
          {pages.find((item) => item.id === page)?.label}
        </p>
        <div className="footer-meta">
          <p>© {contentOrEmpty(settings.copyrightYear)}</p>
          <a
            className="footer-admin"
            href="./admin/"
            aria-label="Editor CMS"
            title="Editor CMS"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.75-1.32-3.75-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 2.26 4.1 1.65.1-.72.4-1.21.7-1.49-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.41.11-2.94 0 0 .94-.3 3.06 1.14a10.64 10.64 0 0 1 5.57 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.66.11 2.94.72.78 1.15 1.77 1.15 2.99 0 4.29-2.6 5.24-5.09 5.52.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.76.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </a>
        </div>
      </footer>
      <ScrollProgressButton />
      <Analytics />
    </main>
  )
}

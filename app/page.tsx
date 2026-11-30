import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, Bell, BookOpen, Compass, Eye, Heart, Orbit, Shield, Sparkles, Star, Users } from "lucide-react";
import { Stars } from "@/components/Stars";
import { MotionReveal } from "@/components/MotionReveal";
import { ContactForm } from "@/components/ContactForm";
import { getPosts } from "@/lib/posts";
import { getConstellations } from "@/lib/constellations";
import { getHomeHero } from "@/lib/home";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, postPublishedDate, rssAlternates, siteConfig } from "@/lib/seo";

// Se genera una vez y queda en caché; se renueva al guardar cambios (y cada 10 min).
export const revalidate = 600;
const todayInPeru = () => {
  const parts = new Intl.DateTimeFormat("en", { day: "2-digit", month: "2-digit", timeZone: "America/Lima", year: "numeric" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
};
const values = [
  { title: "Amor de decisión", icon: Heart, text: "Elegimos amar de forma consciente, madura y activa, incluso cuando requiere valentía." },
  { title: "Respeto", icon: Shield, text: "Escuchamos, aceptamos las diferencias y cuidamos la dignidad de cada persona." },
  { title: "Solidaridad", icon: Users, text: "Convertimos la empatía en ayuda mutua, servicio y acciones que sostienen." },
  { title: "Fidelidad", icon: Star, text: "Vivimos con coherencia, lealtad y compromiso hacia nuestro propósito compartido." },
  { title: "Libertad", icon: Compass, text: "Cultivamos autonomía, autenticidad y crecimiento interior sin imponer caminos." },
];

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description: siteConfig.description,
  alternates: { canonical: "/", types: rssAlternates },
  openGraph: { url: "/", title: siteConfig.title, description: siteConfig.description, images: [{ url: siteConfig.socialImage, width: 1774, height: 887, alt: "The Stardust Network, una comunidad de crecimiento consciente" }] },
  twitter: { card: "summary_large_image", title: siteConfig.title, description: siteConfig.description, images: [siteConfig.socialImage] },
};

export default async function Home() {
  const [posts, constellations, hero] = await Promise.all([getPosts(), getConstellations(), getHomeHero()]);
  const articlesCount = posts.length;
  const today = todayInPeru();
  const todayArticlesCount = posts.filter(post => postPublishedDate(post) === today).length;
  const articlesNotice = todayArticlesCount > 0
    ? todayArticlesCount === 1 ? "Tiene 1 articulo nuevo hoy" : `Tiene ${todayArticlesCount} articulos nuevos hoy`
    : articlesCount === 1 ? "Tiene 1 articulo publicado" : `Tiene ${articlesCount} articulos publicados`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.name,
        url: siteConfig.url,
        logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") },
        description: siteConfig.description,
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.name,
        description: siteConfig.description,
        inLanguage: siteConfig.language,
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
    ],
  };
  return <main>
    <JsonLd data={structuredData} />
    {articlesCount > 0 && <Link className="new-articles-float" href="#constelaciones" aria-label={`Ver ${articlesCount} articulos publicados`}>
      <Bell size={16} />
      <span>{articlesNotice}</span>
    </Link>}
    <section id="inicio" className="hero cosmic-hero">
      <Image src={hero.image} fill priority alt={hero.imageAlt} sizes="100vw" className="hero-bg" />
      <div className="hero-shade" /><Stars />
      <div className="hero-content">
        <div className="eyebrow"><Sparkles size={13} /> {hero.eyebrow}</div>
        <h1>{hero.title}<br /><em>{hero.highlightedTitle}</em></h1>
        <div className="hero-copy">{hero.copy.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
        <div className="hero-actions"><Link className="button-primary" href={hero.primaryHref}>{hero.primaryLabel} <ArrowDown size={17} /></Link><Link className="button-ghost join-button" href={hero.secondaryHref}><span><Users size={14} /></span> {hero.secondaryLabel}</Link></div>
      </div>
      <a href={hero.scrollHref} className="scroll-hint"><span>{hero.scrollLabel}</span><ArrowDown size={15} /></a>
    </section>

    <section id="proposito" className="section purpose-section"><div className="section-inner purpose-grid">
      <MotionReveal className="purpose-card"><span className="purpose-number">01</span><div className="purpose-icon"><Orbit /></div><span className="kicker">NUESTRA MISIÓN</span><h2>Recordar para <em>transformar</em></h2><p>Inspirar y conectar a los seres humanos recordando nuestro origen cósmico común, para cultivar un espacio de crecimiento consciente donde la empatía, la escucha sin palabras y el desarrollo personal se transformen en acciones tangibles que mejoren nuestro entorno.</p></MotionReveal>
      <MotionReveal className="purpose-card" delay={0.12}><span className="purpose-number">02</span><div className="purpose-icon"><Eye /></div><span className="kicker">NUESTRA VISIÓN</span><h2>Ser faros de <em>luz libre</em></h2><p>Ser una comunidad global de referencia basada en la evolución del ser, donde cada miembro sea un faro de luz autónomo y libre, capaz de expandir una cultura de paz, entendimiento profundo y bienestar integral en la sociedad.</p></MotionReveal>
    </div></section>

    <section id="valores" className="section values-section"><div className="section-inner">
      <MotionReveal className="section-heading"><div><span className="kicker">LO QUE NOS GUÍA</span><h2>Nuestros valores <em>fundamentales</em></h2></div><p>Cinco luces para orientar cada conversación, vínculo y acción dentro de nuestra red.</p></MotionReveal>
      <div className="values-grid five-values">{values.map(({ title, icon: Icon, text }, index) => <MotionReveal className="value-card glass-card" delay={index * .06} key={title}><span>0{index + 1}</span><Icon /><h3>{title}</h3><p>{text}</p></MotionReveal>)}</div>
    </div></section>

    <section id="constelaciones" className="section constellation-section"><Stars /><div className="section-inner constellation-content">
      <MotionReveal className="section-heading"><div><span className="kicker">NUESTRO UNIVERSO COMPARTIDO</span><h2>Explora las <em>constelaciones</em></h2></div><p>Cada constelación es un espacio vivo para aprender, compartir y transformar intención en comunidad.</p></MotionReveal>
      <div className="constellations-grid">{constellations.map((item, index) => {
        const constellationPosts = posts.filter(post => post.constellation === item.slug);
        const constellationTodayCount = constellationPosts.filter(post => postPublishedDate(post) === today).length;
        return <MotionReveal className={`constellation-card ${index === 0 ? "featured-constellation" : ""}`} delay={(index % 4) * .06} key={item.slug}>
        <div className="constellation-image"><Image src={item.image} fill sizes="(max-width: 800px) 100vw, 50vw" alt={`Imagen cósmica de ${item.title}`} /><div className="constellation-overlay" /></div>
        <div className="constellation-body"><div className="constellation-meta"><span className="constellation-index">CONSTELACIÓN</span><span className="constellation-article-count"><BookOpen /> {constellationPosts.length} {constellationPosts.length === 1 ? "ARTÍCULO" : "ARTÍCULOS"}</span>{constellationTodayCount > 0 && <span className="constellation-today-badge"><Bell size={10} /> {constellationTodayCount === 1 ? "NUEVO HOY" : `${constellationTodayCount} NUEVOS HOY`}</span>}</div><h3 id={item.slug}>{item.title}</h3><h4>{item.subtitle}</h4>{item.quote && <blockquote>“{item.quote}”</blockquote>}<p>{item.description}</p><Link href={`/constelaciones/${item.slug}`}>Entrar en esta constelación <ArrowRight size={15} /></Link></div>
      </MotionReveal>;
      })}</div>
    </div></section>

    <section id="unirme" className="section contact"><Stars /><div className="section-inner contact-grid"><MotionReveal><span className="kicker">TU LUZ TAMBIÉN CUENTA</span><h2>Levantemos la mirada.<br /><em>Caminemos juntos.</em></h2><p>Este refugio se construye con personas reales dispuestas a escuchar, crecer y poner sus valores en acción.</p><div className="contact-points"><span><Sparkles /> Ocho espacios para encontrar tu lugar</span><span><Users /> Una comunidad humana y sin juicios</span><span><Heart /> Acciones nacidas del amor consciente</span></div></MotionReveal><MotionReveal><ContactForm constellations={constellations} /></MotionReveal></div></section>
  </main>;
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, Camera, Guitar, Headphones, Mail, MapPin, Menu, MessageCircle, Music2, Phone, X } from "lucide-react";

const whatsapp = "https://wa.me/553133847089";
const maps = "https://www.google.com/maps/search/?api=1&query=Rua+Bar%C3%A3o+de+Coromandel%2C+285+-+Barreiro%2C+Belo+Horizonte+-+MG";
const logo = "/Screenshot 2026-12-04 at 11-34-21 (7) Instagram.png";
const categories = ["Todos", "Cordas", "Teclas", "Percussão", "Áudio"];
const exampleProducts = [
  { name: "Guitarras", category: "Cordas", label: "Para criar seu som", image: "https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=800&q=85" },
  { name: "Violões", category: "Cordas", label: "Para acompanhar você", image: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=85" },
  { name: "Teclados", category: "Teclas", label: "Novas possibilidades", image: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=800&q=85" },
  { name: "Baterias", category: "Percussão", label: "Sinta o ritmo", image: "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&w=800&q=85" },
  { name: "Microfones", category: "Áudio", label: "Sua voz em destaque", image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=85" },
  { name: "Fones de ouvido", category: "Áudio", label: "Ouça cada detalhe", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85" },
];

function SoundWave({ className = "" }) {
  return <svg className={className} viewBox="0 0 360 70" fill="none" aria-hidden="true"><path d="M0 35h53l5-8 7 16 8-29 9 42 9-30 8 18 7-9h35l6-14 8 29 9-43 9 56 10-42 9 24 6-10h39l6-7 7 15 8-28 9 40 9-29 8 16 7-7h53" stroke="currentColor" strokeWidth="2" /></svg>;
}

function Brand() {
  return <a className="brand" href="#inicio" aria-label="Novo Som Store, início"><Image src={logo} alt="" width={64} height={64} priority /><span>NOVO SOM<small>STORE · MÚSICA &amp; ÁUDIO</small></span></a>;
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [menuOpen, setMenuOpen] = useState(false);
  const [addedProducts, setAddedProducts] = useState([]);
  const [catalogError, setCatalogError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/products", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Catálogo indisponível");
        return response.json();
      })
      .then((data) => setAddedProducts(data.products))
      .catch((error) => { if (error.name !== "AbortError") setCatalogError(true); });
    return () => controller.abort();
  }, []);
  const products = [...addedProducts, ...exampleProducts];
  const filteredProducts = activeCategory === "Todos" ? products : products.filter((product) => product.category === activeCategory);

  return <>
    <div className="topbar"><div className="container topbar-inner"><span><MapPin size={14} /> Barreiro, Belo Horizonte</span><a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={14} /> Fale com a gente <ArrowUpRight size={14} /></a></div></div>
    <header className="site-header"><div className="container nav-inner"><Brand /><nav className={menuOpen ? "navigation is-open" : "navigation"} id="navigation" aria-label="Navegação principal"><a href="#inicio" onClick={() => setMenuOpen(false)}>Início</a><a href="#categorias" onClick={() => setMenuOpen(false)}>Categorias</a><a href="#catalogo" onClick={() => setMenuOpen(false)}>Catálogo</a><a href="#contato" onClick={() => setMenuOpen(false)}>Contato</a></nav><a className="nav-contact" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Fale conosco <ArrowUpRight size={15} /></a><button className="menu-button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} aria-controls="navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={23} /> : <Menu size={23} />}</button></div></header>
    <main>
      <section className="hero" id="inicio"><div className="hero-image" /><div className="hero-shade" /><div className="container hero-content"><div className="hero-copy"><p className="eyebrow hero-eyebrow"><span /> INSTRUMENTOS &amp; EQUIPAMENTOS MUSICAIS</p><h1>NOVO SOM<br /><span>STORE</span><span className="hero-dot">.</span></h1><p className="hero-description">O seu som começa aqui. Encontre inspiração para tocar, criar e fazer a música acontecer.</p><div className="hero-actions"><a className="button button-red" href="#catalogo">Explore o catálogo <ArrowRight size={18} /></a><a className="button button-outline" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Fale com a loja</a></div></div><div className="hero-bottom"><span><i /> FEITO PARA QUEM VIVE MÚSICA</span><a href="#categorias">EXPLORE <ArrowDown size={16} /></a></div></div><SoundWave className="hero-wave" /><span className="hero-side">BARREIRO · BELO HORIZONTE</span></section>
      <div className="statement-strip"><div className="container strip-inner"><span><Music2 size={18} /> MÚSICA MOVE A GENTE</span><span className="strip-divider" /><span>ENCONTRE SEU PRÓXIMO SOM</span><span className="strip-divider" /><span>BARREIRO, BH</span><ArrowUpRight size={20} /></div></div>
      <section className="section categories-section" id="categorias"><div className="container"><div className="section-heading"><div><p className="eyebrow"><span /> ENCONTRE SEU RITMO</p><h2>O que você quer <em>tocar?</em></h2></div><p>Do primeiro acorde ao próximo palco, encontre o que combina com você.</p></div><div className="category-grid">{[{ title: "Cordas", sub: "Guitarras, violões e mais", icon: Guitar, number: "01" }, { title: "Teclas", sub: "Para criar novas melodias", icon: Music2, number: "02" }, { title: "Percussão", sub: "Para sentir o ritmo", icon: Music2, number: "03" }, { title: "Áudio", sub: "Sua música em evidência", icon: Headphones, number: "04" }].map(({ title, sub, icon: Icon, number }) => <a key={title} className="category-tile" href="#catalogo" onClick={() => setActiveCategory(title)}><span className="category-number">{number} / 04</span><Icon className="category-icon" size={38} strokeWidth={1.3} /><span className="category-name">{title}<ArrowUpRight size={19} /></span><span className="category-sub">{sub}</span></a>)}</div></div></section>
      <section className="section catalog-section" id="catalogo"><div className="container"><div className="section-heading catalog-heading"><div><p className="eyebrow"><span /> EXPLORE A NOVO SOM</p><h2>Encontre seu <em>som.</em></h2></div><p>Instrumentos e equipamentos para acompanhar cada fase da sua jornada musical.</p></div><div className="catalog-toolbar"><div className="filters" aria-label="Filtrar catálogo por categoria">{categories.map((category) => <button key={category} className={activeCategory === category ? "filter active" : "filter"} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</button>)}</div></div>{catalogError && <p className="disclaimer" role="status">Não foi possível carregar os produtos cadastrados. Tente novamente mais tarde.</p>}<div className="product-grid">{filteredProducts.map((product) => <article className="product-card" key={product.id || product.name}><div className="product-image"><Image src={product.image} alt={product.name} fill sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 25vw" unoptimized /><span className="product-tag">{product.category}</span></div><div className="product-info"><div><span>{product.label}</span><h3>{product.name}</h3></div><a href={`${whatsapp}?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${product.name.toLowerCase()}.`)}`} target="_blank" rel="noreferrer" aria-label={`Consultar ${product.name} pelo WhatsApp`} title="Consultar pelo WhatsApp"><ArrowUpRight size={20} /></a></div></article>)}</div><p className="disclaimer">Algumas imagens e categorias são ilustrativas. Consulte a loja para saber sobre produtos disponíveis.</p></div></section>
      <section className="contact-section" id="contato"><div className="container contact-layout"><div className="contact-intro"><p className="eyebrow light-eyebrow"><span /> A GENTE SE ENCONTRA NA MÚSICA</p><h2>Vamos fazer<br /><em>barulho juntos?</em></h2><p>Tem alguma dúvida ou está procurando seu próximo instrumento? Converse com a gente.</p><a className="button button-light" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Chamar no WhatsApp <ArrowUpRight size={17} /></a><SoundWave className="contact-wave" /></div><div className="contact-details"><div className="contact-details-title"><span>ONDE NOS ENCONTRAR</span><ArrowUpRight size={20} /></div><a className="contact-row" href={maps} target="_blank" rel="noreferrer"><MapPin size={21} /><span><small>VISITE A LOJA</small>Rua Barão de Coromandel, 285<br />Barreiro, Belo Horizonte - MG</span><ArrowUpRight size={18} /></a><a className="contact-row" href="tel:+553133843032"><Phone size={20} /><span><small>TELEFONE</small>(31) 3384-3032</span><ArrowUpRight size={18} /></a><a className="contact-row" href="mailto:novosomstore@gmail.com"><Mail size={20} /><span><small>EMAIL</small>novosomstore@gmail.com</span><ArrowUpRight size={18} /></a><a className="contact-row" href="https://www.instagram.com/novosomstore/" target="_blank" rel="noreferrer"><Camera size={20} /><span><small>INSTAGRAM</small>@novosomstore</span><ArrowUpRight size={18} /></a></div></div></section>
    </main>
    <footer className="footer"><div className="container footer-inner"><Brand /><p>Para quem vive música.</p><a className="admin-link" href="/admin">Área da loja</a><span>BELO HORIZONTE, MG <span className="footer-dot">●</span> NOVO SOM STORE</span></div></footer>
  </>;
}
"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MessageCircle } from "lucide-react";
import { exampleProducts } from "@/lib/catalog";

export default function ProductPage() {
  return <Suspense fallback={<main className="product-page"><div className="container product-page-container"><p className="product-status" role="status">Carregando produto...</p></div></main>}><ProductContent /></Suspense>;
}

function ProductContent() {
  const { id } = useParams();
  const example = exampleProducts.find((product) => product.id === id);
  const [result, setResult] = useState({ id: null, product: null, error: false });

  useEffect(() => {
    if (example) return;
    const controller = new AbortController();
    fetch("/api/products", { signal: controller.signal, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Catálogo indisponível");
        return response.json();
      })
      .then((data) => setResult({ id, product: data.products.find((product) => product.id === id) || null, error: false }))
      .catch((error) => { if (error.name !== "AbortError") setResult({ id, product: null, error: true }); });
    return () => controller.abort();
  }, [id, example]);

  const product = example || (result.id === id ? result.product : null);
  const loading = !example && result.id !== id;
  const contact = product && `https://wa.me/553133847089?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${product.name}.`)}`;

  return <main className="product-page"><div className="container product-page-container">
    <Link className="product-back" href="/#catalogo"><ArrowLeft size={16} /> Voltar ao catálogo</Link>
    {loading ? <p className="product-status" role="status">Carregando produto...</p> : result.error && !example ? <p className="product-status" role="alert">Não foi possível carregar o produto. Tente novamente mais tarde.</p> : !product ? <p className="product-status">Produto não encontrado.</p> : <div className="product-detail">
      <div className="product-detail-image"><Image src={product.image} alt={product.name} fill sizes="(max-width: 750px) 100vw, 55vw" unoptimized /></div>
      <div className="product-detail-info"><p className="eyebrow"><span /> {product.category.toLocaleUpperCase("pt-BR")}</p><h1>{product.name}<span>.</span></h1><p className="product-detail-label">{product.label}</p><div className="product-description"><h2>Sobre o produto</h2><p>{product.description || product.label}</p></div>{example && <p className="product-example-note">Imagem e categoria ilustrativas. Consulte a loja para saber sobre a disponibilidade.</p>}<a className="button button-red" href={contact} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Consultar pelo WhatsApp <ArrowUpRight size={16} /></a></div>
    </div>}
  </div></main>;
}
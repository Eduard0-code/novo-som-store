"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, PackageOpen, Pencil, Plus, Save, Search, Trash2, X } from "lucide-react";
import { categories } from "@/lib/catalog";

export default function Admin() {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [confirmingId, setConfirmingId] = useState(null);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("Todos");

    useEffect(() => {
      const controller = new AbortController();
      fetch("/api/products", { signal: controller.signal, cache: "no-store" })
        .then((response) => {
          if (!response.ok) throw new Error("Catálogo indisponível");
          return response.json();
        })
        .then((data) => { setProducts(data.products); setLoading(false); setLoadError(false); })
        .catch((error) => { if (error.name !== "AbortError") { setLoadError(true); setLoading(false); } });
      return () => controller.abort();
    }, [loadAttempt]);

    async function handleRemove(event, product) {
      event.preventDefault();
      const form = event.currentTarget;
      const password = new FormData(form).get("password");
      setRemoving(true);
      setMessage("");
      setRemoveError("");

      try {
        const response = await fetch("/api/products", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: product.id, password }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setProducts((current) => current.filter((item) => item.id !== product.id));
        setConfirmingId(null);
        setMessage(`${product.name} foi removido do catálogo.`);
      } catch (error) {
        setRemoveError(error.message || "Não foi possível remover o produto.");
      } finally {
        setRemoving(false);
      }
    }

    const filteredProducts = products.filter((product) =>
      (category === "Todos" || product.category === category) && product.name.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR"))
    );

    return <main className="admin-page"><div className="admin-container">
      <Link className="admin-back" href="/#catalogo"><ArrowLeft size={16} /> Voltar ao catálogo</Link>
      <div className="admin-heading"><div><p className="eyebrow"><span /> NOVO SOM STORE</p><h1>Catálogo<span>.</span></h1></div><span className="admin-total">{products.length} {products.length === 1 ? "PRODUTO CADASTRADO" : "PRODUTOS CADASTRADOS"}</span></div>
      <p className="admin-message" role="status" aria-live="polite">{message}</p>
      <div className="admin-layout">
        <section className="admin-add" aria-labelledby="add-title">
          <div className="admin-section-heading"><span>01 / CADASTRO</span><h2 id="add-title">{editingProduct ? "Editar produto" : "Adicionar produto"}</h2></div>
          <form className="admin-form" key={editingProduct?.id || "new"} onSubmit={handleSubmit}>
            <label>Nome do produto<input name="name" maxLength={100} defaultValue={editingProduct?.name || ""} required /></label>
            <label>Categoria<select name="category" defaultValue={editingProduct?.category || categories[0]} required>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Descrição curta<input name="label" maxLength={120} defaultValue={editingProduct?.label || ""} required /></label>
            <label>Descrição detalhada<textarea name="description" maxLength={5000} rows={6} defaultValue={editingProduct?.description || ""} /></label>
            <label>URL da imagem<input name="image" type="url" maxLength={2000} placeholder="https://" defaultValue={editingProduct?.image || ""} required /></label>
            <label>Senha de administração<input name="password" type="password" autoComplete="current-password" required /></label>
            <button className="button button-red" type="submit" disabled={saving || loading || loadError}>{editingProduct ? <Save size={18} /> : <Plus size={18} />} {saving ? "Salvando..." : editingProduct ? "Salvar alterações" : "Adicionar ao catálogo"}</button>
            {editingProduct && <button className="admin-cancel" type="button" disabled={saving} onClick={() => { setEditingProduct(null); setMessage(""); }}><X size={16} /> Cancelar edição</button>}
          </form>
        </section>
        <section className="admin-list-section" aria-labelledby="list-title">
          <div className="admin-section-heading"><span>02 / PRODUTOS</span><h2 id="list-title">Itens cadastrados</h2></div>
          <div className="admin-filters"><label className="admin-search"><Search size={17} /><span className="visually-hidden">Buscar produto</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar produto" /></label><label><span className="visually-hidden">Filtrar por categoria</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option>Todos</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label></div>
          {loading ? <p className="admin-empty">Carregando produtos...</p> : loadError ? <div className="admin-empty"><p>Não foi possível carregar os produtos.</p><button type="button" className="admin-retry" onClick={() => { setLoading(true); setLoadAttempt((current) => current + 1); }}>Tentar novamente</button></div> : filteredProducts.length === 0 ? <div className="admin-empty"><PackageOpen size={24} /><p>{products.length ? "Nenhum produto encontrado." : "Nenhum produto cadastrado."}</p></div> : <ul className="admin-products">{filteredProducts.map((product) => <li className="admin-product" key={product.id}>
            <div className="admin-product-row"><div className="admin-product-image"><Image src={product.image} alt="" fill sizes="72px" unoptimized /></div><div className="admin-product-info"><span>{product.category}</span><h3>{product.name}</h3><p>{product.label}</p></div><button className="admin-remove" type="button" aria-label={`Editar ${product.name}`} title={`Editar ${product.name}`} onClick={() => { setEditingProduct(product); setConfirmingId(null); setMessage(""); document.getElementById("add-title")?.scrollIntoView({ block: "start" }); }} disabled={saving || removing}><Pencil size={18} /></button><button className="admin-remove" type="button" aria-label={`Remover ${product.name}`} title={`Remover ${product.name}`} aria-expanded={confirmingId === product.id} onClick={() => { setEditingProduct(null); setConfirmingId(confirmingId === product.id ? null : product.id); setMessage(""); setRemoveError(""); }} disabled={saving || removing}><Trash2 size={18} /></button></div>
            {confirmingId === product.id && <form className="admin-confirm" onSubmit={(event) => handleRemove(event, product)}><p>Remover <strong>{product.name}</strong> do catálogo?</p><label>Senha de administração<input name="password" type="password" autoComplete="current-password" required /></label>{removeError && <p className="admin-confirm-error" role="alert">{removeError}</p>}<div><button className="button button-red" type="submit" disabled={removing}><Trash2 size={16} /> {removing ? "Removendo..." : "Confirmar remoção"}</button><button className="admin-cancel" type="button" onClick={() => { setConfirmingId(null); setMessage(""); setRemoveError(""); }} disabled={removing}><X size={16} /> Cancelar</button></div></form>}
          </li>)}</ul>}
        </section>
      </div>
    </div></main>;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/products", {
        method: editingProduct ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: data.get("password"),
          ...(editingProduct && { id: editingProduct.id }),
          product: { name: data.get("name"), category: data.get("category"), label: data.get("label"), description: data.get("description"), image: data.get("image") },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setProducts((current) => editingProduct ? current.map((item) => item.id === editingProduct.id ? result.product : item) : [result.product, ...current]);
      setSearch("");
      setCategory("Todos");
      form.reset();
      setMessage(editingProduct ? "Produto atualizado no catálogo." : "Produto cadastrado no catálogo.");
      setEditingProduct(null);
    } catch (error) {
      setMessage(error.message || (editingProduct ? "Não foi possível atualizar o produto." : "Não foi possível cadastrar o produto."));
    } finally {
      setSaving(false);
    }
  }

}
import { BlobPreconditionFailedError, del, get, list, put } from "@vercel/blob";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, open, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { validateProduct } from "@/lib/catalog";

const prefix = "catalog/products/";
const localDirectory = path.join(process.cwd(), ".data", "catalog", "products");
const configured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN));
const isLocalStorage = () => process.env.NODE_ENV === "development" && !configured();

function authorized(password) {
  if (!process.env.CATALOG_ADMIN_PASSWORD || typeof password !== "string") return false;
  const hash = (value) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(password), hash(process.env.CATALOG_ADMIN_PASSWORD));
}

export async function GET() {
  if (isLocalStorage()) {
    try {
      const files = await readdir(localDirectory);
      const products = await Promise.all(files.filter((file) => file.endsWith(".json")).map(async (file) => JSON.parse(await readFile(path.join(localDirectory, file), "utf8"))));
      return Response.json({ products }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      if (error.code === "ENOENT") return Response.json({ products: [] }, { headers: { "Cache-Control": "no-store" } });
      return Response.json({ error: "Não foi possível carregar os produtos." }, { status: 503 });
    }
  }
  if (!configured()) return Response.json({ products: [] }, { headers: { "Cache-Control": "no-store" } });

  try {
    const blobs = [];
    let cursor;
    do {
      const page = await list({ prefix, cursor });
      blobs.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    blobs.sort((first, second) => second.uploadedAt.getTime() - first.uploadedAt.getTime());
    const products = await Promise.all(blobs.map(async (blob) => {
      const result = await get(blob.pathname, { access: "private", useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) throw new Error("Produto indisponível");
      return new Response(result.stream).json();
    }));
    return Response.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Não foi possível carregar os produtos." }, { status: 503 });
  }
}

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Dados inválidos." }, { status: 400 });
  }

  if (!process.env.CATALOG_ADMIN_PASSWORD || (!configured() && !isLocalStorage())) {
    return Response.json({ error: "O cadastro ainda não foi configurado pela loja." }, { status: 503 });
  }
  if (!authorized(input?.password)) return Response.json({ error: "Senha incorreta." }, { status: 401 });

  const product = validateProduct(input?.product);
  if (!product) return Response.json({ error: "Confira os dados do produto e a URL HTTPS da imagem." }, { status: 400 });

  try {
    const saved = { ...product, id: randomUUID() };
    if (isLocalStorage()) {
      await mkdir(localDirectory, { recursive: true });
      await writeFile(path.join(localDirectory, `${saved.id}.json`), JSON.stringify(saved), { flag: "wx" });
    } else {
      await put(`${prefix}${saved.id}.json`, JSON.stringify(saved), { access: "private", contentType: "application/json" });
    }
    return Response.json({ product: saved }, { status: 201 });
  } catch {
    return Response.json({ error: "Não foi possível salvar o produto. Tente novamente." }, { status: 503 });
  }
}

export async function PUT(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Dados inválidos." }, { status: 400 });
  }

  if (!process.env.CATALOG_ADMIN_PASSWORD || (!configured() && !isLocalStorage())) {
    return Response.json({ error: "O cadastro ainda não foi configurado pela loja." }, { status: 503 });
  }
  if (!authorized(input?.password)) return Response.json({ error: "Senha incorreta." }, { status: 401 });
  if (typeof input?.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.id)) {
    return Response.json({ error: "Produto inválido." }, { status: 400 });
  }
  const product = validateProduct(input.product);
  if (!product) return Response.json({ error: "Confira os dados do produto e a URL HTTPS da imagem." }, { status: 400 });

  try {
    const saved = { ...product, id: input.id };
    if (isLocalStorage()) {
      let file;
      try {
        file = await open(path.join(localDirectory, `${input.id}.json`), "r+");
      } catch (error) {
        if (error.code === "ENOENT") return Response.json({ error: "Produto não encontrado." }, { status: 404 });
        throw error;
      }
      try {
        await file.writeFile(JSON.stringify(saved));
        await file.truncate(Buffer.byteLength(JSON.stringify(saved)));
      } finally {
        await file.close();
      }
    } else {
      const pathname = `${prefix}${input.id}.json`;
      const existing = await get(pathname, { access: "private", useCache: false });
      if (!existing) return Response.json({ error: "Produto não encontrado." }, { status: 404 });
      await put(pathname, JSON.stringify(saved), { access: "private", contentType: "application/json", ifMatch: existing.blob.etag });
    }
    return Response.json({ product: saved });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) return Response.json({ error: "O produto foi alterado. Atualize a página e tente novamente." }, { status: 409 });
    return Response.json({ error: "Não foi possível atualizar o produto. Tente novamente." }, { status: 503 });
  }
}

export async function DELETE(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Dados inválidos." }, { status: 400 });
  }

  if (!process.env.CATALOG_ADMIN_PASSWORD || (!configured() && !isLocalStorage())) {
    return Response.json({ error: "O cadastro ainda não foi configurado pela loja." }, { status: 503 });
  }
  if (!authorized(input?.password)) return Response.json({ error: "Senha incorreta." }, { status: 401 });
  if (typeof input?.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.id)) {
    return Response.json({ error: "Produto inválido." }, { status: 400 });
  }

  try {
    if (isLocalStorage()) {
      try {
        await unlink(path.join(localDirectory, `${input.id}.json`));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    } else {
      await del(`${prefix}${input.id}.json`);
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Não foi possível remover o produto. Tente novamente." }, { status: 503 });
  }
}
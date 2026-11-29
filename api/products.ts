type PrintifyImage = { src?: string; is_default?: boolean };
type PrintifyVariant = { id: number; title?: string; price: number; is_enabled?: boolean; is_available?: boolean; is_default?: boolean };
type PrintifyProduct = { id: string; title: string; description?: string; visible?: boolean; is_locked?: boolean; images?: PrintifyImage[]; variants?: PrintifyVariant[] };

type ApiRequest = { method?: string; url?: string };
type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env?.PRINTIFY_API_TOKEN;
  const shopId = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env?.PRINTIFY_SHOP_ID;

  if (!token || !shopId) {
    return res.status(503).json({ code: "PRINTIFY_NOT_CONFIGURED", message: "The store catalogue is being connected." });
  }
  if (!/^\d+$/.test(shopId)) {
    return res.status(500).json({ code: "PRINTIFY_CONFIG_ERROR", message: "Store configuration is invalid." });
  }

  try {
    const url = new URL(req.url || "/api/products", "https://mosaiva-store.vercel.app");
    const requestedLimit = Number(url.searchParams.get("limit") || "50");
    const limit = Number.isInteger(requestedLimit) ? Math.min(50, Math.max(1, requestedLimit)) : 50;
    const upstream = await fetch(`https://api.printify.com/v1/shops/${shopId}/products.json?limit=${limit}&page=1`, {
      headers: { Authorization: `Bearer ${token}`, "User-Agent": "MosaivaStore/1.0" }
    });

    if (!upstream.ok) {
      const status = upstream.status === 401 || upstream.status === 403 ? 502 : upstream.status;
      return res.status(status).json({ code: "PRINTIFY_UPSTREAM_ERROR", message: "The product catalogue could not be loaded right now." });
    }

    const payload = await upstream.json() as { data?: PrintifyProduct[]; current_page?: number; last_page?: number };
    const products = (payload.data || [])
      .filter((product) => product.visible === true && product.is_locked !== true)
      .map((product) => ({
        id: product.id,
        title: product.title,
        description: product.description || "",
        images: (product.images || [])
          .filter((image) => {
            if (!image.src) return false;
            try { return new URL(image.src).protocol === "https:" && new URL(image.src).hostname.endsWith("printify.com"); }
            catch { return false; }
          })
          .sort((a, b) => Number(Boolean(b.is_default)) - Number(Boolean(a.is_default)))
          .slice(0, 6)
          .map((image) => ({ src: image.src, is_default: Boolean(image.is_default) })),
        variants: (product.variants || [])
          .filter((variant) => variant.is_enabled === true && variant.is_available !== false && Number.isFinite(variant.price) && variant.price > 0)
          .map((variant) => ({ id: variant.id, title: variant.title || "Standard", price: variant.price, is_default: Boolean(variant.is_default) }))
      }))
      .filter((product) => product.variants.length > 0);

    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ products, page: payload.current_page || 1, lastPage: payload.last_page || 1 });
  } catch {
    return res.status(502).json({ code: "CATALOGUE_UNAVAILABLE", message: "The product catalogue is temporarily unavailable." });
  }
}

type ApiRequest = { method?: string; body?: unknown };
type ApiResponse = { setHeader(name: string, value: string): void; status(code: number): ApiResponse; json(body: unknown): void };
type Address = { first_name: string; last_name: string; email?: string; phone?: string; country: string; region?: string; address1: string; address2?: string; city: string; zip: string };
type LineItem = { product_id: string; variant_id: number; quantity: number };

const env = (key: string) => (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env?.[key];
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const token = env("PRINTIFY_API_TOKEN");
  const shopId = env("PRINTIFY_SHOP_ID");
  if (!token || !shopId || !/^\d+$/.test(shopId)) {
    return res.status(503).json({ code: "PRINTIFY_NOT_CONFIGURED", message: "Shipping quotes are not configured yet." });
  }

  const body = req.body as { line_items?: unknown; address_to?: Record<string, unknown> } | undefined;
  const rawItems = Array.isArray(body?.line_items) ? body.line_items : [];
  const rawAddress = body?.address_to || {};
  if (rawItems.length < 1 || rawItems.length > 20) {
    return res.status(400).json({ code: "INVALID_CART", message: "The cart must contain between 1 and 20 line items." });
  }
  const lineItems: LineItem[] = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") return res.status(400).json({ code: "INVALID_CART", message: "A cart item is invalid." });
    const item = raw as Record<string, unknown>;
    const productId = clean(item.product_id, 64);
    const variantId = Number(item.variant_id);
    const quantity = Number(item.quantity);
    if (!/^[a-zA-Z0-9_-]+$/.test(productId) || !Number.isInteger(variantId) || variantId <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ code: "INVALID_CART", message: "A cart item contains invalid product, variant, or quantity information." });
    }
    lineItems.push({ product_id: productId, variant_id: variantId, quantity });
  }

  const address: Address = {
    first_name: clean(rawAddress.first_name, 80),
    last_name: clean(rawAddress.last_name, 80),
    email: clean(rawAddress.email, 160),
    phone: clean(rawAddress.phone, 40),
    country: clean(rawAddress.country, 2).toUpperCase(),
    region: clean(rawAddress.region, 80),
    address1: clean(rawAddress.address1, 160),
    address2: clean(rawAddress.address2, 160),
    city: clean(rawAddress.city, 100),
    zip: clean(rawAddress.zip, 24)
  };
  if (!address.first_name || !address.last_name || !/^[A-Z]{2}$/.test(address.country) || !address.address1 || !address.city || !address.zip) {
    return res.status(400).json({ code: "INVALID_ADDRESS", message: "Enter your name, two-letter country code, street address, city, and postal code." });
  }

  try {
    const response = await fetch(`https://api.printify.com/v1/shops/${shopId}/orders/shipping.json`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json;charset=utf-8", "User-Agent": "MosaivaStore/1.0" },
      body: JSON.stringify({ line_items: lineItems, address_to: address })
    });
    if (!response.ok) {
      return res.status(502).json({ code: "SHIPPING_QUOTE_FAILED", message: "Printify could not calculate shipping for this cart and destination." });
    }
    const payload = await response.json() as Record<string, unknown>;
    const options = Object.entries(payload)
      .filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] >= 0)
      .map(([method, price]) => ({ method, price }));
    if (!options.length) return res.status(422).json({ code: "NO_SHIPPING_OPTIONS", message: "No shipping options are available for this destination and cart." });
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ options });
  } catch {
    return res.status(502).json({ code: "SHIPPING_SERVICE_UNAVAILABLE", message: "Shipping quotes are temporarily unavailable." });
  }
}

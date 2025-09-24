export function addAffiliateTags(urls: string[], tag: string) {
  return urls.map((u) => (u.includes("?") ? `${u}&aff=${tag}` : `${u}?aff=${tag}`));
}

export function suggestAffiliateItems(recipe: any) {
  const title: string = (recipe?.data?.title || "").toLowerCase();
  const items: { label: string; url: string }[] = [];
  if (title.includes("bolo")) {
    items.push({ label: "Forma para bolo 22cm", url: process.env.AFF_AMAZON || "AMAZON_OR_SHOPEE_LINK" });
    items.push({ label: "Batedeira", url: process.env.AFF_SHOPEE || "..." });
  }
  if (title.includes("massa") || title.includes("macarr")) {
    items.push({ label: "Panela para massa", url: process.env.AFF_AMAZON || "AMAZON_OR_SHOPEE_LINK" });
    items.push({ label: "Escorredor de macarrão", url: process.env.AFF_SHOPEE || "..." });
  }
  if (items.length === 0) {
    items.push({ label: "Espátula de silicone", url: process.env.AFF_AMAZON || "..." });
  }
  return items;
}



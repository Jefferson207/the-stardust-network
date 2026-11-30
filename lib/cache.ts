import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";

// Las páginas públicas leen la base desde la caché de Next (no en cada visita, que gastaba CPU en
// Vercel). Cualquier cambio guardado (panel, comentarios, señales) la renueva al instante;
// por seguridad también se renueva sola cada 10 minutos.
export const STARDUST_TAG = "stardust-data";

export function cached<T>(read: () => Promise<T>, key: string): () => Promise<T> {
  return unstable_cache(read, [key], { tags: [STARDUST_TAG], revalidate: 600 });
}

export function refreshPublicPages() {
  revalidateTag(STARDUST_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

/** Envuelve un handler que guarda datos: si respondió bien, renueva las páginas públicas. */
export function withRefresh<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    const response = await handler(...args);
    if (response.status < 400) refreshPublicPages();
    return response;
  };
}

import { environment } from '../../environments/environment';

export function resolveProductImageUrl(
  imageUrl: string | null | undefined
): string | null {

  const path = imageUrl?.trim();

  if (!path) return null;

  const baseUrl =
    environment.productApiUrl.replace(/\/+$/, '');

  if (path.startsWith(`${baseUrl}/products/images/`)) {
    return path;
  }

  if (!path.startsWith('/api/products/images/')) {
    return null;
  }

  return `${baseUrl}${path.substring('/api'.length)}`;
}
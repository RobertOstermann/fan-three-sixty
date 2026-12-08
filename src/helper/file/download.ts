/**
 * Saves a `Blob` to the user's computer under `fileName`.
 *
 * @param blob - The file contents.
 * @param fileName - The name to save the file as, including its extension.
 */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);

  downloadUrl(url, fileName);

  // Revoking in the same tick can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Downloads the file at `url` through a temporary link. The browser ignores
 * `fileName` for cross-origin URLs and uses the server's `Content-Disposition`
 * instead.
 *
 * @param url - The file to download.
 * @param fileName - The name to save the file as, including its extension.
 */
export function downloadUrl(url: string, fileName: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Fetches the file at `url` as a `Blob`. Sends no credentials or custom
 * headers, so a cross-origin request stays a simple CORS request without a
 * preflight.
 *
 * @param url - The file to fetch.
 *
 * @returns The file contents.
 * @throws When the request fails or answers with a non-2xx status.
 */
export async function fetchBlob(url: string): Promise<Blob> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch file: ${response.status}`);
  }

  return response.blob();
}

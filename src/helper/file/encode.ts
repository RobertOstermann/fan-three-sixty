/**
 * Reads a file as base64, without the `data:<mime>;base64,` prefix. This is the
 * shape GraphQL `files: [String!]` inputs (e.g. vendor payment receipts) take.
 *
 * @param file - The file to read.
 *
 * @returns The file's contents, base64-encoded.
 */
export function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const dataUri = reader.result as string;
      resolve(dataUri.slice(dataUri.indexOf(",") + 1));
    };
    reader.readAsDataURL(file);
  });
}

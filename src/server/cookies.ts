/** A request's cookies, with their values exactly as sent */
export const readCookies = (request: Request) =>
  new Map(
    (request.headers.get("cookie") ?? "").split("; ").map((pair) => {
      const separator = pair.indexOf("=");

      return [pair.slice(0, separator), pair.slice(separator + 1)];
    }),
  );

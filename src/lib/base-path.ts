const normalizedBase = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Resolve a root-relative application path under the configured deployment base. */
export function appPath(path = "/") {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${suffix}` || "/";
}

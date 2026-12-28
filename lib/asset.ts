/** Prefix for files in /public. Set NEXT_PUBLIC_BASE_PATH only if the site is not at the domain root. */
export const asset = (path: string) => (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + path;

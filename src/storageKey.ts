/**
 * Namespaces a browser storage key to this deployment.
 *
 * The prototype is deployed as a GitHub Pages project site, so several copies
 * of it (product, experiment, any later copy) sit on one host and differ only
 * by path. Browser storage is scoped to the origin, not the path, so without a
 * prefix those copies read and write each other's entries.
 *
 * `BASE_URL` is '/' in dev and '/<repo>/' in a build, so each deployment gets
 * its own namespace with no per repo configuration.
 *
 * This does not separate the Clerk session, which Clerk keys by its own
 * instance. Two copies built with the same publishable key share a sign-in.
 */
export function storageKey(name: string): string {
  return `${import.meta.env.BASE_URL}${name}`;
}

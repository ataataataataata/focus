/**
 * Where the Focus site lives. The extension and the site both read this, so a move to a
 * custom domain only changes this file.
 *
 * GitHub Pages shares one origin between all of a user's repositories, so the origin
 * alone is not enough: always check the path prefix too (PLAN section 5.5).
 */
export const SITE_ORIGIN = 'https://ataataataataata.github.io';
export const SITE_PATH = '/focus/';

/** Hosts accepted during development only. */
export const DEV_HOSTS: readonly string[] = ['localhost', '127.0.0.1'];

import type { Game } from '../types/game.ts';
import { findCollectionBySlug } from './collections.ts';

/**
 * Nama halaman ("#store", "#game/<slug>", "#koleksi/<slug>", "#studio/<slug>", "#library", ...)
 * dipakai untuk rute dan analitik. Alamat halaman publik memakai /g/<slug>/, /koleksi/<slug>/,
 * dan /studio/<slug>/ supaya bisa dibaca mesin pencari; tautan lama /#game/<slug> tetap dikenali.
 */
export function pageFromUrl(): string {
  const { hash, pathname } = window.location;
  if (hash) return hash;
  if (/^\/admin\/?$/.test(pathname)) return '#analytics';
  const prof = pathname.match(/^\/u\/([^/]+)\/?$/)?.[1];
  if (prof) return `#u/${decodeURIComponent(prof)}`;
  const col = pathname.match(/^\/koleksi\/([^/]+)\/?$/)?.[1];
  if (col && findCollectionBySlug(col)) return `#koleksi/${col}`;
  const studio = pathname.match(/^\/studio\/([^/]+)\/?$/)?.[1];
  if (studio) return `#studio/${studio}`;
  const slug = pathname.match(/^\/g\/([^/]+)\/?$/)?.[1];
  return slug ? `#game/${slug}` : '#store';
}

export function urlForPage(page: string): string {
  if (page.startsWith('#game/')) return `/g/${page.slice('#game/'.length)}/`;
  if (page.startsWith('#u/')) return `/u/${encodeURIComponent(page.slice('#u/'.length))}/`;
  if (page.startsWith('#koleksi/')) return `/koleksi/${page.slice('#koleksi/'.length)}/`;
  if (page.startsWith('#studio/')) return `/studio/${page.slice('#studio/'.length)}/`;
  if (page === '#analytics') return '/admin/';
  return page === '#store' ? '/' : `/${page}`;
}

export const HOME_TITLE = 'WarungIndie: 45+ game indie Indonesia gratis di browser';

export const gamePageTitle = (g: Pick<Game, 'title' | 'genres'>) =>
  `${g.title}: game ${g.genres.includes('Horor') ? 'horor ' : ''}gratis di browser | WarungIndie`;

export const collectionPageTitle = (title: string) => `${title} | WarungIndie`;

export const studioPageTitle = (studioName: string) => `Game karya ${studioName} | WarungIndie`;

export const profilePageTitle = (username: string) => `Profil @${username} | WarungIndie`;

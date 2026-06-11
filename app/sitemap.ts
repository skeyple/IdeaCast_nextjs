import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: 'https://landing.skeyple.ru', lastModified: new Date() },
		{ url: 'https://landing.skeyple.ru/podcasts', lastModified: new Date() },
	]
}
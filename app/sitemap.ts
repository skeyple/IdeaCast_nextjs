import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: 'https://ideacast.skeyple.ru', lastModified: new Date() },
		{ url: 'https://ideacast.skeyple.ru/podcasts', lastModified: new Date() },
	]
}
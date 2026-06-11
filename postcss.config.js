module.exports = {
	plugins: {
		"postcss-url": {
			url: (asset) => {
				if (/\.(png|svg)$/.test(asset.url)) {
					return asset.url.replace(/\.(png|svg)$/, ".webp");
				}
				return asset.url;
			},
		},
	},
};
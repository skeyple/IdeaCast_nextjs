import sharp from "sharp";
import { glob } from "glob";
import fs from "fs";

const files = await glob("**/*.{png,svg}");

for (const file of files) {
	const outPath = file.replace(/\.(png|svg)$/, ".webp");

	// Пересоздаём если webp не существует или исходник новее
	if (fs.existsSync(outPath)) {
		const srcMtime = fs.statSync(file).mtimeMs;
		const outMtime = fs.statSync(outPath).mtimeMs;
		if (srcMtime <= outMtime) continue;
	}

	try {
		await sharp(file).webp({ quality: 85 }).toFile(outPath);
		console.log(`✓ ${file} → ${outPath}`);
	} catch (err) {
		console.warn(`✗ ${file}: ${err.message}`);
	}
}
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv, type Plugin } from "vite";
import tailwindcss from "@tailwindcss/vite";

/**
 * SEO dan pratinjau tautan.
 * WhatsApp, Facebook, dan Telegram hanya membaca `og:image` dan `og:url` berbentuk URL absolut.
 * Karena itu, bila `VITE_SITE_URL` diisi, alamat relatif di `index.html` diganti menjadi absolut
 * dan `robots.txt` serta `sitemap.xml` ikut dibuat.
 */
function seo(siteUrl: string): Plugin {
  const base = siteUrl.replace(/\/+$/, "");

  return {
    name: "askara-seo",
    transformIndexHtml: {
      // Dijalankan setelah plugin HTML bawaan Vite, supaya URL absolut tidak diproses ulang sebagai aset.
      order: "post",
      handler(html) {
        if (!base) return html.replace(/\s*<!--SEO_URL-->/, "");

        const urlTags = `\n    <link rel="canonical" href="${base}/" />\n    <meta property="og:url" content="${base}/" />`;

        return html
          .replace(/<!--SEO_URL-->/, urlTags.trim())
          .replace(/content="\/(og-image\.jpg)"/g, `content="${base}/$1"`)
          .replace(/"url": "\/"/g, `"url": "${base}/"`)
          .replace(/"image": "\/(og-image\.jpg)"/g, `"image": "${base}/$1"`)
          .replace(/"logo": "\/(logo-mark\.png)"/g, `"logo": "${base}/$1"`);
      },
    },
    generateBundle() {
      if (!base) {
        this.emitFile({ type: "asset", fileName: "robots.txt", source: "User-agent: *\nAllow: /\n" });
        return;
      }

      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${base}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
      });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = (env.VITE_SITE_URL ?? "").trim();

  if (!siteUrl && mode === "production") {
    console.warn(
      "\n[AskaraFakta] VITE_SITE_URL belum diisi. og:image, og:url, dan canonical tetap relatif," +
        " sehingga pratinjau tautan WhatsApp tidak akan muncul.\n",
    );
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      // React Compiler hanya dipakai saat build: di server pengembangan ia memperlambat
      // transformasi modul sehingga muat pertama terasa berat.
      ...(command === "build" ? [babel({ presets: [reactCompilerPreset()] })] : []),
      seo(siteUrl),
    ],
  };
});

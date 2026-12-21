import { URL } from "node:url";
import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";

const output = new URL("../dist/client/", import.meta.url);
const html = (file) => readFile(new URL(file, output), "utf8");

test("the unprefixed work entry opens the Chinese portfolio gallery", async () => {
  const entry = await html("work/index.html");
  assert.match(entry, /href="\/zh\/work\/"/);
  for (const locale of ["zh", "en"]) {
    const gallery = await html(locale + "/work/index.html");
    assert.match(gallery, /data-gallery/);
    assert.match(gallery, /data-playback/);
  }
});

test("the language entry links to both homepages", async () => {
  const entry = await html("index.html");
  for (const locale of ["zh", "en"]) {
    assert.match(entry, new RegExp('href="/' + locale + '/"'));
  }
});

test("home prioritizes the sky and keeps deferred artwork available without JavaScript", async () => {
  for (const locale of ["zh", "en"]) {
    const home = await html(`${locale}/index.html`);
    const hero = home.match(/<img\b[^>]*class="welcome-sky"[^>]*>/)?.[0];
    assert.ok(hero);
    assert.match(hero, /fetchpriority="high"/);
    const sky = hero.match(/\bsrc="([^"]+)"/)?.[1];
    assert.ok(sky && home.includes(`rel="preload" href="${sky}" as="image"`));

    for (const page of [home, await html(`${locale}/work/index.html`)]) {
      const deferred = Array.from(
        page.matchAll(/<img\b[^>]*\sdata-src="([^"]+)"/g),
        ([, url]) => url,
      );
      assert.ok(deferred.length > 0);
      const fallback = Array.from(
        page.matchAll(/<noscript>\s*<img\b[^>]*\ssrc="([^"]+)"/g),
        ([, url]) => url,
      );
      assert.deepEqual(fallback, deferred);
    }
  }
});

test("notes filters use the same category as the published article", async () => {
  for (const locale of ["zh", "en"]) {
    const list = await html(`${locale}/writing/index.html`);
    const path = `${locale}/writing/ai-tool-boundaries/`;
    const detail = await html(`${path}index.html`);
    const category = detail.match(
      /<span class="reading-category"[^>]*>([^<]+)<\/span>/,
    )?.[1];
    assert.ok(category);
    assert.ok(
      list.includes(`<option value="${category}">${category}</option>`),
    );
    const entry = list
      .split('<li class="notes-entry')
      .find((row) => row.includes(`href="/${path}" data-notes-title-link`));
    assert.ok(entry?.includes(`data-category="${category}"`));
  }
});

for (const locale of ["zh", "en"]) {
  test(
    locale + " pages are generated with their document language",
    async () => {
      for (const page of [
        "",
        "about/",
        "work/",
        "writing/",
        "open-source/",
        "lab/",
        "resume/",
        "contact/",
        "404/",
      ]) {
        const body = await html(locale + "/" + page + "index.html");
        assert.match(
          body,
          new RegExp('<html[^>]* lang="' + locale + '(?:-[^"]+)?"', "i"),
        );
        assert.match(body, /name="robots" content="noindex,nofollow"/);
        assert.doesNotMatch(
          body,
          /data-peek-pair|data-mascot-scene=|data:image\/webp;base64,/,
        );
      }
    },
  );
}

test("static hosting has a 404 document and excludes design sources", async () => {
  assert.match(await html("404.html"), /404/);
  assert.ok(!(await readdir(output)).includes("design"));
});

test("ordinary portfolio projects do not implicitly expose playable bundles", async () => {
  assert.deepEqual(JSON.parse(await html("demo-manifest.json")), {});
});

test("homepage publishes the project gallery without review controls", async () => {
  for (const locale of ["zh", "en"]) {
    assert.ok(
      !(await readdir(new URL(`${locale}/`, output))).includes("home-preview"),
    );
    const home = await html(`${locale}/index.html`);
    assert.match(home, /data-work-gallery/);
    assert.match(home, /id="introduction"/);
    assert.match(home, /href="#featured-work"/);
    assert.match(home, /id="featured-work"/);
    assert.match(home, /id="home-guestbook"/);
    assert.ok(home.includes(`data-feed="/${locale}/guestbook/feed.json"`));
    assert.ok(home.includes(`action="/${locale}/guestbook/#chalkboard-title"`));
    assert.doesNotMatch(
      home,
      /preview-switch|home-preview\/|data-introduction|preview-lost|迷路了？|Lost\?/,
    );
    const titles =
      locale === "zh" ? ["作品", "随笔", "关于"] : ["Work", "Writing", "About"];
    const primary = ["work", "writing", "about"].map(
      (section, index) =>
        `href="/${locale}/${section}/"[^>]*>\\s*${titles[index]}\\s*</a>`,
    );
    const order = new RegExp(primary.join("[\\s\\S]*?"));
    const homeNav = home.match(
      /<nav class="home-nav"[^>]*>[\s\S]*?<\/nav>/,
    )?.[0];
    assert.ok(homeNav);
    assert.match(homeNav, order);
    assert.doesNotMatch(homeNav, /<details\b/);
    const inner = await html(`${locale}/work/index.html`);
    const siteNav = inner.match(
      /<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/,
    )?.[0];
    assert.ok(siteNav);
    assert.match(siteNav, order);
    const menu = siteNav.match(
      /<details class="site-menu"[^>]*>[\s\S]*?<\/details>/,
    )?.[0];
    assert.ok(menu);
    assert.match(menu, order);
  }
});

test("both languages publish public GitHub repository links without contribution counters", async () => {
  const { repositories } = JSON.parse(
    await readFile(
      new URL("../src/data/github-snapshot.json", import.meta.url),
      "utf8",
    ),
  );
  assert.ok(repositories.length > 0);
  for (const locale of ["zh", "en"]) {
    const home = await html(`${locale}/index.html`);
    const detail = await html(`${locale}/open-source/index.html`);
    const about = await html(`${locale}/about/index.html`);
    assert.ok(home.includes(`href="/${locale}/open-source/"`));
    assert.ok(detail.includes('href="https://github.com/yaokairui"'));
    assert.doesNotMatch(
      home + detail + about,
      /data-activity-day|data-contribution|公开贡献快照|Public contribution snapshot/,
    );
    const links = Array.from(
      detail.matchAll(/href="([^"]+)"\s+data-github-repository/g),
      ([, href]) => href,
    );
    assert.deepEqual(
      links.toSorted(),
      repositories.map(({ url }) => url).toSorted(),
    );
  }
});

test("the gallery prints each title once and offers two portrait image sizes", async () => {
  const checked = new Set();
  for (const locale of ["zh", "en"]) {
    const home = await html(`${locale}/index.html`);
    const work = await html(`${locale}/work/index.html`);
    assert.doesNotMatch(home, /class="cover-title"/);
    const covers = work.matchAll(
      /<a\b[^>]*\bdata-exhibit\b[^>]*>[\s\S]*?<\/a>/g,
    );
    for (const [cover] of covers) {
      assert.match(cover, /aria-label="[^"]+"/);
      assert.doesNotMatch(cover, /class="exhibit-title"/);
      for (const format of ["webp", "avif"]) {
        const candidates = cover.matchAll(
          /\bsrcset="([^"]+) 360w, ([^"]+) 640w"/g,
        );
        const pair = Array.from(candidates).find(([, url]) =>
          url.endsWith("." + format),
        );
        assert.ok(pair, `Missing responsive ${format} artwork`);
        for (const [i, src] of pair.slice(1).entries()) {
          if (checked.has(src)) continue;
          checked.add(src);
          const img = await sharp(
            await readFile(new URL(src.slice(1), output)),
          ).metadata();
          assert.equal(img.width, i ? 640 : 360);
          assert.equal(img.height, img.width * 1.5);
        }
      }
    }
  }
  assert.equal(checked.size, 56);
});

test("the portfolio lists every real project and keeps the homepage curated", async () => {
  const featured = ["packaging-review", "visipublish", "deep-research"];
  const remaining = [
    "ai-interview",
    "bundle-commerce-demo",
    "cowcode",
    "douyin-yunke-sync",
    "hongdetang",
    "ins-download",
    "jiejing-agent",
    "videomind-msa",
    "xianyu-fulfillment",
  ];
  for (const locale of ["zh", "en"]) {
    const alternate = locale === "zh" ? "en" : "zh";
    const home = await html(`${locale}/index.html`);
    const work = await html(`${locale}/work/index.html`);
    const catalog = [
      ...featured,
      ...remaining,
      "knowledge-desk",
      "karry-portfolio",
    ];
    assert.match(work, /<h1\b[^>]*id="gallery-title"/);
    assert.match(work, /<a\b[^>]*data-browse="list"[^>]*href="#project-index"/);
    assert.match(
      work,
      /<dialog\b[^>]*data-inspect[^>]*aria-labelledby="[^"]+"/,
    );
    const covers = [
      ...work.matchAll(/<a\b[^>]*\bdata-exhibit\b[^>]*>[\s\S]*?<\/a>/g),
    ].map(([cover]) => cover);
    assert.equal(covers.length, catalog.length);
    for (const slug of catalog) {
      const cover = covers.find((item) =>
        item.includes(`href="/${locale}/work/${slug}/"`),
      );
      assert.ok(
        cover?.includes(`/poster-${slug}.`),
        `Missing cover artwork for ${slug}`,
      );
    }
    const rows = [
      ...work.matchAll(
        /<a class="gallery-index-link gallery-more-link"[^>]*>([\s\S]*?)<\/a>/g,
      ),
    ];
    assert.equal(rows.length, catalog.length - featured.length);
    for (const [, row] of rows)
      assert.match(row, /<img\b[^>]*class="gallery-more-cover"/);
    for (const slug of [...featured, ...remaining]) {
      const path = `/${locale}/work/${slug}/`;
      assert.ok(work.includes(`href="${path}"`), `Missing work link ${path}`);
      assert.equal(home.includes(`href="${path}"`), featured.includes(slug));
      const detail = await html(`${locale}/work/${slug}/index.html`);
      assert.ok(detail.includes(`href="/${alternate}/work/${slug}/"`));
      const screenshots = detail.match(
        /<details[^>]*open[^>]*data-runtime-screenshots[^>]*>(.*?)<\/details>/s,
      )?.[1];
      assert.ok(screenshots, `Missing runtime screenshots at ${path}`);
      const images = [...screenshots.matchAll(/<img src="(\/[^"]+\.webp)"/g)];
      assert.ok(images.length, `Missing screenshot images at ${path}`);
      assert.match(screenshots, /<figcaption\b[^>]*>[^<]+<\/figcaption>/);
      for (const [, image] of images) {
        assert.ok(screenshots.includes(`href="${image}"`));
        await readFile(new URL(image.slice(1), output));
      }
    }
    const packCheck = await html(`${locale}/work/packaging-review/index.html`);
    assert.match(packCheck, /<h1[^>]*>PackCheck/);
    const corporate = await html(`${locale}/work/hongdetang/index.html`);
    assert.ok(corporate.includes('href="https://hdtjk.com/"'));
  }
});

for (const [section, slug] of [
  ["work", "packaging-review"],
  ["writing", "astro-content-workflow"],
]) {
  test(
    section +
      " detail is published in both languages and links to its translation",
    async () => {
      for (const locale of ["zh", "en"]) {
        const alternate = locale === "zh" ? "en" : "zh";
        const detail = await html(`${locale}/${section}/${slug}/index.html`);
        assert.ok(detail.includes(`href="/${alternate}/${section}/${slug}/"`));
        assert.match(detail, /<article\b/);
      }
    },
  );
}

test("demo robots policy suppresses indexing without a configured domain", async () => {
  assert.match(await html("robots.txt"), /Disallow: \//);
  assert.doesNotMatch(await html("sitemap.xml"), /<loc>/);
});

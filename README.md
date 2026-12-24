# Professional Pink Portfolio

The professional portfolio of Brooke, known online as [bigpinkenergy](https://www.instagram.com/bigpinkenergy/): client work in design, video and photography, alongside personal art and making.

Live site: [portfolio.pink](https://portfolio.pink/)

## Pages

| Page            | Shows                                                    |
| --------------- | -------------------------------------------------------- |
| `/`             | All work, newest first                                   |
| `/professional` | Client and commissioned work                             |
| `/personal`     | Personal projects                                        |
| `/about`        | Bio, CV download and contact form                        |
| `/upload`       | Local tool for adding images (disabled on the live site) |

Clicking an item opens it full screen with its title, year and optional description. The "Say hi" tab at the bottom of every page opens the social links, email address and CV download.

There is no CMS. All content lives in this repo, and the site is rebuilt whenever `main` is pushed.

## Getting Started

Requires Node.js 22, the version the deploy uses.

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

## Managing Content

### How Items Are Stored

Items live in two folders, and the folder decides which page an item appears on:

- `public/assets/professional`
- `public/assets/personal`

Each item is a file in one of them, with an entry in that folder's `data.json`:

```json
{
  "fileName": "example.webp",
  "title": "Campaign Lockup - Client Name",
  "date": "2026-01-31",
  "description": "Optional write-up.\n\nA second paragraph."
}
```

- `title`: shown on hover and full screen
- `date`: `YYYY-MM-DD`; items are sorted newest first and only the year is shown
- `description` (optional): shown only full screen, below the year; use `\n` for a new line

To move an item to the other page, move its file, its thumbnail in `public/assets-thumbs` and its `data.json` entry to the other folder. The build fails if a file has no entry or is outside these two folders.

### Add an Image With the Upload Page

1. Run `npm run dev` and open [localhost:3000/upload](http://localhost:3000/upload) in Chrome or Edge.
2. Choose this repo's root folder, fill in the form and submit.
3. Run `npm run optimize:large-images`.

The page converts the image to WebP (including animated GIFs), creates its thumbnail, adds the `data.json` entry and copies the source file into `originals/`.

### Add an Image Manually

1. Put the full-size file in `public/assets/professional` or `public/assets/personal`.
2. Add its entry to that folder's `data.json`.
3. For a `.png`, `.jpg` or `.jpeg`, run `npm run optimize:new-images`. For a `.webp`, run `npm run thumbnails`.
4. Run `npm run optimize:large-images`.

`optimize:new-images` converts the file to WebP, creates its thumbnail, updates `fileName` in `data.json` and moves the source file into `originals/`. Both `optimize` commands accept `-- --dry-run` to list what would change.

### Add a Video

1. Put it in `public/assets/professional` or `public/assets/personal` and add its `data.json` entry.
2. Run `npm run optimize:videos`.

The script needs [ffmpeg](https://ffmpeg.org/download.html) on your PATH, or its location in `FFMPEG_PATH`. It converts videos to H.264 `.mp4`, which plays in every browser, using the smallest version that still closely matches the source. It updates `fileName` if needed and moves the source into `originals/`. Videos that wouldn't shrink by at least 20% are left alone.

Add `-- --dry-run` to see the savings first, or part of a file name to do only that video, such as `npm run optimize:videos -- baubles`.

### Replace the CV

Overwrite `public/cv.pdf`. The current file is a placeholder.

## Commands

| Command                         | What it does                                                        |
| ------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                   | Runs the site locally with the image helper used by the upload page |
| `npm run dev:next`              | Runs the site locally without the helper                            |
| `npm run build`                 | Builds the site and checks that every item has valid metadata       |
| `npm run start`                 | Serves the last `npm run build`, with the helper                    |
| `npm run start:next`            | Serves the last `npm run build`, without the helper                 |
| `npm run build:pages`           | Builds the static site that GitHub Pages serves, into `out/`        |
| `npm run optimize:new-images`   | Converts PNG and JPG items to WebP, with thumbnails                 |
| `npm run optimize:large-images` | Downsizes still WebP items larger than 2400px, in place             |
| `npm run optimize:videos`       | Compresses videos to H.264 (needs ffmpeg)                           |
| `npm run thumbnails`            | Creates missing or out-of-date 420px grid thumbnails                |
| `npm run lint`                  | Runs ESLint                                                         |
| `npm run format`                | Formats the code with Prettier (`format:check` only reports)        |

## Project Structure

- [`src/app`](src/app): routes, global layout and styles, including the brand pink
- [`src/components`](src/components): gallery, full-screen view, menu, social tab and About page
- [`src/lib/assets.ts`](src/lib/assets.ts): reads items, metadata, thumbnails and media dimensions
- [`public/assets`](public/assets): published images and videos, with their `data.json` files
- [`public/assets-thumbs`](public/assets-thumbs): grid thumbnails
- [`originals`](originals): source files, not published
- [`scripts`](scripts): local content and build scripts

Built with [Next.js 16](https://nextjs.org/), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) and [Tailwind CSS 4](https://tailwindcss.com/). The grid uses [`react-virtualized`](https://github.com/bvaughn/react-virtualized), images are processed with [`sharp`](https://sharp.pixelplumbing.com/), and `ffprobe-static` reads video dimensions.

## Deployment

Pushing to `main` runs [`deploy-pages.yml`](.github/workflows/deploy-pages.yml), which builds the static site and publishes it to GitHub Pages. It can also be run by hand from the repo's Actions tab.

The build takes its base path from the repo's Pages settings, which currently use the custom domain `portfolio.pink`. If the domain changes, run the workflow again. Its DNS is on Cloudflare, where the records must stay on "DNS only" so GitHub can renew the HTTPS certificate.

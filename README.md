# Fizikatételek

Physics lessons in Hungarian, with formulas, simulations, worked problems and questions. The site is built with [Docusaurus](https://docusaurus.io/), and the lessons are edited in the browser with [Sveltia CMS](https://sveltiacms.app/), so the author never sees Markdown.

## Development

Needs Node.js 22.19 or newer.

```bash
npm install
npm start          # http://localhost:3000/fiziqai/
npm run build      # the finished site goes to build/
npm run typecheck
```

`npm start` and `npm run build` build the editor first. After changing something in `admin/`, run `npm run admin` and reload the page.

To try the editor on this computer, without GitHub, open <http://localhost:3000/fiziqai/admin/index.html> in Chrome, choose "Munka helyi tárolóval", and select the folder of the project. Saving changes the files in `lessons/` and `static/images/`. The AI needs the Worker too, see [worker/README.md](worker/README.md).

## Structure

| Place              | Content                                                                         |
| ------------------ | ------------------------------------------------------------------------------- |
| `lessons/`         | The lessons and the home page. The editor writes these files.                   |
| `static/images/`   | Images of the lessons                                                           |
| `static/simulations/` | The simulations made with AI in the editor                                   |
| `topics.ts`        | Topics of the menu, in order                                                    |
| `settings.ts`      | Addresses of the site, the repository and the Worker                            |
| `src/simulations/` | The simulations written by hand, each in its own folder                         |
| `src/components/`  | Boxes, questions, chart, and the common parts of the simulations                |
| `src/markdown/`    | Turns the markup of the lessons into components                                 |
| `src/preview/`     | The live preview, which is a page of the site shown within the editor           |
| `admin/`           | The editor: configuration, forms, formula editor and AI. Built to `static/admin` |
| `worker/`          | Cloudflare Worker for the GitHub login, the AI and the unsaved drafts           |

Unsaved text is stored in the browser within about a second, and in the cloud a few seconds later (`admin/draftSync.ts`). It is removed when the lesson is saved, which is a commit to the `main` branch. If a lesson was changed on two devices at once, or saved on one while it had unsaved text on the other, the second version is kept as a new, hidden lesson. The editor works in one tab at a time.

There are two kinds of simulations. Those in `src/simulations/` are components of the site. The author can also have one made with AI in the editor: its code is saved as a text file in `static/simulations/`, and `src/components/simulation/GeneratedSimulation.tsx` runs it in a sandboxed frame, without access to the network or to the login of the author.

The markup of the lessons is described in [admin/markup.md](admin/markup.md), which is also part of the AI instructions.

## Publishing

The repository belongs to the author's GitHub account, and the developer is a collaborator. Only the owner of a personal repository can open its settings, so steps 1–3 need the author's login.

1. Create a public repository, and invite the developer in **Settings → Collaborators**.
2. In **Settings → Pages**, select **GitHub Actions** as the source.
3. Set up the Worker as described in [worker/README.md](worker/README.md).
4. Set the name of the repository, the address of the site and the address of the Worker in `settings.ts` and `worker/wrangler.toml`.
5. Push the `main` branch. Every push publishes the site, and so does every save in the editor, which is at `/admin/` on the site.

Create the repository in the right account at once: the address of a GitHub Pages site changes with its owner.

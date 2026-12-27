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
| `lessons/`         | The lessons, the home page and the guide for the authors (`utmutato.md`). The editor writes these files. |
| `static/images/`   | Images of the lessons                                                           |
| `static/simulations/` | The simulations, one file each                                               |
| `topics.ts`        | Topics of the menu, in order                                                    |
| `statuses.ts`      | Statuses of the lessons, from not started to published                          |
| `settings.ts`      | Addresses of the site, the repository and the Worker                            |
| `src/components/`  | Boxes, questions, chart, and the frame of the simulations                       |
| `src/markdown/`    | Turns the markup of the lessons into components                                 |
| `src/preview/`     | The live preview, which is a page of the site shown within the editor           |
| `admin/`           | The editor: configuration, forms, formula editor and AI. Built to `static/admin` |
| `worker/`          | Cloudflare Worker for the GitHub login, the AI and the unsaved drafts           |

Unsaved text is stored in the browser within about a second, and in the cloud a few seconds later (`admin/draftSync.ts`). It is removed when the lesson is saved, which is a commit to the `main` branch. AI writes the message of the commit in Hungarian, because the editor shows it among the earlier versions of the lesson (`admin/commitMessage.ts`). If a lesson was changed on two devices at once, or saved on one while it had unsaved text on the other, the second version is kept as a new, hidden lesson. The editor works in one tab at a time.

The "Hiba vagy ötlet" button of the editor opens a GitHub issue (`.github/ISSUE_TEMPLATE/feedback.yml`), assigned to the developer. A commit with `Fixes #12` in its message closes it, and GitHub notifies the author.

A simulation is one text file with its HTML, styles and script. The author has them made with AI in the editor, and `src/components/Simulation.tsx` runs them in a sandboxed frame, without access to the page or to the login of the author. It also blocks the network, but not completely: a hostile code could still send out what somebody types into it. The "Szimulációk" button of the editor opens `/szimulaciok`, a page of the site that lists all of them with the lessons that have them (`src/listSimulations.ts`). No other page links to it. The media library only shows the images, because it does not know which lessons have a simulation, and would delete one without a warning.

The simulations are HTML, but their names end in `.html.txt`, so that the server sends them as text, which browsers never run:

- As `.html`, each one would also be a page of its own. Opened directly, it would run outside of the sandboxed frame, at the address where the editor stores the GitHub login, so a bad simulation could read a token that can change the repository.
- An ending of our own, such as `.htmlx`, is only safe while the server labels unknown files as such. Without a label, browsers guess from the content, and would run it as HTML.
- Real `.html` files outside of `static/`, built into the site, would be safe too, but the editor saves new simulations straight into `static/`, so loading, saving and preview would all be more complicated.

The markup of the lessons is described in [admin/markup.md](admin/markup.md), which is also part of the AI instructions.

## Publishing

The repository belongs to the author's GitHub account, and the developer is a collaborator. Only the owner of a personal repository can open its settings, so steps 1–3 need the author's login.

1. Create a public repository, and invite the developer in **Settings → Collaborators**.
2. In **Settings → Pages**, select **GitHub Actions** as the source.
3. Set up the Worker as described in [worker/README.md](worker/README.md).
4. Set the name of the repository, the address of the site and the address of the Worker in `settings.ts` and `worker/wrangler.toml`.
5. Push the `main` branch. Every push publishes the site, and so does every save in the editor, which is at `/admin/` on the site.

6. In **Settings → Rules → Rulesets**, add a branch ruleset for the default branch with only **Restrict deletions** and **Block force pushes**, so that nobody can erase the earlier versions. Do not require pull requests or checks: the editor could not save.

Create the repository in the right account at once: the address of a GitHub Pages site changes with its owner.

## Security

The browser keeps the GitHub login of the author at the address of the site, where every script can read it. So nothing that the author pastes, uploads or gets from the AI may run as a script there: HTML is shown as text, only pictures can be uploaded (no SVG, which can have scripts), and simulations run in a sandboxed frame. The login can only change the content of this repository, not its settings or workflows. The Worker only accepts the logins of this editor, and only from those who can write to the repository.

- Everyone with write access needs two-factor authentication, and so do the Cloudflare and Claude accounts.
- Do not turn on GitHub Pages for another repository of the same account: its scripts could read the login too.
- If a device is lost, its owner revokes the app at <https://github.com/settings/apps/authorizations> and logs in again. Logging out only makes that one browser forget the login.
- Before somebody renames their GitHub account, they have to save every lesson, because the unsaved ones are stored under the old name. The account that owns the repository should not be renamed: anyone could take its old name, and with it the address of the site.
- Before the first save, turn on **Keep my email addresses private** in the settings of a new author's account: the history of the repository is public.

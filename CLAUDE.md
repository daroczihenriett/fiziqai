# Fizikatételek

Hungarian physics lessons for a secondary school student, built with Docusaurus. The author of the lessons is a physics teacher, not a developer, who edits them in the browser at `/admin/`. See README.md for the structure.

## Rules

- All visible text is Hungarian. Code, comments, file names and markup are English.
- Lessons (`lessons/*.md`) are plain Markdown with the blocks described in `admin/markup.md`: no HTML, JSX or imports. Every lesson has a `topic` and a `status` (see `statuses.ts`) in the front matter, and only `status: published` is on the site. `:::note` blocks are notes of the authors: `docusaurus.config.ts` removes them, so they must never get onto the site.
- When adding or changing a block, update all of these together: `admin/markup.md` (also the AI instructions), `src/markdown/remarkLessonBlocks.ts`, `src/theme/MDXComponents.tsx`, `admin/components.ts` (the form in the editor), and `src/preview/templates.ts` (the insert menu).
- The preview must stay identical to the published page: both use the plugins in `src/markdown/`, and any other Markdown plugin has to be added to both `docusaurus.config.ts` and `src/markdown/parseLesson.ts`.
- A mistake in a lesson must never stop the build, because the author does not see the build log. Report it with `file.message()`, so that the editor refuses to save it.
- Unsaved text must never be lost, not even if the browser crashes: this has to be at least as safe as Google Docs. After changing `admin/draftSync.ts` or `admin/patchCms.ts`, test it by reloading, by killing the browser during nonstop typing, offline, in two tabs, and on two devices: typing while the version of the other one arrives, changing both before or during a synchronization, and continuing a draft after a newer version of the lesson has been saved.
- `lessons/utmutato.md` is the guide of the authors. When the editor changes, keep its texts and the names of the buttons in it correct.
- Keep it simple: no new dependency or abstraction unless a lesson or the author needs it now.
- `@sveltia/cms` and `mathlive` are pinned, because `admin/patchCms.ts`, `admin/editorPane.ts`, `admin/editorFixes.ts` and `admin/editor.css` depend on the inner structure of the editor. After an update, check that opening and saving a lesson leaves the untouched parts of the file as they were.
- The site shares its origin with the GitHub token of the author (README.md, Security). Never let text, titles or uploads get into the page as HTML or script, and only publish raster images from the editor. Escape `<` in any JSON within a `<script>`.
- Do not invent links, videos, licences or historical claims. Open and check every source.
- Check `npm run typecheck` and `npm run build`, then look at the page in a browser, in light and dark mode and at phone width.

## Simulations

A simulation is one file in `static/simulations/`: a `<title>`, a `<style>`, the HTML and a `<script>`. The author has them made with AI in the editor (`admin/SimulationDialog.tsx`). To write one by hand, follow the same instructions (`simulationInstructions` in `admin/ai.ts`), with `galilei-lejto.html.txt` as the example. `createPage()` in `src/components/simulationPage.ts` adds the colours of the site and the look of the controls.

The code usually comes from a model, and the site shares its origin with the GitHub token of the author. So it must only ever run in the frame of `src/components/Simulation.tsx`: never add `allow-same-origin` to its `sandbox`, never loosen the content security policies in `simulationPage.ts` and `docusaurus.config.ts`, and never publish the code as `.html` (README.md tells why it is `.html.txt`).

The numbers shown must agree with the text of every lesson that has the simulation.

# Fizikatételek

Hungarian physics lessons for a secondary school student, built with Docusaurus. The author of the lessons is a physics teacher, not a developer, who edits them in the browser at `/admin/`. See README.md for the structure.

## Rules

- All visible text is Hungarian. Code, comments, file names and markup are English.
- Lessons (`lessons/*.md`) are plain Markdown with the blocks described in `admin/markup.md`: no HTML, JSX or imports. Always write `draft: false` or `draft: true` in the front matter: the editor treats a lesson without it as a draft, and would unpublish it when it is saved.
- When adding or changing a block, update all of these together: `admin/markup.md` (also the AI instructions), `src/markdown/remarkLessonBlocks.ts`, `src/theme/MDXComponents.tsx`, `admin/components.ts` (the form in the editor), and `src/preview/templates.ts` (the insert menu).
- The preview must stay identical to the published page: both use the plugins in `src/markdown/`, and any other Markdown plugin has to be added to both `docusaurus.config.ts` and `src/markdown/parseLesson.ts`.
- A mistake in a lesson must never stop the build, because the author does not see the build log. Report it with `file.message()`, so that the editor refuses to save it.
- Unsaved text must never be lost, not even if the browser crashes: this has to be at least as safe as Google Docs. After changing `admin/draftSync.ts` or `admin/patchCms.ts`, test it by reloading, by killing the browser during nonstop typing, offline, in two tabs, and on two devices: typing while the version of the other one arrives, changing both before or during a synchronization, and continuing a draft after a newer version of the lesson has been saved.
- Keep it simple: no new dependency or abstraction unless a lesson or the author needs it now.
- `@sveltia/cms` and `mathlive` are pinned, because `admin/patchCms.ts`, `admin/editorPane.ts`, `admin/editorFixes.ts` and `admin/editor.css` depend on the inner structure of the editor. After an update, check that opening and saving a lesson leaves the untouched parts of the file as they were.
- Do not invent links, videos, licences or historical claims. Open and check every source.
- Check `npm run typecheck` and `npm run build`, then look at the page in a browser, in light and dark mode and at phone width.

## Simulations

The author can have simulations made with AI in the editor (`admin/SimulationDialog.tsx`, instructions in `admin/ai.ts`). Their code comes from a model, and the site shares its origin with the GitHub token of the author, so it must only ever run in the frame of `GeneratedSimulation.tsx`: never add `allow-same-origin` to its `sandbox`, never loosen its content security policy, and never save the code as `.html`.

For anything more demanding, write a component:

1. Create `src/simulations/<name>/index.tsx`, using `galileo-ramp` as the example. The name is English, with hyphens.
2. Add its Hungarian title to `src/simulations/titles.ts`, and the component to `src/simulations/index.tsx`. The editor offers it from then on.
3. Build it from `src/components/simulation`: `SimulationFrame`, `Slider`, `SegmentedControl`, `Switch`, `useTimer`, `formatNumber`.

Conventions:

- Calculate the state from the elapsed time with the exact formula (`s = a/2 · t²`) whenever there is one, instead of stepping a physics engine. Use SI units and real time.
- Keep the physics (constants and pure functions) apart from the drawing at the top of the file, and state the assumptions, e.g. rolling without slipping.
- Draw with SVG in a fixed `viewBox` that is 800 units wide. Take colours from the `--site-*` variables in `src/css/custom.css` so that dark mode works. Only materials such as wood and steel have colours of their own, which must be visible in both modes.
- The numbers shown must agree with the numbers in the lesson that embeds the simulation.
- Nothing starts or makes sound before the user presses the start button, and sound is never the only signal.

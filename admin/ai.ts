import Anthropic from '@anthropic-ai/sdk';

import {getTitle} from '../src/components/simulationPage';
import markup from './markup.md?raw';
import {simulationTitles} from './simulations';
import {workerUrl} from './worker';

export const aiModel = 'claude-opus-5-6';

export const lessonInstructions = `${markup}
The simulations that exist: ${JSON.stringify(simulationTitles)}`;

const formulaInstructions = `You turn a description, a photo or a screenshot into one TeX formula for a Hungarian physics lesson. The description is in Hungarian or English.

Reply with only the TeX: no dollar signs, no explanation, no code fence. It is typeset with KaTeX.
- Copy what the image shows. Do not solve or simplify it.
- Decimal comma: 9,81. Multiplication: \\cdot.
- Units are upright, after a space: 9,81\\ \\mathrm{m/s^2}. Words go in \\text{…}.
- If there are several formulas, put them under each other with \\begin{aligned}.
- Write everything on one line.`;

const partInstructions = `You help a Hungarian physics teacher write lessons for secondary school students. The teacher asks for one part of a lesson, in Hungarian or English.

Reply with only the Markdown of the requested part, as it should appear in the lesson: no explanation, no code fence, nothing that is already in the lesson.
- Write natural Hungarian that a 15-year-old understands, and address the student informally (tegezés). Keep it short.
- The physics must be correct. Recalculate every number, and give results with units and sensible rounding.
- When you change an existing part, keep everything the teacher did not ask to change.
- Do not invent links, images, quotes or historical claims.

${lessonInstructions}`;

const simulationInstructions = `You write small interactive simulations for the lessons of a Hungarian physics teacher, for secondary school students. The teacher describes them in Hungarian or English.

Reply with only the content of the <body>: no explanation, no code fence, no <html>, <head> or <body> tag.
- Begin with <title> and a short Hungarian name, then a <style> if needed, the HTML and one <script>.
- Everything is in this one reply, in plain JavaScript. The network, storage, alert() and external files are blocked.
- The physics must be correct, in SI units and real time. Calculate the state from the elapsed time with the exact formula whenever there is one, or else with small fixed steps. The numbers shown must agree with each other.
- All text is Hungarian, short, and addresses the student informally (tegezés). Decimal comma: toLocaleString('hu-HU'). Tell the assumptions, e.g. no air resistance, in one short sentence at the end.
- Nothing moves or makes sound before the student presses the „Indítás” button. There is also a „Vissza az elejére” button, and changing a slider goes back to the start.
- Draw with one SVG whose viewBox is 800 wide. It is also used on a phone, 320 pixels wide, so texts in it are at least 26 units high and do not overlap at any setting, and nothing leaves the picture.
- Use only these colours, as var(--name) in CSS, because they change in dark mode: --text, --muted, --border, --surface (the background), --primary, --series-1, --series-2, --series-3.
- Buttons, sliders and selects are already styled. Put the buttons in <div class="buttons">, and each slider in a <label> that also shows its value, within <div class="controls">. Results go to <dl class="readouts"> with <div><dt>name</dt><dd>value</dd></div>.
- Keep it simple: what the teacher asked for and nothing else, in at most 200 lines.
- When you change an existing simulation, reply with the whole new version, and keep everything the teacher did not ask to change.`;

const changeInstructions = `You write one entry for the list of the earlier versions of a Hungarian physics lesson, so that its teacher can later find the version they need. You get the parts of the text that were removed and those that were added. A part that was edited is in both: compare the two, and only the difference counts.

Reply in Hungarian, in plain text.

First line: what changed, as a noun phrase of at most 45 characters that starts with a lowercase letter and has no full stop. It is shown after the title of the lesson. If there were several changes, name the most important one or two.

If there were at least two separate changes, add an empty line and then one short line for each, beginning with "- ", at most 5. If there was one change, stop after the first line.

Name the subject of the change, e.g. what the question or the example is about. Do not tell where it is in the lesson, do not mention what stayed the same, and do not mention markup.

Examples of the first line:
új szimuláció a körmozgásról
elírás javítva: „gyorsulás”
új példa a sebességmérőről, pontosabb képlet az útra
törölve a villamosos feladat`;

/** Describes the difference between two versions of a lesson in Hungarian. */
export async function describeChange(
  removed: string,
  added: string,
  timeout: number,
): Promise<string> {
  const message = await createClient().messages.create(
    {
      // Cheap and fast enough to wait for. The Hungarian of Haiku was not good enough.
      model: 'claude-sonnet-5-6',
      max_tokens: 1500,
      output_config: {effort: 'low'},
      system: changeInstructions,
      messages: [
        {role: 'user', content: `<removed>\n${removed}\n</removed>\n\n<added>\n${added}\n</added>`},
      ],
    },
    {timeout, maxRetries: 0},
  );
  return getAnswer(message);
}

export function writeFormula(request: string, photos: File[]): Promise<string> {
  return askClaude(formulaInstructions, request || 'Írd át a képen látható képletet.', photos, 'low');
}

/** Writes a new simulation, or a new version of `code`. */
export async function writeSimulation(
  code: string,
  request: string,
  photos: File[],
): Promise<string> {
  const task = code ? `<simulation>\n${code}\n</simulation>\n\nChange this simulation. ` : '';
  const answer = await askClaude(
    simulationInstructions,
    `${task}The teacher's request: ${request || 'Use the attached image.'}`,
    photos,
    'medium',
  );
  const newCode = answer.replace(/^```\w*\n|\n```$/g, '');
  if (!getTitle(newCode)) {
    throw new Error(`Not a simulation: ${answer}`);
  }
  return newCode;
}

type Lesson = {title: string; body: string};

/** Writes a new part, or a new version of `part`. */
export async function writePart(
  lesson: Lesson,
  part: string,
  request: string,
  photos: File[],
): Promise<string> {
  const context = `<lesson title="${lesson.title}">\n${lesson.body}\n</lesson>`;
  const task = part
    ? `Change this part of the lesson:\n<part>\n${part}\n</part>`
    : 'Write a new part for the lesson.';
  const markdown = await askClaude(
    partInstructions,
    `${context}\n\n${task}\n\nThe teacher's request: ${request || 'Use the attached image.'}`,
    photos,
    'medium',
  );
  // The editor only understands formulas that are on one line
  return markdown.replace(
    /\$\$([^$]+)\$\$/g,
    (_, tex: string) => `$$${tex.trim().replace(/\s*\n\s*/g, ' ')}$$`,
  );
}

async function askClaude(
  system: string,
  request: string,
  photos: File[],
  effort: 'low' | 'medium',
): Promise<string> {
  const message = await createClient()
    .beta.messages.stream({
      model: aiModel,
      max_tokens: 32000,
      output_config: {effort},
      // Another model answers if the safety filter stops the request by mistake
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [
        {
          role: 'user',
          content: [
            ...(await Promise.all(photos.map(toImageBlock))),
            {type: 'text', text: request},
          ],
        },
      ],
    })
    .finalMessage();
  return getAnswer(message);
}

function createClient() {
  return new Anthropic({
    baseURL: workerUrl,
    // The Worker adds the real key, see worker.ts
    apiKey: 'added-by-the-worker',
    dangerouslyAllowBrowser: true,
    fetch: (input, init) => window.fetch(input, init),
  });
}

function getAnswer(message: Anthropic.Message | Anthropic.Beta.BetaMessage): string {
  const answer = message.content
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('')
    .trim();
  if (message.stop_reason !== 'end_turn' || !answer) {
    throw new Error(`Unusable answer: ${message.stop_reason}`);
  }
  return answer;
}

const maxPhotoSize = 1568;

/** Phone photos are much larger than what the model can use. */
async function toImageBlock(photo: File): Promise<Anthropic.Beta.BetaImageBlockParam> {
  const bitmap = await createImageBitmap(photo);
  const scale = Math.min(1, maxPhotoSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  const context = canvas.getContext('2d')!;
  // A JPEG has no transparent pixels, they would turn black
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const [, data] = canvas.toDataURL('image/jpeg', 0.9).split(',');
  return {type: 'image', source: {type: 'base64', media_type: 'image/jpeg', data}};
}

/** What to tell the teacher when a request fails */
export function describeAiError(error: unknown): string {
  console.error(error);
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return 'Lejárt a bejelentkezés. Töltsd újra az oldalt, és próbáld újra! A nem mentett szöveget a szerkesztő vissza tudja állítani.';
  }
  if (
    error instanceof Anthropic.APIError &&
    // The Worker answers 424 if the API key is wrong
    (error.status === 402 || error.status === 424 || /credit balance|usage limits/.test(error.message))
  ) {
    return 'Elfogyott az AI-ra befizetett összeg, vagy nem jó a beállítása. Szólj annak, aki az oldalt karbantartja!';
  }
  if (error instanceof Anthropic.RateLimitError) {
    return 'Az AI most túlterhelt. Próbáld újra egy perc múlva!';
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return 'Nem érhető el az AI. Van internetkapcsolat?';
  }
  return 'Az AI most nem tudott válaszolni. Próbáld újra!';
}

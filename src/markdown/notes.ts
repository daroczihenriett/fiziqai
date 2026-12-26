/** `:::note` is a note of the authors to each other, which only the editor shows. */
const note = /^:::note\n[\s\S]*?\n:::$\n*/gm;

export function removeNotes(body: string): string {
  return body.replace(note, '');
}

export function countNotes(body: string): number {
  return body.match(note)?.length ?? 0;
}

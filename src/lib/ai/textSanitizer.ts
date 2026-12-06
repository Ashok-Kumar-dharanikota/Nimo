export function stripStopSequences(
  text: string,
  stopSequences: string[]
): { cleaned: string; hitStop: boolean } {
  let cutIndex = -1;
  for (const seq of stopSequences) {
    const idx = text.indexOf(seq);
    if (idx !== -1 && (cutIndex === -1 || idx < cutIndex)) {
      cutIndex = idx;
    }
  }

  const regexMatch = text.match(/\n(?:User|Human|Assistant|\[User|Reflection|Nimo|Title):/i);
  if (regexMatch && regexMatch.index !== undefined) {
    if (cutIndex === -1 || regexMatch.index < cutIndex) {
      cutIndex = regexMatch.index;
    }
  }

  if (cutIndex !== -1) {
    return { cleaned: text.slice(0, cutIndex).trim(), hitStop: true };
  }
  return { cleaned: text, hitStop: false };
}

export function repairAndParseJson<T>(
  raw: string,
  validate: (parsed: unknown) => T | null
): T | null {
  const withoutFences = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const firstObj = withoutFences.indexOf('{');
  const firstArr = withoutFences.indexOf('[');
  const start =
    firstObj === -1
      ? firstArr
      : firstArr === -1
        ? firstObj
        : Math.min(firstObj, firstArr);

  const candidate = start === -1 ? withoutFences : withoutFences.slice(start);
  const endChar = candidate.startsWith('[') ? ']' : '}';
  const end = candidate.lastIndexOf(endChar);
  const sliced = end !== -1 ? candidate.slice(0, end + 1) : candidate;

  const repaired = sliced.replace(/,\s*([}\]])/g, '$1');

  try {
    return validate(JSON.parse(repaired));
  } catch {
    return null;
  }
}

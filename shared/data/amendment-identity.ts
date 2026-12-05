/** Un número único y un grupo explícito son necesarios para cotejar una enmienda. */
export function singleAmendment(subsection: readonly string[]) {
  const numbers = subsection.flatMap(part => {
    const match = /^\s*Enmienda\s+(\d{1,4})\.?\s*$/i.exec(part);
    return match ? [Number(match[1])] : [];
  });
  const groups = subsection.flatMap(part => {
    const match = /\b(?:por el|del)\s+(Grupo Parlamentario .+?)\.?$/i.exec(part);
    return match ? [match[1]!.trim()] : [];
  });
  return numbers.length === 1 && groups.length === 1 && numbers[0]! > 0
    ? { number: numbers[0]!, group: groups[0]! } : undefined;
}

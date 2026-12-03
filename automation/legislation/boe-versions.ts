export function selectBoeVersions<T extends { modifyingId: string; publicationDate: string | null }>(
  versions: readonly T[], modifyingId: string, publishedOn: string,
) {
  const matches = versions.map((item, index) => ({ item, index }))
    .filter(({ item }) => item.modifyingId === modifyingId && item.publicationDate === publishedOn);
  const match = matches.length === 1 ? matches[0] : undefined;
  return match ? { before: versions[match.index - 1] ?? null, after: match.item } : null;
}

type VoteListPosition = {
  path: string;
  origin: string;
  destination: string;
  id: string;
  y: number;
  offset: number;
};

// Keep this only in the current app session, not in saved searches or shared links.
let saved: VoteListPosition | undefined;

export function rememberVoteListPosition(position: VoteListPosition) {
  saved = position;
}

export function followVoteListNavigation(from: string, to: string) {
  if (!saved) return;
  if (from === saved.origin && to === saved.destination) return;
  if (from === saved.destination && (to === saved.origin || to === saved.path.split('?')[0])) return;
  saved = undefined;
}

export function takeVoteListPosition(path: string) {
  const position = saved;
  saved = undefined;
  return position?.path === path ? position : undefined;
}

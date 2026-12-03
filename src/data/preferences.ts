import { useState } from 'react';

export const topicsKey = 'observatorio-topics-v1';
let sessionTopics: string[] | undefined;
let canPersist = true;

export function loadTopics(storage: Pick<Storage, 'getItem'>) {
  try {
    const raw: unknown = JSON.parse(storage.getItem(topicsKey) ?? '[]');
    return Array.isArray(raw) ? [...new Set(raw.filter((entry): entry is string =>
      typeof entry === 'string' && entry.length > 0 && entry.length <= 160).slice(0, 100))] : [];
  } catch {
    return [];
  }
}

function savedTopics() {
  if (sessionTopics) return sessionTopics;
  try { return loadTopics(window.localStorage); } catch { return []; }
}

export function useTopicPreferences() {
  const [topics, setTopics] = useState(savedTopics);
  const [persistent, setPersistent] = useState(canPersist);
  function toggle(topic: string) {
    const next = topics.includes(topic) ? topics.filter((entry) => entry !== topic) : [...topics, topic];
    sessionTopics = next;
    setTopics(next);
    try { window.localStorage.setItem(topicsKey, JSON.stringify(next)); }
    catch { canPersist = false; setPersistent(false); }
  }
  return { topics, toggle, persistent };
}

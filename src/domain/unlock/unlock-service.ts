export type UnlockableContent = {
  id: string;
  title: string;
  unlockAfterDistinctDays: number;
};

export type SessionCompletion = {
  sessionRunId: string;
  contentId: string;
  completedAt: string;
  localDate: string;
};

export function getDistinctCompletionDays(completions: SessionCompletion[]) {
  return [...new Set(completions.map((completion) => completion.localDate))].sort();
}

export function evaluateUnlocks(
  completions: SessionCompletion[],
  content: UnlockableContent[],
  alreadyUnlockedIds: string[] = []
) {
  const distinctDays = getDistinctCompletionDays(completions);
  const unlocked = new Set(alreadyUnlockedIds);
  const newlyUnlockedIds: string[] = [];

  content.forEach((item) => {
    if (item.unlockAfterDistinctDays <= distinctDays.length && !unlocked.has(item.id)) {
      unlocked.add(item.id);
      newlyUnlockedIds.push(item.id);
    }
  });

  return {
    distinctDays,
    progressDays: distinctDays.length,
    unlockedContentIds: [...unlocked],
    newlyUnlockedIds,
  };
}

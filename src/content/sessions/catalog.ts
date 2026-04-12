import { UnlockableContent } from '@/domain/unlock/unlock-service';

export type MeditationStep = {
  id: string;
  text: string;
  seconds: number;
};

export type MeditationContent = UnlockableContent & {
  description: string;
  durationLabel: string;
  steps: MeditationStep[];
};

export const meditationCatalog: MeditationContent[] = [
  {
    id: 'starter-breath',
    title: '三分钟呼吸安定',
    description: '第一次练习，只需要跟着节奏呼吸、放慢注意力。',
    durationLabel: '约 3 分钟',
    unlockAfterDistinctDays: 0,
    steps: [
      { id: 'settle', text: '坐稳或站稳，把肩膀轻轻放松。先不用追求完全安静，只要愿意停下来就够了。', seconds: 30 },
      { id: 'breath', text: '把注意力放在呼吸上。吸气时默念“吸进来”，呼气时默念“慢慢放掉”。', seconds: 60 },
      { id: 'body', text: '留意额头、下巴、肩膀和手臂，把多余的紧绷一点点放开。', seconds: 45 },
      { id: 'close', text: '最后做三次更慢的呼吸，把此刻的平静感带回接下来的一天。', seconds: 45 },
    ],
  },
  {
    id: 'evening-reset',
    title: '晚间舒缓放松',
    description: '完成 3 个不同日期的练习后解锁，适合在晚上给大脑降速。',
    durationLabel: '约 4 分钟',
    unlockAfterDistinctDays: 3,
    steps: [
      { id: 'arrive', text: '把手机放在一边，给自己一个只属于现在的短暂停顿。', seconds: 45 },
      { id: 'release', text: '每次呼气都想象把白天残留的紧张一点点放下。', seconds: 70 },
      { id: 'soften', text: '把注意力放到胸口和腹部，允许自己慢下来，不用立刻解决所有事情。', seconds: 70 },
      { id: 'rest', text: '最后提醒自己：今天已经做了能做的，现在可以先休息。', seconds: 55 },
    ],
  },
];

export function getMeditationContent(contentId?: string) {
  return meditationCatalog.find((item) => item.id === contentId) ?? meditationCatalog[0];
}

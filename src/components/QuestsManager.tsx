import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input, Label, Select, Textarea } from './ui/Input';
import type { PlayerData, Quest } from './SoloLevelingApp';
import { ATTRIBUTE_CONFIG, RANK_CONFIG } from './SoloLevelingApp';

interface Props {
  playerData: PlayerData;
  onCreateQuest: (quest: Omit<Quest, 'id' | 'createdAt' | 'completed' | 'progress'>) => void;
  onUpdateQuestProgress: (questId: string, progress: number) => void;
  onCompleteQuest: (questId: string) => void;
}

const QuestsManager: React.FC<Props> = ({ playerData, onCreateQuest, onUpdateQuestProgress, onCompleteQuest }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [attribute, setAttribute] = useState<keyof typeof ATTRIBUTE_CONFIG>('Strength');
  const [rank, setRank] = useState<keyof typeof RANK_CONFIG>('E');
  const [rewardXP, setRewardXP] = useState<number>(100);

  const create = () => {
    if (!name.trim()) return;
    const objectives = objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    onCreateQuest({
      name,
      description,
      objectives,
      attribute,
      rank,
      rewards: { xp: rewardXP },
      completed: false,
    } as any);
    setName('');
    setDescription('');
    setObjectivesText('');
  };

  const active = playerData.quests.filter((q) => !q.completed);
  const completed = playerData.quests.filter((q) => q.completed);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Quest</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Quest name" />
            </div>
            <div>
              <Label>Attribute</Label>
              <Select value={attribute} onChange={(e) => setAttribute(e.target.value as any)}>
                {Object.keys(ATTRIBUTE_CONFIG).map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Rank</Label>
              <Select value={rank} onChange={(e) => setRank(e.target.value as any)}>
                {Object.keys(RANK_CONFIG).map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Reward XP</Label>
              <Input type="number" value={rewardXP} onChange={(e) => setRewardXP(parseInt(e.target.value || '0', 10))} />
            </div>
            <div className="md:col-span-3">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="md:col-span-3">
              <Label>Objectives (one per line)</Label>
              <Textarea value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} placeholder={'e.g.\nRun 5km\nDo 50 pushups'} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={create}>Add Quest</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Active Quests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {active.length === 0 && <div className="text-sm text-muted-foreground">No active quests.</div>}
            {active.map((q) => (
              <div key={q.id} className="rounded-md border border-border p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{q.name}</div>
                    <div className="text-xs text-muted-foreground">{q.rank}-rank • {q.attribute}</div>
                  </div>
                  <div className="text-sm">{q.rewards.xp} XP</div>
                </div>
                <div className="text-sm text-muted-foreground mt-2">{q.description}</div>
                <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                  {q.objectives.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={q.progress}
                    onChange={(e) => onUpdateQuestProgress(q.id, parseInt(e.target.value, 10))}
                  />
                  <div className="text-sm text-muted-foreground w-12 text-right">{q.progress}%</div>
                  <Button size="sm" onClick={() => onCompleteQuest(q.id)} disabled={q.progress < 100}>Complete</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Completed Quests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {completed.length === 0 && <div className="text-sm text-muted-foreground">No completed quests.</div>}
            {completed.map((q) => (
              <div key={q.id} className="rounded-md border border-border p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{q.name}</div>
                    <div className="text-xs text-muted-foreground">{q.rank}-rank • {q.attribute}</div>
                  </div>
                  <div className="text-sm">{q.rewards.xp} XP</div>
                </div>
                <div className="text-xs text-muted-foreground">Completed at {q.completedAt ? new Date(q.completedAt).toLocaleString() : ''}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default QuestsManager;
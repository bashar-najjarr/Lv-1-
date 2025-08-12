import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input, Label, Select, Textarea } from './ui/Input';
import type { PlayerData, Task } from './SoloLevelingApp';
import { ATTRIBUTE_CONFIG, RANK_CONFIG } from './SoloLevelingApp';

interface Props {
  playerData: PlayerData;
  onCreateTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  onCompleteTask: (taskId: string) => void;
}

const TasksManager: React.FC<Props> = ({ playerData, onCreateTask, onCompleteTask }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<Task['type']>('Daily');
  const [attribute, setAttribute] = useState<keyof typeof ATTRIBUTE_CONFIG>('Strength');
  const [rank, setRank] = useState<keyof typeof RANK_CONFIG>('E');
  const [xp, setXp] = useState<number>(10);
  const [description, setDescription] = useState('');

  const create = () => {
    if (!name.trim()) return;
    onCreateTask({ name, type, attribute, rank, xp, description, completed: false } as any);
    setName('');
    setDescription('');
  };

  const completedToday = useMemo(() => {
    const today = new Date().toDateString();
    return playerData.tasks.filter((t) => t.completedAt && new Date(t.completedAt).toDateString() === today).length;
  }, [playerData.tasks]);

  const xpToday = useMemo(() => {
    const today = new Date().toDateString();
    return playerData.tasks
      .filter((t) => t.completedAt && new Date(t.completedAt).toDateString() === today)
      .reduce((sum, t) => sum + Math.floor(t.xp * ((RANK_CONFIG as any)[t.rank]?.multiplier || 1)), 0);
  }, [playerData.tasks]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Task</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Task name" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onChange={(e) => setType(e.target.value as Task['type'])}>
                <option>Daily</option>
                <option>Weekly</option>
                <option>One-time</option>
              </Select>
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
              <Label>XP</Label>
              <Input type="number" value={xp} onChange={(e) => setXp(parseInt(e.target.value || '0', 10))} />
            </div>
            <div className="md:col-span-3">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Task details" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={create}>Add Task</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {playerData.tasks.length === 0 && (
              <div className="text-sm text-muted-foreground">No tasks yet. Create one!</div>
            )}
            {playerData.tasks.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-md border border-border p-3">
                <div>
                  <div className="font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.type} • {t.attribute} • {t.rank}-rank
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-sm text-muted-foreground">{t.xp} XP</div>
                  <Button size="sm" disabled={t.completed} onClick={() => onCompleteTask(t.id)}>
                    {t.completed ? 'Completed' : 'Complete'}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div>Completed Today: {completedToday}</div>
            <div>XP Earned Today: {xpToday}</div>
            <div>Total Tasks: {playerData.tasks.length}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TasksManager;
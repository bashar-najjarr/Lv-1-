import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Progress } from './ui/Progress';
import { ICON_MAP, StrengthIcon, IntelligenceIcon, IncomeIcon, ContentCreationIcon, DisciplineIcon } from './AttributeIcons';
import TasksManager from './TasksManager';
import QuestsManager from './QuestsManager';
import AttributesManager from './AttributesManager';
import AnalyticsManager from './AnalyticsManager';
import SettingsManager from './SettingsManager';
import { useToast } from './ui/Toast';

export interface Attribute {
  level: number;
  xp: number;
  color: string;
  iconName: keyof typeof ICON_MAP;
  glowClass: string;
}

export interface Task {
  id: string;
  name: string;
  type: 'Daily' | 'Weekly' | 'One-time';
  attribute: keyof typeof ATTRIBUTE_CONFIG;
  rank: keyof typeof RANK_CONFIG;
  xp: number;
  completed: boolean;
  completedAt?: string;
  description?: string;
  createdAt: string;
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  objectives: string[];
  attribute: keyof typeof ATTRIBUTE_CONFIG;
  rank: keyof typeof RANK_CONFIG;
  rewards: { xp: number; items?: string[] };
  progress: number; // 0..100
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  attribute: keyof typeof ATTRIBUTE_CONFIG;
  bonus: string;
  equipped: boolean;
}

export interface PlayerData {
  attributes: Record<string, Attribute>;
  totalLevel: number;
  totalXP: number;
  rank: keyof typeof RANK_CONFIG | 'E';
  tasks: Task[];
  quests: Quest[];
  storeItems: StoreItem[];
  availableXP: number;
  systemMessages: string[];
}

export const ATTRIBUTE_CONFIG = {
  Strength: {
    color: 'text-red-500',
    bgColor: 'bg-gradient-to-br from-red-500/20 to-red-600/10',
    glowClass: 'glow-strength',
    iconName: 'StrengthIcon',
    progressClass: 'progress-bar-strength',
    cardClass: 'attribute-card-strength',
  },
  Intelligence: {
    color: 'text-indigo-500',
    bgColor: 'bg-gradient-to-br from-indigo-500/20 to-indigo-600/10',
    glowClass: 'glow-intelligence',
    iconName: 'IntelligenceIcon',
    progressClass: 'progress-bar-intelligence',
    cardClass: 'attribute-card-intelligence',
  },
  Income: {
    color: 'text-amber-500',
    bgColor: 'bg-gradient-to-br from-amber-500/20 to-amber-600/10',
    glowClass: 'glow-income',
    iconName: 'IncomeIcon',
    progressClass: 'progress-bar-income',
    cardClass: 'attribute-card-income',
  },
  'Content Creation': {
    color: 'text-sky-500',
    bgColor: 'bg-gradient-to-br from-sky-500/20 to-sky-600/10',
    glowClass: 'glow-content',
    iconName: 'ContentCreationIcon',
    progressClass: 'progress-bar-content',
    cardClass: 'attribute-card-content',
  },
  Discipline: {
    color: 'text-emerald-500',
    bgColor: 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10',
    glowClass: 'glow-discipline',
    iconName: 'DisciplineIcon',
    progressClass: 'progress-bar-discipline',
    cardClass: 'attribute-card-discipline',
  },
} as const;

export const RANK_CONFIG = {
  E: { class: 'rank-e', levels: [0, 10], multiplier: 1.0 },
  D: { class: 'rank-d', levels: [11, 20], multiplier: 1.2 },
  C: { class: 'rank-c', levels: [21, 30], multiplier: 1.4 },
  B: { class: 'rank-b', levels: [31, 40], multiplier: 1.6 },
  A: { class: 'rank-a', levels: [41, 50], multiplier: 1.8 },
  S: { class: 'rank-s', levels: [51, 60], multiplier: 2.0 },
  National: { class: 'rank-national', levels: [100, 999], multiplier: 3.0 },
} as const;

export const RANK_XP_BASE: Record<keyof typeof RANK_CONFIG, number> = {
  E: 10,
  D: 15,
  C: 20,
  B: 30,
  A: 40,
  S: 50,
  National: 100,
} as any;

export const RANK_XP_REWARDS: Record<keyof typeof RANK_CONFIG, number> = {
  E: 50,
  D: 100,
  C: 200,
  B: 400,
  A: 600,
  S: 1000,
  National: 3000,
} as any;

export const ATTRIBUTE_DESCRIPTIONS: Record<string, string> = {
  Strength:
    'Physical power and endurance. Increase through exercise and physical challenges.',
  Intelligence:
    'Mental capacity and knowledge. Develop through learning and problem-solving.',
  Income:
    'Financial growth and business acumen. Build through career and investment tasks.',
  'Content Creation':
    'Creative output and digital presence. Enhance through content production.',
  Discipline:
    'Self-control and consistency. Strengthen through habit formation and goal achievement.',
};

const INITIAL_DATA: PlayerData = {
  attributes: {
    Strength: {
      level: 0,
      xp: 0,
      color: 'text-red-500',
      iconName: 'StrengthIcon',
      glowClass: 'glow-strength',
    },
    Intelligence: {
      level: 0,
      xp: 0,
      color: 'text-indigo-500',
      iconName: 'IntelligenceIcon',
      glowClass: 'glow-intelligence',
    },
    Income: {
      level: 0,
      xp: 0,
      color: 'text-amber-500',
      iconName: 'IncomeIcon',
      glowClass: 'glow-income',
    },
    'Content Creation': {
      level: 0,
      xp: 0,
      color: 'text-sky-500',
      iconName: 'ContentCreationIcon',
      glowClass: 'glow-content',
    },
    Discipline: {
      level: 0,
      xp: 0,
      color: 'text-emerald-500',
      iconName: 'DisciplineIcon',
      glowClass: 'glow-discipline',
    },
  },
  totalLevel: 0,
  totalXP: 0,
  rank: 'E',
  tasks: [],
  quests: [],
  storeItems: [
    {
      id: '1',
      name: 'Strength Enhancer',
      description: '+10% Strength XP for all tasks',
      cost: 100,
      attribute: 'Strength',
      bonus: '+10% Strength XP',
      equipped: false,
    },
    {
      id: '2',
      name: 'Focus Crystal',
      description: '+15% Intelligence XP boost',
      cost: 150,
      attribute: 'Intelligence',
      bonus: '+15% Intelligence XP',
      equipped: false,
    },
  ],
  availableXP: 0,
  systemMessages: [
    'Welcome, Shadow Monarch! Your journey begins at Level 0.',
    'Complete tasks to gain XP and level up your attributes.',
    'Reach higher ranks to unlock powerful abilities!',
  ],
};

const ATTRIBUTE_COLORS: Record<string, string> = {
  Strength: '#ef4444',
  Intelligence: '#6366f1',
  Income: '#f59e0b',
  'Content Creation': '#0ea5e9',
  Discipline: '#10b981',
};

function getRankFromLevel(level: number): keyof typeof RANK_CONFIG | 'E' {
  for (const [rank, config] of Object.entries(RANK_CONFIG)) {
    const [min, max] = config.levels as [number, number];
    if (level >= min && level <= max) return rank as keyof typeof RANK_CONFIG;
  }
  return 'E';
}

const tabs: Array<{ key: string; label: string }> = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'quests', label: 'Quests' },
  { key: 'attributes', label: 'Attributes' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'settings', label: 'Settings' },
];

const SoloLevelingApp: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [playerData, setPlayerData] = useState<PlayerData>(() => INITIAL_DATA);

  // Load saved
  useEffect(() => {
    const saved = localStorage.getItem('soloLevelingData');
    if (saved) {
      const loaded = JSON.parse(saved);
      Object.keys(ATTRIBUTE_CONFIG).forEach((attr) => {
        if (!loaded.attributes[attr]) {
          loaded.attributes[attr] = {
            level: 0,
            xp: 0,
            color: (ATTRIBUTE_CONFIG as any)[attr].color,
            iconName: (ATTRIBUTE_CONFIG as any)[attr].iconName,
            glowClass: (ATTRIBUTE_CONFIG as any)[attr].glowClass,
          } as Attribute;
        }
      });
      setPlayerData(loaded);
    }
  }, []);

  // Persist
  useEffect(() => {
    localStorage.setItem('soloLevelingData', JSON.stringify(playerData));
  }, [playerData]);

  // Helpers
  const addSystemMessage = (message: string) => {
    setPlayerData((prev) => ({
      ...prev,
      systemMessages: [message, ...prev.systemMessages.slice(0, 4)],
    }));
  };

  const recalcTotalsAndRank = (next: PlayerData): PlayerData => {
    const totalXP = Object.values(next.attributes).reduce((sum, a) => sum + a.xp, 0);
    const totalLevel = Object.values(next.attributes).reduce(
      (sum, a) => sum + Math.floor(a.xp / 100),
      0
    );
    const rank = getRankFromLevel(totalLevel);
    const prevRank = next.rank;
    next.totalXP = totalXP;
    next.totalLevel = totalLevel;
    next.rank = rank;
    if (rank !== prevRank) {
      addSystemMessage(`🌟 RANK UP! You are now ${rank}-rank! The Shadow Monarch grows stronger!`);
      toast({ title: 'RANK UP!', description: `You've achieved ${rank}-rank status!`, className: 'particle-burst glow-rank' });
    }
    return { ...next };
  };

  // Task complete
  const completeTask = (taskId: string) => {
    setPlayerData((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task || task.completed) return prev;
      const attribute = prev.attributes[task.attribute];
      const rankMultiplier = (RANK_CONFIG as any)[task.rank]?.multiplier || 1.0;
      let finalXP = Math.floor(task.xp * rankMultiplier);
      // Equipment bonuses
      const equippedForAttr = prev.storeItems.filter((i) => i.equipped && i.attribute === task.attribute);
      for (const item of equippedForAttr) {
        if (item.attribute === 'Strength' && item.id === '1') finalXP = Math.floor(finalXP * 1.1);
        if (item.attribute === 'Intelligence' && item.id === '2') finalXP = Math.floor(finalXP * 1.15);
      }

      attribute.xp += finalXP;
      const newLevel = Math.floor(attribute.xp / 100);
      if (newLevel > attribute.level) {
        attribute.level = newLevel;
        addSystemMessage(`🎉 ${task.attribute} leveled up! Now Level ${newLevel}!`);
        toast({ title: 'Level Up!', description: `${task.attribute} reached Level ${newLevel}!`, className: 'particle-burst' });
      }

      const updatedTasks = prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: true, completedAt: new Date().toISOString() } : t));
      const next: PlayerData = {
        ...prev,
        tasks: updatedTasks,
        attributes: { ...prev.attributes, [task.attribute]: { ...attribute } },
        availableXP: prev.availableXP + finalXP,
      };
      return recalcTotalsAndRank(next);
    });
  };

  const createTask = (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    setPlayerData((prev) => ({
      ...prev,
      tasks: [
        {
          ...task,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          completed: false,
        },
        ...prev.tasks,
      ],
    }));
  };

  const createQuest = (quest: Omit<Quest, 'id' | 'createdAt' | 'completed' | 'progress'>) => {
    setPlayerData((prev) => ({
      ...prev,
      quests: [
        {
          ...quest,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          completed: false,
          progress: 0,
        },
        ...prev.quests,
      ],
    }));
    addSystemMessage(`New ${quest.rank}-rank quest '${quest.name}' has been created! The Shadow Monarch accepts the challenge!`);
  };

  const updateQuestProgress = (questId: string, progress: number) => {
    setPlayerData((prev) => ({
      ...prev,
      quests: prev.quests.map((q) => (q.id === questId ? { ...q, progress: Math.max(0, Math.min(100, progress)) } : q)),
    }));
  };

  const completeQuest = (questId: string) => {
    setPlayerData((prev) => {
      const quest = prev.quests.find((q) => q.id === questId);
      if (!quest || quest.completed) return prev;
      const rewardXPBase = quest.rewards.xp;
      const rankMultiplier = (RANK_CONFIG as any)[quest.rank]?.multiplier || 1.0;
      const finalXP = Math.floor(rewardXPBase * rankMultiplier);

      const attr = prev.attributes[quest.attribute];
      attr.xp += finalXP;
      const newLevel = Math.floor(attr.xp / 100);
      if (newLevel > attr.level) {
        attr.level = newLevel;
        addSystemMessage(`🎉 ${quest.attribute} leveled up! Now Level ${newLevel}!`);
        toast({ title: 'Level Up!', description: `${quest.attribute} reached Level ${newLevel}!`, className: 'particle-burst' });
      }

      const updatedQuests = prev.quests.map((q) =>
        q.id === questId ? { ...q, completed: true, progress: 100, completedAt: new Date().toISOString() } : q
      );
      addSystemMessage(`Quest '${quest.name}' completed! The Shadow Monarch grows stronger! +${finalXP} XP!`);
      toast({ title: 'Quest Completed!', description: `${quest.name} - ${finalXP} XP earned!`, className: 'particle-burst glow-rank' });

      const next: PlayerData = {
        ...prev,
        quests: updatedQuests,
        attributes: { ...prev.attributes, [quest.attribute]: { ...attr } },
        availableXP: prev.availableXP + finalXP,
      };
      return recalcTotalsAndRank(next);
    });
  };

  const onPurchaseItem = (itemId: string) => {
    setPlayerData((prev) => {
      const item = prev.storeItems.find((i) => i.id === itemId);
      if (!item) return prev;
      if (prev.availableXP < item.cost) return prev;
      const next: PlayerData = {
        ...prev,
        availableXP: prev.availableXP - item.cost,
        storeItems: prev.storeItems.map((i) => (i.id === itemId ? { ...i, equipped: true } : i)),
      };
      addSystemMessage(`New enhancement item '${item.name}' added to the Shadow Forge!`);
      return next;
    });
  };

  const onEquipToggle = (itemId: string, equipped: boolean) => {
    setPlayerData((prev) => ({
      ...prev,
      storeItems: prev.storeItems.map((i) => (i.id === itemId ? { ...i, equipped } : i)),
    }));
  };

  const exportData = () => {
    const dataBlob = new Blob([JSON.stringify(playerData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solo-leveling-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        localStorage.setItem('soloLevelingData', JSON.stringify(importedData));
        window.location.reload();
      } catch (error) {
        toast({ title: 'Import Failed', variant: 'destructive' });
      }
    };
    reader.readAsText(file);
  };

  const resetProgress = () => {
    setPlayerData(INITIAL_DATA);
    localStorage.setItem('soloLevelingData', JSON.stringify(INITIAL_DATA));
  };

  const attributesEntries = useMemo(() => Object.entries(playerData.attributes), [playerData.attributes]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card/40 backdrop-blur supports-[backdrop-filter]:bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-6 flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">Solo Leveling System</div>
            <div className="text-sm text-muted-foreground">Welcome back, Shadow Monarch</div>
          </div>
          <div className="flex items-center gap-4">
            <div className="rank-badge glow-rank">{playerData.rank}</div>
            <Card className="px-4 py-2">
              <div className="text-xs text-muted-foreground">Total Level</div>
              <div className="text-xl font-semibold">{playerData.totalLevel}</div>
            </Card>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <nav className="mb-6 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Button
              key={t.key}
              variant={activeTab === t.key ? 'default' : 'secondary'}
              onClick={() => setActiveTab(t.key)}
              className="rounded-full"
            >
              {t.label}
            </Button>
          ))}
        </nav>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm text-muted-foreground">Hunter Status</div>
                    <div className="rank-badge">{playerData.rank}</div>
                  </div>
                  <div className="text-2xl font-semibold mb-2">Shadow Monarch</div>
                  <div className="text-sm text-muted-foreground">Total XP: {playerData.totalXP}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Mana Crystals</div>
                  <div className="gradient-mana h-16 rounded-md glow-rank flex items-center justify-center text-foreground font-semibold">
                    Available XP: {playerData.availableXP}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Recent Activity</div>
                  <ul className="space-y-1 text-sm max-h-24 overflow-auto pr-2">
                    {playerData.systemMessages.map((m, i) => (
                      <li key={i} className="text-muted-foreground">{m}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div>
              <div className="text-lg font-semibold mb-3">Attributes</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {attributesEntries.map(([name, attr]) => {
                  const Icon = (ICON_MAP as any)[attr.iconName] as typeof StrengthIcon;
                  const progress = attr.xp % 100;
                  const config = (ATTRIBUTE_CONFIG as any)[name];
                  return (
                    <Card key={name} className={`p-4 ${config.bgColor}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded-md ${attr.glowClass}`}><Icon /></div>
                          <div className="font-medium">{name}</div>
                        </div>
                        <Badge>Level {attr.level}</Badge>
                      </div>
                      <Progress value={progress} barClassName={config.progressClass} />
                    </Card>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-lg font-semibold mb-3">System Messages</div>
              <Card>
                <CardContent className="p-4">
                  <ul className="space-y-2">
                    {playerData.systemMessages.map((m, i) => (
                      <li key={i} className="text-sm text-muted-foreground">{m}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <TasksManager
            playerData={playerData}
            onCreateTask={createTask}
            onCompleteTask={completeTask}
          />
        )}

        {activeTab === 'quests' && (
          <QuestsManager
            playerData={playerData}
            onCreateQuest={createQuest}
            onUpdateQuestProgress={updateQuestProgress}
            onCompleteQuest={completeQuest}
          />
        )}

        {activeTab === 'attributes' && (
          <AttributesManager playerData={playerData} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsManager playerData={playerData} attributeColors={ATTRIBUTE_COLORS} />
        )}

        {activeTab === 'settings' && (
          <SettingsManager
            playerData={playerData}
            onPurchaseItem={onPurchaseItem}
            onEquipToggle={onEquipToggle}
            onExport={exportData}
            onImport={importData}
            onReset={resetProgress}
          />
        )}
      </div>
    </div>
  );
};

export default SoloLevelingApp;
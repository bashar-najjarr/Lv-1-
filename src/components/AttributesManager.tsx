import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import type { PlayerData } from './SoloLevelingApp';
import { ATTRIBUTE_CONFIG, ATTRIBUTE_DESCRIPTIONS } from './SoloLevelingApp';
import { ICON_MAP } from './AttributeIcons';
import { Progress } from './ui/Progress';

interface Props { playerData: PlayerData }

const milestoneBadges = [10, 25, 50];

const AttributesManager: React.FC<Props> = ({ playerData }) => {
  const recommendation = useMemo(() => {
    const entries = Object.entries(playerData.attributes);
    const lowest = entries.reduce((min, [name, a]) => (a.level < min[1].level ? [name, a] : min), entries[0]);
    return lowest?.[0] ?? 'Strength';
  }, [playerData.attributes]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(playerData.attributes).map(([name, attr]) => {
          const Icon = (ICON_MAP as any)[attr.iconName] as any;
          const config = (ATTRIBUTE_CONFIG as any)[name];
          const progress = attr.xp % 100;
          const equipped = playerData.storeItems.filter((i) => i.attribute === name && i.equipped);
          return (
            <Card key={name} className={`overflow-hidden ${config.bgColor}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <span className={`p-2 rounded-md ${attr.glowClass}`}><Icon /></span>
                    {name}
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">Level {attr.level}</div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">{ATTRIBUTE_DESCRIPTIONS[name]}</div>
                <Progress value={progress} barClassName={config.progressClass} />
                <div className="flex gap-2">
                  {milestoneBadges.map((m) => (
                    <div key={m} className={`text-xs px-2 py-1 rounded-md border ${attr.level >= m ? 'border-green-500 text-success' : 'border-border text-muted-foreground'}`}>Lv {m}</div>
                  ))}
                </div>
                <div>
                  <div className="text-sm font-medium mb-1">Equipped</div>
                  {equipped.length === 0 && (
                    <div className="text-sm text-muted-foreground">No items equipped.</div>
                  )}
                  <ul className="text-sm text-muted-foreground list-disc list-inside">
                    {equipped.map((i) => (
                      <li key={i.id}>{i.name} — {i.bonus}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hunter Profile</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Your attributes are growing. Focus recommendation: <span className="text-foreground font-medium">{recommendation}</span>.
        </CardContent>
      </Card>
    </div>
  );
};

export default AttributesManager;
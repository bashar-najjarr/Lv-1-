import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import type { PlayerData } from './SoloLevelingApp';

interface Props {
  playerData: PlayerData;
  onPurchaseItem: (itemId: string) => void;
  onEquipToggle: (itemId: string, equipped: boolean) => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onReset: () => void;
}

const SettingsManager: React.FC<Props> = ({ playerData, onPurchaseItem, onEquipToggle, onExport, onImport, onReset }) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Shadow Forge (Store)</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {playerData.storeItems.map((item) => {
            const canAfford = playerData.availableXP >= item.cost;
            return (
              <div key={item.id} className="rounded-md border border-border p-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{item.name}</div>
                  <div className="text-xs text-muted-foreground">{item.attribute} • {item.bonus}</div>
                  <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm mb-1">{item.cost} XP</div>
                  {!item.equipped ? (
                    <Button size="sm" onClick={() => onPurchaseItem(item.id)} disabled={!canAfford}>
                      {canAfford ? 'Purchase' : 'Need XP'}
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => onEquipToggle(item.id, !item.equipped)}>
                      {item.equipped ? 'Unequip' : 'Equip'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 items-center">
          <Button onClick={onExport}>Export Data</Button>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <span className="text-sm text-muted-foreground">Import Data</span>
            <input type="file" accept="application/json" className="hidden" onChange={onImport} />
            <span className="px-3 py-2 rounded-md border border-border text-sm">Choose File</span>
          </label>
          <Button variant="destructive" onClick={onReset}>Reset Progress</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsManager;
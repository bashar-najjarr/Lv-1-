import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import type { PlayerData } from './SoloLevelingApp';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Pie, Radar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend
);

interface Props {
  playerData: PlayerData;
  attributeColors: Record<string, string>;
}

const AnalyticsManager: React.FC<Props> = ({ playerData, attributeColors }) => {
  const attributes = playerData.attributes;
  const labels = Object.keys(attributes);

  const barData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Attribute Levels',
        data: labels.map((name) => attributes[name].level),
        backgroundColor: labels.map((name) => `${attributeColors[name]}80`),
        borderColor: labels.map((name) => attributeColors[name]),
        borderWidth: 2,
      },
    ],
  }), [attributes]);

  const pieData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Attribute Distribution',
        data: labels.map((name) => attributes[name].level || 1),
        backgroundColor: labels.map((name) => `${attributeColors[name]}80`),
        borderColor: labels.map((name) => attributeColors[name]),
        borderWidth: 2,
      },
    ],
  }), [attributes]);

  // XP per last 7 days from tasks and quests completions
  const lineData = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      d.setHours(0, 0, 0, 0);
      return d;
    });
    const xpSeries = days.map((d) => {
      let xp = 0;
      for (const t of playerData.tasks) {
        if (!t.completedAt) continue;
        const dt = new Date(t.completedAt);
        const sameDay = dt.toDateString() === d.toDateString();
        if (sameDay) xp += t.xp; // approx
      }
      for (const q of playerData.quests) {
        if (!q.completedAt) continue;
        const dt = new Date(q.completedAt);
        const sameDay = dt.toDateString() === d.toDateString();
        if (sameDay) xp += q.rewards.xp;
      }
      return xp;
    });
    return {
      labels: days.map((d) => `${d.getMonth() + 1}/${d.getDate()}`),
      datasets: [
        {
          label: 'XP Progress',
          data: xpSeries,
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(59,130,246,0.2)',
          tension: 0.3,
          fill: true,
          pointBackgroundColor: '#60a5fa',
        },
      ],
    };
  }, [playerData.tasks, playerData.quests]);

  const radarData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Balance',
        data: labels.map((name) => attributes[name].level),
        borderColor: '#60a5fa',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        pointBackgroundColor: '#60a5fa',
      },
    ],
  }), [attributes]);

  const gridColor = 'hsl(215 20% 25%)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="h-[360px]">
        <CardHeader>
          <CardTitle>Attribute Levels</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: { beginAtZero: true, grid: { color: gridColor } },
                x: { grid: { color: gridColor } },
              },
            }}
          />
        </CardContent>
      </Card>

      <Card className="h-[360px]">
        <CardHeader>
          <CardTitle>Attribute Distribution</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false }} />
        </CardContent>
      </Card>

      <Card className="h-[360px]">
        <CardHeader>
          <CardTitle>XP Progress (7 days)</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <Line data={lineData} options={{ responsive: true, maintainAspectRatio: false }} />
        </CardContent>
      </Card>

      <Card className="h-[360px]">
        <CardHeader>
          <CardTitle>Attribute Balance</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <Radar data={radarData} options={{ responsive: true, maintainAspectRatio: false }} />
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsManager;
import { useEffect, useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { getStats } from '../api/client';
import type { Stats } from '../types';
import { CATEGORY_STYLE, formatPrice, getErrorMessage } from '../utils';

const RANGES = [7, 30, 60];
const fmtDay = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

function Kpi({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="card kpi">
      <div className="kpi-icon">{icon}</div>
      <div>
        <div className="muted small">{label}</div>
        <div className="kpi-value">{value}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStats(null);
    getStats(days).then((s) => { setStats(s); setError(null); }).catch((e) => setError(getErrorMessage(e)));
  }, [days]);

  return (
    <div className="container section">
      <div className="dash-head">
        <div>
          <h1 className="page-title">Dashboard des ventes</h1>
          <p className="muted">Commandes payées via Stripe, sur les {days} derniers jours.</p>
        </div>
        <div className="filters">
          {RANGES.map((r) => (
            <button key={r} className={`pill ${days === r ? 'active' : ''}`} onClick={() => setDays(r)}>{r} j</button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {!stats && !error && <div className="card skeleton tall" />}

      {stats && (
        <>
          <div className="kpis">
            <Kpi icon="💶" label="Chiffre d’affaires" value={formatPrice(stats.totals.revenue)} />
            <Kpi icon="📦" label="Commandes" value={String(stats.totals.orders)} />
            <Kpi icon="🧾" label="Panier moyen" value={formatPrice(stats.totals.averageBasket)} />
          </div>

          <div className="card pad chart-card">
            <h3>Évolution du chiffre d’affaires</h3>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={stats.revenueByDay} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" tickFormatter={fmtDay} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} minTickGap={24} />
                <YAxis tickFormatter={(v) => `${v} €`} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip
                  formatter={(v: number) => [formatPrice(v), 'CA']}
                  labelFormatter={(l: string) => new Date(l).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e5e7eb', boxShadow: '0 8px 24px rgba(0,0,0,.08)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fill="url(#rev)" activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="two-equal">
            <div className="card pad chart-card">
              <h3>Répartition par catégorie</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={stats.byCategory} dataKey="revenue" nameKey="category" innerRadius={65} outerRadius={105} paddingAngle={3}>
                    {stats.byCategory.map((c) => <Cell key={c.category} fill={(CATEGORY_STYLE[c.category] ?? CATEGORY_STYLE.Ordinateurs).from} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatPrice(v)} contentStyle={{ borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="legend">
                {stats.byCategory.map((c) => (
                  <li key={c.category}>
                    <span className="dot" style={{ background: (CATEGORY_STYLE[c.category] ?? CATEGORY_STYLE.Ordinateurs).from }} />
                    {c.category} <strong>{formatPrice(c.revenue)}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card pad chart-card">
              <h3>Top 5 des produits (unités vendues)</h3>
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={stats.topProducts} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12, fill: '#374151' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: number, _n, p) => [`${v} unités · ${formatPrice(p.payload.revenue)}`, 'Ventes']} contentStyle={{ borderRadius: 12 }} />
                  <Bar dataKey="units" fill="#8b5cf6" radius={[0, 8, 8, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

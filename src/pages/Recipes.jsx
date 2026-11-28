import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs, EmptyState } from '../components';
import { usePageMeta } from '../lib';
import { recipes } from '../data/recipes.js';
import '../styles/pages/Recipes.css';

const cats = ['All', ...new Set(recipes.map((r) => r.category))];
const diffs = ['Any', ...new Set(recipes.map((r) => r.difficulty))];

export default function Recipes() {
  usePageMeta('Recipes', 'Eight easy Indian recipes with ingredients linked to our catalogue. Scale servings, add ingredients to your cart or market list.');
  const [cat, setCat] = useState('All');
  const [diff, setDiff] = useState('Any');
  const [maxTime, setMaxTime] = useState(0);
  const [q, setQ] = useState('');
  const [veg, setVeg] = useState(false);
  const list = useMemo(() => recipes.filter((r) =>
    (cat === 'All' || r.category === cat) && (diff === 'Any' || r.difficulty === diff) && (!maxTime || r.time <= maxTime) && (!veg || r.tags.includes('vegan'))
    && (!q.trim() || `${r.title} ${r.description} ${r.tags.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))), [cat, diff, maxTime, q, veg]);

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Recipes' }]} />
      <header className="page__head"><h1>Recipes</h1><p className="page__lead">Cook something good tonight. Every ingredient links to the shelf it lives on, and you can add the lot to your cart in one click.</p></header>

      <form className="recipes-filters panel" role="search" aria-label="Filter recipes" onSubmit={(e) => e.preventDefault()}>
        <div className="field"><label className="field__label" htmlFor="recipe-q">Search recipes</label><input id="recipe-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. paneer" data-testid="recipe-search" /></div>
        <div className="field"><label className="field__label" htmlFor="recipe-cat">Meal</label>
          <select id="recipe-cat" value={cat} onChange={(e) => setCat(e.target.value)} data-testid="recipe-filter-category">{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="field"><label className="field__label" htmlFor="recipe-diff">Difficulty</label>
          <select id="recipe-diff" value={diff} onChange={(e) => setDiff(e.target.value)} data-testid="recipe-filter-difficulty">{diffs.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="field"><label className="field__label" htmlFor="recipe-time">Max time</label>
          <select id="recipe-time" value={maxTime} onChange={(e) => setMaxTime(Number(e.target.value))} data-testid="recipe-filter-time">
            <option value={0}>Any</option><option value={20}>Up to 20 min</option><option value={30}>Up to 30 min</option><option value={45}>Up to 45 min</option></select></div>
        <label className="check recipes-veg"><input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} data-testid="recipe-filter-vegan" /> Vegan only</label>
      </form>

      <p className="muted" role="status" data-testid="recipe-count">{list.length} {list.length === 1 ? 'recipe' : 'recipes'}</p>
      {list.length === 0 ? <EmptyState icon="🍳" title="No recipes match" message="Try removing a filter." actionLabel="Reset filters" onAction={() => { setCat('All'); setDiff('Any'); setMaxTime(0); setQ(''); setVeg(false); }} testId="recipes-empty" /> : (
        <div className="grid grid--3" data-testid="recipe-grid">
          {list.map((r) => (
            <article key={r.slug} className="card recipe-card" data-testid={`recipe-card-${r.slug}`}>
              <div className="recipe-card__media" style={{ background: `linear-gradient(135deg, ${r.color}, var(--surface-2))` }} aria-hidden="true">{r.emoji}</div>
              <h2 className="card__title"><Link to={`/recipes/${r.slug}`}>{r.title}</Link></h2>
              <p className="muted small">{r.description}</p>
              <p className="row"><span className="tag">{r.time} min</span><span className="tag">{r.difficulty}</span><span className="tag">Serves {r.servings}</span><span className="tag">{r.category}</span></p>
              <Link className="btn btn--outline btn--sm" to={`/recipes/${r.slug}`}>View recipe</Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

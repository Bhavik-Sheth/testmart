import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs, QuantityStepper, EmptyState } from '../components';
import { useCart, useMarketList } from '../state';
import { usePageMeta, getProductBySku, formatINR } from '../lib';
import { getRecipe } from '../data/recipes.js';
import '../styles/pages/Recipes.css';

const fmt = (n) => { const r = Math.round(n * 100) / 100; return Number.isInteger(r) ? String(r) : String(r); };

export default function RecipeDetail() {
  const { slug } = useParams();
  const r = getRecipe(slug);
  const cart = useCart();
  const ml = useMarketList();
  const [servings, setServings] = useState(r?.servings || 2);
  const [msg, setMsg] = useState('');
  usePageMeta(r ? r.title : 'Recipe not found', r ? `${r.title}: ${r.description} Ready in ${r.time} minutes. ${r.difficulty}.` : 'This recipe could not be found.',
    r ? { '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.description, totalTime: `PT${r.time}M`, recipeYield: `${r.servings} servings`,
      recipeIngredient: r.ingredients.map((i) => `${i.amount} ${i.unit} ${i.name}`), recipeInstructions: r.steps.map((s) => ({ '@type': 'HowToStep', text: s })) } : undefined);

  if (!r) return <div className="container page"><EmptyState icon="🍳" title="Recipe not found" message="We couldn't find that recipe." actionLabel="All recipes" actionTo="/recipes" testId="recipe-missing" /></div>;
  const scale = servings / r.servings;
  const linked = r.ingredients.filter((i) => i.sku && getProductBySku(i.sku));
  const addCart = () => { let n = 0; linked.forEach((i) => { const p = getProductBySku(i.sku); if (cart.add(p, i.buyQty || 1).ok) n += 1; }); setMsg(`Added ${n} ingredients to your cart.`); };
  const addList = () => { linked.forEach((i) => ml.addItem(null, { sku: i.sku }, i.buyQty || 1)); setMsg(`Added ${linked.length} ingredients to your market list.`); };
  const total = linked.reduce((s, i) => s + getProductBySku(i.sku).price * (i.buyQty || 1), 0);

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Recipes', to: '/recipes' }, { label: r.title }]} />
      <header className="recipe-detail__hero">
        <div className="recipe-detail__emoji" style={{ background: `linear-gradient(135deg, ${r.color}, var(--surface-2))` }} aria-hidden="true">{r.emoji}</div>
        <div><h1>{r.title}</h1><p className="page__lead">{r.description}</p>
          <p className="row" style={{ flexWrap: 'wrap', gap: '.35rem' }}><span className="tag" data-testid="recipe-time">{r.time} min</span><span className="tag" data-testid="recipe-difficulty">{r.difficulty}</span><span className="tag">{r.category}</span>{r.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</p></div>
      </header>

      <div className="recipe-detail__layout">
        <section aria-labelledby="ing-h" className="panel">
          <h2 id="ing-h">Ingredients</h2>
          <div className="recipe-scaler"><span id="srv-l">Servings</span>
            <QuantityStepper value={servings} onChange={setServings} min={1} max={24} label="Servings" testId="recipe-servings" /></div>
          <ul className="recipe-ingredients" data-testid="recipe-ingredients">
            {r.ingredients.map((i, k) => {
              const p = i.sku ? getProductBySku(i.sku) : null;
              return (<li key={k} data-testid={`ingredient-${k}`}><strong>{fmt(i.amount * scale)} {i.unit}</strong>
                {p ? <Link to={`/product/${p.slug}`}>{i.name}</Link> : <span>{i.name}</span>}
                {p && <span className="muted small">({formatINR(p.price)}, {p.name})</span>}</li>);
            })}
          </ul>
          <div className="recipe-actions">
            <button type="button" className="btn btn--primary" onClick={addCart} data-testid="recipe-add-cart">Add ingredients to cart ({formatINR(total)})</button>
            <button type="button" className="btn btn--outline" onClick={addList} data-testid="recipe-add-list">Add to market list</button>
          </div>
          {msg && <p className="alert alert--success" role="status" data-testid="recipe-msg">{msg}</p>}
          <p className="muted small">Cart adds one pack of each linked ingredient. Items without a link are pantry staples.</p>
        </section>
        <section aria-labelledby="steps-h"><h2 id="steps-h">Method</h2>
          <ol className="recipe-steps" data-testid="recipe-steps">{r.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
          <p><Link to="/recipes">Back to all recipes</Link></p></section>
      </div>
    </div>
  );
}

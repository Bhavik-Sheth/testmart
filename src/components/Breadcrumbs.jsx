import { Link } from 'react-router-dom';

// <Breadcrumbs items={[{label:'Home', to:'/'}, {label:'Shop', to:'/shop'}, {label:'Current'}]} />
// The last item (no `to`) is rendered as aria-current="page".
export default function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb" data-testid="breadcrumbs">
      <ol>
        {items.map((it, i) => (
          <li key={`${it.label}-${i}`}>
            {it.to && i < items.length - 1 ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

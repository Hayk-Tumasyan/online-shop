import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return <div className="container empty-state not-found"><h1>Page not found</h1><p>That page doesn't seem to exist.</p><Link className="button button-primary" to="/">Back to home</Link></div>;
}

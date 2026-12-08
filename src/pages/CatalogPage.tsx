import { Search, SlidersHorizontal } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/store';
import { filterAndSortProducts, setSearch, setSort, type SortOption } from '../features/catalog/catalogSlice';
import { categories, getCategoryById, products } from '../features/products/catalog';
import { ProductCard } from '../features/products/ProductCard';

export function CatalogPage() {
  const { categoryId } = useParams();
  const dispatch = useAppDispatch();
  const { search, sort } = useAppSelector((state) => state.catalog);
  const category = categoryId ? getCategoryById(categoryId) : undefined;
  const selected = category ? products.filter((product) => product.category === category.id) : products;
  const visible = filterAndSortProducts(selected, search, sort);

  if (categoryId && !category) return <div className="container empty-state"><h1>Category not found</h1><p>Explore our other categories from the menu above.</p></div>;

  return (
    <div className="container catalog-page">
      <div className="page-intro"><span className="overline">THE MEGAMART COLLECTION</span><h1>{category ? category.name : 'Explore all products'}</h1><p>Discover useful things, exciting finds, and new favorites across every category.</p></div>
      <div className="catalog-layout">
        <aside className="catalog-sidebar">
          <div className="sidebar-heading"><SlidersHorizontal size={20} /><strong>Browse categories</strong></div>
          <Link className={!category ? 'selected' : ''} to="/shop">All products <span>{products.length}</span></Link>
          {categories.map((entry) => <Link key={entry.id} to={`/category/${entry.id}`} className={category?.id === entry.id ? 'selected' : ''}>{entry.name}<span>{products.filter((product) => product.category === entry.id).length}</span></Link>)}
        </aside>
        <div className="catalog-results">
          <div className="catalog-toolbar"><span>Showing <strong>{visible.length}</strong> products</span><div className="catalog-controls"><label className="catalog-search"><Search size={17} /><input aria-label="Filter products" value={search} onChange={(event) => dispatch(setSearch(event.target.value))} placeholder="Filter products" /></label><label className="sort-control">Sort by <select value={sort} onChange={(event) => dispatch(setSort(event.target.value as SortOption))}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label></div></div>
          {visible.length > 0 ? <div className="product-grid catalog-grid">{visible.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><Search size={32} /><h2>No products found</h2><p>Try another search term or browse a different category.</p><button className="button button-primary" onClick={() => dispatch(setSearch(''))}>Clear search</button></div>}
        </div>
      </div>
    </div>
  );
}

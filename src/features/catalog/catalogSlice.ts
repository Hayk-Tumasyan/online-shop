import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Product } from '../products/types';

export type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating';

interface CatalogState {
  search: string;
  sort: SortOption;
}

const initialState: CatalogState = { search: '', sort: 'featured' };

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setSort(state, action: PayloadAction<SortOption>) {
      state.sort = action.payload;
    },
    clearFilters(state) {
      state.search = '';
      state.sort = 'featured';
    }
  }
});

export const { setSearch, setSort, clearFilters } = catalogSlice.actions;
export default catalogSlice.reducer;

export function filterAndSortProducts(items: Product[], search: string, sort: SortOption) {
  const query = search.trim().toLowerCase();
  const filtered = items.filter((product) =>
    `${product.name} ${product.brand} ${product.description}`.toLowerCase().includes(query)
  );
  if (sort === 'price-low') return filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') return filtered.sort((a, b) => b.price - a.price);
  if (sort === 'rating') return filtered.sort((a, b) => b.rating - a.rating);
  return filtered;
}

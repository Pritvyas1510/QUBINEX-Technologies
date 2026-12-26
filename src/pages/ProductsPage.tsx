import { useEffect, useRef, useState } from 'react';
import {
  ProductsDirectorySection,
  type ProductStatusFilter,
} from '../components/products/ProductsDirectorySection';
import { ProductsHeroSection } from '../components/products/ProductsHeroSection';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadProductsThunk } from '../store/slices/catalogSlice';
import type { NavigateFn } from '../types';

interface ProductsPageProps {
  onNavigate: NavigateFn;
}

export function ProductsPage({ onNavigate }: ProductsPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.catalog.products);
  const loading = useAppSelector((state) => state.catalog.loading.products);
  const fetchedAt = useAppSelector((state) => state.catalog.fetchedAt.products);
  const [filter, setFilter] = useState<ProductStatusFilter>('all');

  useEffect(() => {
    void dispatch(loadProductsThunk());
  }, [dispatch]);

  useGsapPageAnimations(pageRef, [loading, filter, products.length]);

  return (
    <div ref={pageRef}>
      <ProductsHeroSection />
      <ProductsDirectorySection
        products={products}
        filter={filter}
        loading={loading}
        fetchedAt={fetchedAt}
        onChangeFilter={setFilter}
        onNavigate={onNavigate}
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { CatalogGate } from '../components/CatalogGate';
import { ConsultationSection } from '../components/home/ConsultationSection';
import { CoreStackSection } from '../components/home/CoreStackSection';
import { HeroSection } from '../components/home/HeroSection';
import { ProductsPreviewSection } from '../components/home/ProductsPreviewSection';
import { ProjectsPreviewSection } from '../components/home/ProjectsPreviewSection';
import { ServicesPreviewSection } from '../components/home/ServicesPreviewSection';
import { useGsapPageAnimations } from '../lib/animations';
import { useAppDispatch, useAppSelector } from '../store/hooks';

import {
  getCatalogCount,
  getCatalogViewState,
  loadJobsThunk,
  loadProductsThunk,
  loadProjectsThunk,
  loadServicesThunk,
} from '../store/slices/catalogSlice';

import type { NavigateFn } from '../types';

interface HomePageProps {
  onNavigate: NavigateFn;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();

  const catalog = useAppSelector((state) => state.catalog);

  const { services, products, projects } = catalog;

  const servicesState = getCatalogViewState(catalog, 'services');
  const productsState = getCatalogViewState(catalog, 'products');
  const projectsState = getCatalogViewState(catalog, 'projects');
  const jobsState = getCatalogViewState(catalog, 'jobs');

  const [selectedService, setSelectedService] =
    useState<string | undefined>(undefined);

  useEffect(() => {
    void dispatch(loadServicesThunk());
    void dispatch(loadProductsThunk());
    void dispatch(loadProjectsThunk());
    void dispatch(loadJobsThunk());
  }, [dispatch]);

  useGsapPageAnimations(pageRef, [
    servicesState,
    productsState,
    projectsState,
    jobsState,
    services.length,
    products.length,
    projects.length,
  ]);

  const handleInquireService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);

    const el = document.getElementById('contact');

    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  // Retry only failed hero count requests
  const handleRetryCounts = () => {
    if (servicesState === 'error') {
      void dispatch(loadServicesThunk());
    }

    if (productsState === 'error') {
      void dispatch(loadProductsThunk());
    }

    if (jobsState === 'error') {
      void dispatch(loadJobsThunk());
    }
  };

  return (
    <div ref={pageRef}>

      {/* Hero Section */}
      <HeroSection
        onNavigate={onNavigate}
        servicesCount={getCatalogCount(catalog, 'services')}
        productsCount={getCatalogCount(catalog, 'products')}
        jobCount={getCatalogCount(catalog, 'jobs')}
        onRetryCounts={handleRetryCounts}
      />

      {/* Core Technology Stack */}
      <CoreStackSection onNavigate={onNavigate} />

      {/* Services */}
      <CatalogGate
        id="services"
        state={servicesState}
        title="Software Services"
        onRetry={() => {
          void dispatch(loadServicesThunk());
        }}
      >
        <ServicesPreviewSection
          services={services}
          onNavigate={onNavigate}
          onInquireService={handleInquireService}
        />
      </CatalogGate>

      {/* Products */}
      <CatalogGate
        state={productsState}
        title="Products & Builds"
        onRetry={() => {
          void dispatch(loadProductsThunk());
        }}
      >
        <ProductsPreviewSection
          products={products}
          onNavigate={onNavigate}
        />
      </CatalogGate>

      {/* Projects */}
      <CatalogGate
        state={projectsState}
        title="Recent Software Work"
        onRetry={() => {
          void dispatch(loadProjectsThunk());
        }}
      >
        <ProjectsPreviewSection
          projects={projects}
          onNavigate={onNavigate}
        />
      </CatalogGate>

      {/* Project Consultation */}
      <ConsultationSection
        services={services}
        selectedService={selectedService}
      />

    </div>
  );
}
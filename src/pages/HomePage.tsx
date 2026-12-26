import { useEffect, useRef, useState } from "react";
import { ConsultationSection } from "../components/home/ConsultationSection";
import { CoreStackSection } from "../components/home/CoreStackSection";
import { HeroSection } from "../components/home/HeroSection";
import { ProductsPreviewSection } from "../components/home/ProductsPreviewSection";
import { ProjectsPreviewSection } from "../components/home/ProjectsPreviewSection";
import { ServicesPreviewSection } from "../components/home/ServicesPreviewSection";
import { useGsapPageAnimations } from "../lib/animations";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  loadJobsThunk,
  loadProductsThunk,
  loadProjectsThunk,
  loadServicesThunk,
} from "../store/slices/catalogSlice";
import type { NavigateFn } from "../types";

interface HomePageProps {
  onNavigate: NavigateFn;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();

  const { services, products, projects, jobs, loading } = useAppSelector(
    (state) => state.catalog,
  );
  const [selectedService, setSelectedService] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    void dispatch(loadServicesThunk());
    void dispatch(loadProductsThunk());
    void dispatch(loadProjectsThunk());
    void dispatch(loadJobsThunk());
  }, [dispatch]);

  const anyLoading =
    loading.services || loading.products || loading.projects || loading.jobs;

  useGsapPageAnimations(pageRef, [
    anyLoading,
    services.length,
    products.length,
    projects.length,
  ]);

  const handleInquireService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div ref={pageRef}>
      <HeroSection
        onNavigate={onNavigate}
        servicesCount={services.length}
        productsCount={products.length}
        jobCount={jobs.length}
      />
      <CoreStackSection onNavigate={onNavigate} />
      <ServicesPreviewSection
        services={services}
        onNavigate={onNavigate}
        onInquireService={handleInquireService}
      />
      <ProductsPreviewSection products={products} onNavigate={onNavigate} />
      <ProjectsPreviewSection projects={projects} onNavigate={onNavigate} />
      <ConsultationSection
        services={services}
        selectedService={selectedService}
      />
    </div>
  );
}

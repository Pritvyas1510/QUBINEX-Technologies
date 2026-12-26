import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import type {
  JobItem,
  ProductItem,
  ProjectItem,
  ServiceItem,
  SolutionItem,
  TechnologyItem,
} from '../../types';

interface CatalogState {
  jobs: JobItem[];
  projects: ProjectItem[];
  products: ProductItem[];
  services: ServiceItem[];
  solutions: SolutionItem[];
  technologies: TechnologyItem[];
  loading: {
    jobs: boolean;
    projects: boolean;
    products: boolean;
    services: boolean;
    solutions: boolean;
    technologies: boolean;
  };
  fetchedAt: {
    jobs: number | null;
    projects: number | null;
    products: number | null;
    services: number | null;
    solutions: number | null;
    technologies: number | null;
  };
}

const initialState: CatalogState = {
  jobs: [],
  projects: [],
  products: [],
  services: [],
  solutions: [],
  technologies: [],
  loading: {
    jobs: false,
    projects: false,
    products: false,
    services: false,
    solutions: false,
    technologies: false,
  },
  fetchedAt: {
    jobs: null,
    projects: null,
    products: null,
    services: null,
    solutions: null,
    technologies: null,
  },
};

const publicClient = axios.create({ baseURL: '/api' });

export const loadJobsThunk = createAsyncThunk('catalog/loadJobs', async () => {
  const { data } = await publicClient.get<{ jobs: JobItem[] }>('/jobs');
  return data.jobs;
});

export const loadProjectsThunk = createAsyncThunk('catalog/loadProjects', async () => {
  const { data } = await publicClient.get<{ projects: ProjectItem[] }>('/projects');
  return data.projects;
});

export const loadProductsThunk = createAsyncThunk('catalog/loadProducts', async () => {
  const { data } = await publicClient.get<{ products: ProductItem[] }>('/products');
  return data.products;
});

export const loadServicesThunk = createAsyncThunk('catalog/loadServices', async () => {
  const { data } = await publicClient.get<{ services: ServiceItem[] }>('/services');
  return data.services;
});

export const loadSolutionsThunk = createAsyncThunk('catalog/loadSolutions', async () => {
  const { data } = await publicClient.get<{ solutions: SolutionItem[] }>('/solutions');
  return data.solutions;
});

export const loadTechnologiesThunk = createAsyncThunk('catalog/loadTechnologies', async () => {
  const { data } = await publicClient.get<{ technologies: TechnologyItem[] }>('/technologies');
  return data.technologies;
});

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    invalidateCatalog(state) {
      state.fetchedAt = {
        jobs: null,
        projects: null,
        products: null,
        services: null,
        solutions: null,
        technologies: null,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadJobsThunk.pending, (state) => {
        state.loading.jobs = true;
      })
      .addCase(loadJobsThunk.fulfilled, (state, action) => {
        state.loading.jobs = false;
        state.jobs = action.payload;
        state.fetchedAt.jobs = Date.now();
      })
      .addCase(loadJobsThunk.rejected, (state) => {
        state.loading.jobs = false;
      })
      .addCase(loadProjectsThunk.pending, (state) => {
        state.loading.projects = true;
      })
      .addCase(loadProjectsThunk.fulfilled, (state, action) => {
        state.loading.projects = false;
        state.projects = action.payload;
        state.fetchedAt.projects = Date.now();
      })
      .addCase(loadProjectsThunk.rejected, (state) => {
        state.loading.projects = false;
      })
      .addCase(loadProductsThunk.pending, (state) => {
        state.loading.products = true;
      })
      .addCase(loadProductsThunk.fulfilled, (state, action) => {
        state.loading.products = false;
        state.products = action.payload;
        state.fetchedAt.products = Date.now();
      })
      .addCase(loadProductsThunk.rejected, (state) => {
        state.loading.products = false;
      })
      .addCase(loadServicesThunk.pending, (state) => {
        state.loading.services = true;
      })
      .addCase(loadServicesThunk.fulfilled, (state, action) => {
        state.loading.services = false;
        state.services = action.payload;
        state.fetchedAt.services = Date.now();
      })
      .addCase(loadServicesThunk.rejected, (state) => {
        state.loading.services = false;
      })
      .addCase(loadSolutionsThunk.pending, (state) => {
        state.loading.solutions = true;
      })
      .addCase(loadSolutionsThunk.fulfilled, (state, action) => {
        state.loading.solutions = false;
        state.solutions = action.payload;
        state.fetchedAt.solutions = Date.now();
      })
      .addCase(loadSolutionsThunk.rejected, (state) => {
        state.loading.solutions = false;
      })
      .addCase(loadTechnologiesThunk.pending, (state) => {
        state.loading.technologies = true;
      })
      .addCase(loadTechnologiesThunk.fulfilled, (state, action) => {
        state.loading.technologies = false;
        state.technologies = action.payload;
        state.fetchedAt.technologies = Date.now();
      })
      .addCase(loadTechnologiesThunk.rejected, (state) => {
        state.loading.technologies = false;
      });
  },
});

export const { invalidateCatalog } = catalogSlice.actions;
export default catalogSlice.reducer;

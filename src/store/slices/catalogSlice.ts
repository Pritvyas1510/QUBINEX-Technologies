import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import axios from 'axios';

import type {
  JobItem,
  ProductItem,
  ProjectItem,
  ServiceItem,
  SolutionItem,
  TechnologyItem,
} from '../../types';

// =====================================================
// CATALOG TYPES
// =====================================================

export type CatalogKey =
  | 'jobs'
  | 'projects'
  | 'products'
  | 'services'
  | 'solutions'
  | 'technologies';

export type CatalogViewState =
  | 'loading'
  | 'ready'
  | 'error';

export type CatalogCount =
  | number
  | 'loading'
  | 'error';

// =====================================================
// CATALOG STATE INTERFACE
// =====================================================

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

  failed: Record<CatalogKey, boolean>;

  fetchedAt: {
    jobs: number | null;
    projects: number | null;
    products: number | null;
    services: number | null;
    solutions: number | null;
    technologies: number | null;
  };
}

// =====================================================
// INITIAL STATE
// =====================================================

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

  failed: {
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

// =====================================================
// CATALOG VIEW STATE
// =====================================================

// An empty initial array does not mean
// that the database contains no records.

export function getCatalogViewState(
  catalog: CatalogState,
  key: CatalogKey
): CatalogViewState {
  // Keep successful data visible during refreshing.
  if (catalog.fetchedAt[key] !== null) {
    return 'ready';
  }

  if (catalog.loading[key]) {
    return 'loading';
  }

  return catalog.failed[key]
    ? 'error'
    : 'loading';
}

// Return valid collection count only after loading.
export function getCatalogCount(
  catalog: CatalogState,
  key: CatalogKey
): CatalogCount {
  const state = getCatalogViewState(
    catalog,
    key
  );

  return state === 'ready'
    ? catalog[key].length
    : state;
}

// =====================================================
// PUBLIC AXIOS CLIENT
// =====================================================

const publicClient = axios.create({
  baseURL: '/api',

  timeout: 15000,

  headers: {
    Accept: 'application/json',
  },
});

// =====================================================
// API RESPONSE VALIDATION
// =====================================================

function validateArray<T>(
  value: unknown,
  endpoint: string
): T[] {
  if (!Array.isArray(value)) {
    console.error(
      `[QUBINEX API] Invalid response from ${endpoint}`
    );

    throw new Error(
      `Expected an array from ${endpoint}`
    );
  }

  return value as T[];
}

// =====================================================
// JOBS ASYNC THUNK
// =====================================================

export const loadJobsThunk = createAsyncThunk(
  'catalog/loadJobs',

  async () => {
    const { data } = await publicClient.get(
      '/jobs'
    );

    return validateArray<JobItem>(
      data?.jobs,
      '/jobs'
    );
  }
);

// =====================================================
// PROJECTS ASYNC THUNK
// =====================================================

export const loadProjectsThunk = createAsyncThunk(
  'catalog/loadProjects',

  async () => {
    const { data } = await publicClient.get(
      '/projects'
    );

    return validateArray<ProjectItem>(
      data?.projects,
      '/projects'
    );
  }
);

// =====================================================
// PRODUCTS ASYNC THUNK
// =====================================================

export const loadProductsThunk = createAsyncThunk(
  'catalog/loadProducts',

  async () => {
    const { data } = await publicClient.get(
      '/products'
    );

    return validateArray<ProductItem>(
      data?.products,
      '/products'
    );
  }
);

// =====================================================
// SERVICES ASYNC THUNK
// =====================================================

export const loadServicesThunk = createAsyncThunk(
  'catalog/loadServices',

  async () => {
    const { data } = await publicClient.get(
      '/services'
    );

    return validateArray<ServiceItem>(
      data?.services,
      '/services'
    );
  }
);

// =====================================================
// SOLUTIONS ASYNC THUNK
// =====================================================

export const loadSolutionsThunk = createAsyncThunk(
  'catalog/loadSolutions',

  async () => {
    const { data } = await publicClient.get(
      '/solutions'
    );

    return validateArray<SolutionItem>(
      data?.solutions,
      '/solutions'
    );
  }
);

// =====================================================
// TECHNOLOGIES ASYNC THUNK
// =====================================================

export const loadTechnologiesThunk =
  createAsyncThunk(
    'catalog/loadTechnologies',

    async () => {
      const { data } = await publicClient.get(
        '/technologies'
      );

      return validateArray<TechnologyItem>(
        data?.technologies,
        '/technologies'
      );
    }
  );

// =====================================================
// CATALOG REDUX SLICE
// =====================================================

const catalogSlice = createSlice({
  name: 'catalog',

  initialState,

  // ===================================================
  // TARGETED CACHE INVALIDATION
  // ===================================================

  reducers: {
    invalidateCatalog(
      state,
      action: PayloadAction<
        CatalogKey | undefined
      >
    ) {
      const key = action.payload;

      // Invalidate only the modified collection.
      // Other website collections remain unaffected.
      if (key) {
        state.failed[key] = false;
        state.fetchedAt[key] = null;

        return;
      }

      // Full catalog invalidation remains available.
      state.failed = {
        jobs: false,
        projects: false,
        products: false,
        services: false,
        solutions: false,
        technologies: false,
      };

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

  // ===================================================
  // ASYNC THUNK REDUCERS
  // ===================================================

  extraReducers: (builder) => {
    builder

      // ===============================================
      // JOBS
      // ===============================================

      .addCase(
        loadJobsThunk.pending,
        (state) => {
          state.loading.jobs = true;
          state.failed.jobs = false;
        }
      )

      .addCase(
        loadJobsThunk.fulfilled,
        (state, action) => {
          state.loading.jobs = false;
          state.failed.jobs = false;

          state.jobs = action.payload;

          state.fetchedAt.jobs = Date.now();
        }
      )

      .addCase(
        loadJobsThunk.rejected,
        (state) => {
          state.loading.jobs = false;
          state.failed.jobs = true;
        }
      )

      // ===============================================
      // PROJECTS
      // ===============================================

      .addCase(
        loadProjectsThunk.pending,
        (state) => {
          state.loading.projects = true;
          state.failed.projects = false;
        }
      )

      .addCase(
        loadProjectsThunk.fulfilled,
        (state, action) => {
          state.loading.projects = false;
          state.failed.projects = false;

          state.projects = action.payload;

          state.fetchedAt.projects = Date.now();
        }
      )

      .addCase(
        loadProjectsThunk.rejected,
        (state) => {
          state.loading.projects = false;
          state.failed.projects = true;
        }
      )

      // ===============================================
      // PRODUCTS
      // ===============================================

      .addCase(
        loadProductsThunk.pending,
        (state) => {
          state.loading.products = true;
          state.failed.products = false;
        }
      )

      .addCase(
        loadProductsThunk.fulfilled,
        (state, action) => {
          state.loading.products = false;
          state.failed.products = false;

          state.products = action.payload;

          state.fetchedAt.products = Date.now();
        }
      )

      .addCase(
        loadProductsThunk.rejected,
        (state) => {
          state.loading.products = false;
          state.failed.products = true;
        }
      )

      // ===============================================
      // SERVICES
      // ===============================================

      .addCase(
        loadServicesThunk.pending,
        (state) => {
          state.loading.services = true;
          state.failed.services = false;
        }
      )

      .addCase(
        loadServicesThunk.fulfilled,
        (state, action) => {
          state.loading.services = false;
          state.failed.services = false;

          state.services = action.payload;

          state.fetchedAt.services = Date.now();
        }
      )

      .addCase(
        loadServicesThunk.rejected,
        (state) => {
          state.loading.services = false;
          state.failed.services = true;
        }
      )

      // ===============================================
      // SOLUTIONS
      // ===============================================

      .addCase(
        loadSolutionsThunk.pending,
        (state) => {
          state.loading.solutions = true;
          state.failed.solutions = false;
        }
      )

      .addCase(
        loadSolutionsThunk.fulfilled,
        (state, action) => {
          state.loading.solutions = false;
          state.failed.solutions = false;

          state.solutions = action.payload;

          state.fetchedAt.solutions = Date.now();
        }
      )

      .addCase(
        loadSolutionsThunk.rejected,
        (state) => {
          state.loading.solutions = false;
          state.failed.solutions = true;
        }
      )

      // ===============================================
      // TECHNOLOGIES
      // ===============================================

      .addCase(
        loadTechnologiesThunk.pending,
        (state) => {
          state.loading.technologies = true;
          state.failed.technologies = false;
        }
      )

      .addCase(
        loadTechnologiesThunk.fulfilled,
        (state, action) => {
          state.loading.technologies = false;
          state.failed.technologies = false;

          state.technologies = action.payload;

          state.fetchedAt.technologies = Date.now();
        }
      )

      .addCase(
        loadTechnologiesThunk.rejected,
        (state) => {
          state.loading.technologies = false;
          state.failed.technologies = true;
        }
      );
  },
});

// =====================================================
// EXPORTS
// =====================================================

export const {
  invalidateCatalog,
} = catalogSlice.actions;

export default catalogSlice.reducer;
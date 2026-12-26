# QUBINEX Technologies

**Engineering Software That Moves Your Business Forward**

QUBINEX Technologies is a modern full-stack corporate website designed to showcase technology services, digital products, software solutions, project portfolios, and career opportunities. It provides businesses and individuals with a professional platform to explore offerings, connect with the company, and submit enquiries.

**Live website:** [QUBINEX Technologies](https://qubinex-technologies.vyasprit962.workers.dev/)

## Website Features

- Responsive and modern user interface with smooth animations.
- Company profile, services, solutions, and technology expertise.
- Digital product catalogue and project portfolio.
- Career opportunities and online job applications.
- Contact forms and business quotation requests.
- Dynamic content management and integrated administration.
- Cloud-based media and database integration.

## Technology Stack

| Category | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS |
| State Management | Redux Toolkit, React Redux |
| Animation | GSAP |
| Build Tool | Vite |
| Backend | Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| Media Management | Cloudinary |
| Email Integration | Nodemailer |
| Development Tools | Bun, Node.js, Git, GitHub |
| Deployment | Cloudflare Workers |

## Architecture

The application follows a modular MVC architecture with a component-based React frontend and an integrated Express backend. Both are hosted within a unified application, with separate responsibilities for presentation, business logic, and data management.

## Folder Structure

```text
QUBINEX-Technologies/
├── public/                 # Public static assets
├── src/
│   ├── assets/             # Website assets
│   ├── components/         # Reusable UI components
│   ├── data/               # Content and constants
│   ├── lib/                # Shared integrations and utilities
│   ├── pages/              # Website pages
│   ├── store/              # Application state management
│   ├── utils/              # Utility functions
│   ├── App.tsx
│   └── main.tsx
├── server/
│   ├── config/             # Application configuration
│   ├── controllers/        # Application controllers
│   ├── middleware/         # Request processing
│   ├── models/             # Data models
│   ├── routes/             # Routing modules
│   └── services/           # Business logic and integrations
├── patches/                # Dependency compatibility patches
├── server.ts               # Local application entry point
├── worker.ts               # Cloudflare Worker entry point
├── wrangler.jsonc          # Deployment configuration
├── vite.config.ts          # Frontend build configuration
└── package.json            # Project dependencies and scripts
```

## Deployment

The website is hosted on Cloudflare Workers, combining the frontend and backend within a single deployment. GitHub is used for version control and continuous deployment.

## Developer

**Prit Vyas** — QUBINEX Technologies

[GitHub](https://github.com/Pritvyas1510) · [Website](https://qubinex-technologies.vyasprit962.workers.dev/)

---

**QUBINEX Technologies — Engineering reliable digital solutions.**

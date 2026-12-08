
# FinTrack — Personal Finance Management System

FinTrack is a full-stack web application for managing personal finances,
tracking income and expenses, planning monthly budgets, and analyzing
financial activity.

The project demonstrates the practical implementation of modern DevOps
principles throughout the software development lifecycle, including
automated testing, continuous integration, continuous delivery,
containerization, orchestration, monitoring, performance testing,
and database recovery.

## Features

- User registration and JWT-based authentication
- Personal financial dashboard
- Income and expense management
- Transaction creation, editing, and deletion
- Transaction filtering, sorting, and pagination
- Custom income and expense categories
- Monthly budget planning and spending control
- Financial reports for selected date ranges
- Interactive financial charts
- User data isolation
- Responsive dark-themed interface

## Technology Stack

| Component | Technologies |
|---|---|
| Backend | Python 3.13, FastAPI |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Visualization | Recharts |
| Database | PostgreSQL 17 |
| ORM | SQLAlchemy |
| Database migrations | Alembic |
| Authentication | JWT, Argon2 |
| Testing | Pytest, pytest-cov, Ruff, ESLint |
| Version control | Git, GitHub |
| CI/CD | GitHub Actions |
| Containerization | Docker, Docker Compose |
| Container registry | GitHub Container Registry |
| Reverse proxy | Nginx |
| Orchestration | Kubernetes |
| Package management | Helm |
| Monitoring | Prometheus, Grafana |
| Load testing | k6 |
| Backup and recovery | pg_dump, pg_restore |

## System Architecture

```mermaid
flowchart TD
    U[User Browser] --> F[Nginx / React Frontend]
    F -->|REST API| B[FastAPI Backend]
    B --> D[(PostgreSQL)]
    P[Prometheus] -->|Collect metrics| B
    G[Grafana] -->|Query metrics| P
    K[k6 Load Testing] --> F
    D --> BK[Database Backup]
    BK --> R[(Recovery Test Database)]
```

The frontend communicates with the backend through a REST API.
Nginx serves the production frontend and acts as a reverse proxy.
The backend manages application logic, authentication, database
operations, and financial calculations.

Prometheus collects application metrics, while Grafana provides
visual monitoring dashboards.

## Project Structure

```text
fintrack/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── cd.yml
├── backend/
│   ├── app/
│   ├── migrations/
│   ├── tests/
│   ├── Dockerfile
│   ├── docker-entrypoint.sh
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── infrastructure/
│   └── helm/
│       └── fintrack/
├── monitoring/
│   ├── prometheus/
│   └── grafana/
├── load-tests/
│   └── api-load.js
├── scripts/
│   ├── backup/
│   │   └── backup.sh
│   └── recovery/
│       └── restore.sh
├── docs/
├── compose.yaml
├── compose.prod.yaml
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker
- Docker Compose

### Local Deployment

Clone the repository:

```bash
git clone https://github.com/arya160/fintrack.git
cd fintrack
```

Create the environment configuration:

```bash
cp .env.example .env
```

Replace the example passwords and JWT secret with secure values.
Ensure that DATABASE_URL uses the configured PostgreSQL credentials.

Build and start the application:

```bash
docker compose up -d --build --wait
```

Check the running containers:

```bash
docker compose ps
```

### Application URLs

| Service | URL |
|---|---|
| FinTrack frontend | http://localhost:8080 |
| FastAPI documentation | http://localhost:8000/docs |
| Backend liveness | http://localhost:8000/health/live |
| Backend readiness | http://localhost:8000/health/ready |
| Prometheus metrics | http://localhost:8000/metrics |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

Stop the application:

```bash
docker compose down
```

PostgreSQL, Prometheus, and Grafana data are stored in persistent
Docker volumes.

## Continuous Integration

The CI workflow is implemented using GitHub Actions.

It runs automatically on pushes and pull requests according to
the configured branch rules.

The pipeline includes three jobs:

1. Backend tests:
   - Dependency installation
   - Database migration validation
   - Automated integration tests
   - Code coverage verification
   - Test report generation

2. Frontend checks:
   - Dependency installation
   - ESLint validation
   - TypeScript compilation
   - Production build

3. Docker integration:
   - Docker Compose configuration validation
   - Container image builds
   - Service startup
   - Backend health checks
   - Frontend availability verification
   - Reverse proxy verification
   - Environment cleanup

```mermaid
flowchart LR
    A[Push / Pull Request] --> B[Backend Tests]
    A --> C[Frontend Checks]
    B --> D[Docker Integration]
    C --> D
    D --> E[CI Success]
```

The backend test suite enforces a minimum code coverage threshold
of 85%.

Test reports, coverage reports, and frontend builds are stored
as GitHub Actions artifacts.

## Continuous Delivery

After a successful CI run triggered by a push to the main branch,
the CD workflow automatically builds and publishes production
Docker images to GitHub Container Registry.

Published images:

- ghcr.io/arya160/fintrack-backend
- ghcr.io/arya160/fintrack-frontend

Both images support:

- linux/amd64
- linux/arm64

Images are tagged with:

- latest
- Git commit SHA

This enables versioned deployments without rebuilding the
application on the target environment.

### Deployment Using Published Images

Authenticate with GitHub Container Registry if the packages
are private.

```bash
docker login ghcr.io -u YOUR_GITHUB_USERNAME
```

Use a personal access token with read:packages permission
when prompted for a password.

Pull the published images:

```bash
docker compose -f compose.yaml -f compose.prod.yaml pull
```

Start the application:

```bash
docker compose -f compose.yaml -f compose.prod.yaml \
  up -d --no-build --wait
```

A specific image version can be selected using the IMAGE_TAG
environment variable.

The CD workflow automates image publishing. Deployment to the
target environment is performed separately.

## Kubernetes and Helm

FinTrack can also be deployed to a Kubernetes cluster using
the provided Helm chart.

The Kubernetes configuration includes:

- Backend Deployment
- Frontend Deployment with two replicas
- PostgreSQL StatefulSet
- ClusterIP Services
- Persistent Volume Claim
- Kubernetes Secrets
- Nginx ConfigMap
- Init containers
- Liveness and readiness probes
- CPU and memory resource configuration

The Kubernetes environment uses its own PostgreSQL instance
and persistent storage, separate from Docker Compose.

### Deployment

Before installation, configure the required application and
registry authentication secrets in the target namespace.

Validate the Helm chart:

```bash
helm lint infrastructure/helm/fintrack
```

Install or upgrade the application:

```bash
helm upgrade --install fintrack \
  infrastructure/helm/fintrack \
  --namespace fintrack \
  --create-namespace \
  --wait \
  --timeout 5m
```

Check the deployed resources:

```bash
kubectl get pods,svc,pvc -n fintrack
helm list -n fintrack
```

Access the frontend:

```bash
kubectl port-forward service/frontend 8081:80 -n fintrack
```

Open http://localhost:8081.

### Horizontal Scaling

The number of frontend and backend replicas can be configured
through Helm values.

For example, the frontend Deployment can be scaled manually:

```bash
kubectl scale deployment/frontend \
  --replicas=3 -n fintrack
```

Kubernetes controllers manage the desired number of replicas
and automatically replace failed Pods.

### Deployment Rollback

View Helm release history:

```bash
helm history fintrack -n fintrack
```

Roll back to a selected revision:

```bash
helm rollback fintrack REVISION -n fintrack --wait
```

A Helm rollback restores Kubernetes release resources but does
not automatically restore previous database contents.

## Monitoring and Observability

Prometheus collects metrics from the FastAPI application
through the /metrics endpoint.

Grafana dashboards and the Prometheus data source are
configured through provisioning files.

The application monitoring dashboard includes:

- Backend availability
- Total API requests
- Server errors
- API requests per second
- HTTP requests grouped by status
- 95th percentile response time
- Number of created financial transactions

Health endpoints distinguish between application liveness
and readiness to serve requests.

During failure testing, stopping PostgreSQL resulted in:

- Liveness: HTTP 200
- Readiness: HTTP 503

After PostgreSQL was restarted, readiness returned HTTP 200
without restarting the backend.

## Performance Testing

Load testing was performed using k6 with a gradually increasing
workload of up to 50 virtual users.

Run the load test:

```bash
k6 run load-tests/api-load.js
```

The required performance thresholds are:

| Metric | Threshold |
|---|---|
| Successful checks | Greater than 99% |
| HTTP failure rate | Less than 1% |
| 95th percentile response time | Less than 500 ms |

The initial load test revealed request failures under load.
The database connection pool was subsequently optimized.

### Load Testing Results

| Metric | Initial Test | Optimized Test |
|---|---:|---:|
| Maximum virtual users | 50 | 50 |
| HTTP requests | 10,012 | 13,757 |
| Requests per second | 100.20 | 152.27 |
| Successful checks | 97.58% | 100% |
| HTTP failure rate | 2.41% | 0.00% |
| Average response time | 756.46 ms | 45.75 ms |
| P95 response time | 98.68 ms | 114.61 ms |
| Maximum response time | 30.06 s | 280.73 ms |

After optimization, all configured performance thresholds
were successfully satisfied.

The measured throughput increased by approximately 52%, while
the average response time decreased by approximately 94%.

These results were obtained in a local development environment
and do not represent guaranteed production performance.

## Database Backup and Recovery

The project includes scripts for PostgreSQL backup and recovery.

Create a database backup:

```bash
./scripts/backup/backup.sh
```

Backups are stored in the backups directory using timestamped
filenames and the PostgreSQL custom archive format.

Restore the latest backup:

```bash
./scripts/recovery/restore.sh \
  "$(ls -t backups/*.dump | head -n 1)"
```

The recovery script restores data into a separate database
named fintrack_restore_test without modifying the main
application database.

### Recovery Verification

| Table | Original Database | Restored Database |
|---|---:|---:|
| users | 5 | 5 |
| categories | 65 | 65 |
| transactions | 4 | 4 |
| budgets | 1 | 1 |
| Total | 75 | 75 |

All five database tables, including the Alembic migration
version table, were successfully restored.

Record counts matched across all four application tables.

Backup files are excluded from version control.

## Security

The application implements:

- JWT-based authentication
- Argon2 password hashing
- Protected API endpoints
- User-specific data access restrictions
- Input validation
- Environment-based secret management
- Non-root backend container execution
- Localhost-bound Docker Compose ports
- Kubernetes Secrets
- Dedicated test database isolation

Sensitive configuration files and database backups are excluded
from Git.

The default environment values are intended only as examples
and must be replaced before deployment.

## Development Workflow

The project uses a feature-branch development strategy:

- main — stable releases
- develop — integration branch
- feature/* — isolated feature development

Features are developed in separate branches and integrated
through pull requests.

GitHub Actions provides automated verification of changes
before integration.

## Project Status

The planned application functionality and core DevOps
implementation have been completed.

The project demonstrates a complete development workflow,
from application development and automated testing to
containerized delivery, Kubernetes deployment, monitoring,
performance optimization, and database recovery.

## Author

GitHub: https://github.com/arya160

Developed as an educational full-stack and DevOps project.

# Implementation Plan: Time Tracking Metrics & Dashboard Analytics

**Branch**: `008-time-tracking-metrics` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/008-time-tracking-metrics/spec.md`

## Summary

Add automatic time tracking to tasks (assignment time, start work time, completion time) and visualize performance metrics on the dashboard with charts showing cycle time, active work time, and throughput broken down by team and individual assignee. Dashboard auto-refreshes every 5 minutes.

## Technical Context

**Language/Version**: Python 3.11 (backend), JavaScript ES2022 (frontend)
**Primary Dependencies**: Flask 3.0.0, mongoengine 0.29.1, React 18.2.0, Chart.js or Recharts (for charts)
**Storage**: MongoDB (tasks collection - add timestamp fields)
**Testing**: Manual testing via curl/browser (existing pattern)
**Target Platform**: Docker containers on Linux (GCP Ubuntu VM)
**Project Type**: Web application (microservices backend + React frontend)
**Performance Goals**: Dashboard loads within 3 seconds, handles existing scale
**Constraints**: 5-minute refresh interval, no WebSocket/real-time updates
**Scale/Scope**: Existing user base, ~100s of tasks per team

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| **I. Microservices Architecture** | ✅ PASS | Changes contained within Task Service (timestamps, metrics endpoint) and Frontend. No new services created. |
| **II. API-First Design** | ✅ PASS | New metrics endpoint follows REST conventions. Returns JSON. |
| **III. Containerization with Docker** | ✅ PASS | No container changes needed. Uses existing infrastructure. |
| **IV. Role-Based Access Control** | ✅ PASS | Metrics follow existing permissions - users see their teams, admins see all. |
| **V. Simplicity First** | ✅ PASS | Minimal additions: 3 timestamp fields on Task, 1 metrics endpoint, chart components on dashboard. No over-engineering. |

**Technology Stack Alignment**:
- Chart library: Will use Recharts (React-native, simpler than Chart.js for React)
- All other tech matches constitution (Flask, MongoDB, React)

## Project Structure

### Documentation (this feature)

```text
specs/008-time-tracking-metrics/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── metrics-api.md   # Metrics endpoint contract
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
backend/
└── task-service/
    └── app/
        ├── __init__.py      # Add metrics endpoint, update status/assign handlers
        └── models.py        # Add timestamp fields to Task model

frontend/
└── src/
    ├── pages/
    │   └── DashboardPage.jsx   # Add chart components
    ├── components/
    │   ├── MetricsChart.jsx    # New: Reusable chart component
    │   └── TeamMetrics.jsx     # New: Team metrics display
    └── services/
        └── api.js              # Add fetchMetrics function
```

**Structure Decision**: Web application structure. Changes are minimal - extending existing Task model and Dashboard page, adding one new API endpoint.

## Complexity Tracking

> No violations. Feature follows all constitution principles with minimal changes.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |

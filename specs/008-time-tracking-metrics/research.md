# Research: Time Tracking Metrics & Dashboard Analytics

**Feature**: 008-time-tracking-metrics
**Date**: 2025-12-26

## Research Topics

### 1. Chart Library Selection

**Decision**: Recharts

**Rationale**:
- Built specifically for React (declarative, component-based)
- Simpler API than Chart.js for React integration
- Lightweight (~40KB gzipped)
- Good default styling out of the box
- Supports all needed chart types: BarChart, LineChart, PieChart

**Alternatives Considered**:
| Library | Pros | Cons | Verdict |
|---------|------|------|---------|
| Chart.js | Popular, well-documented | Requires react-chartjs-2 wrapper, more config | Rejected - extra dependency |
| Recharts | React-native, simple API | Smaller community | **Selected** |
| Victory | Powerful, customizable | More complex, larger bundle | Rejected - over-engineered |
| Nivo | Beautiful defaults | Steeper learning curve | Rejected - complexity |

**Installation**: `npm install recharts`

---

### 2. Timestamp Storage in MongoDB

**Decision**: Add DateTimeField for each tracking timestamp directly on Task document

**Rationale**:
- Simple extension of existing model
- No additional collections needed
- mongoengine DateTimeField stores as native MongoDB ISODate
- Timestamps are nullable (historical tasks won't have them)

**Fields to Add**:
```python
assigned_at = DateTimeField()    # Set when assignee_id changes from null/different
started_at = DateTimeField()     # Set when status changes to IN_PROGRESS
completed_at = DateTimeField()   # Set when status changes to DONE
```

**Alternatives Considered**:
| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| Fields on Task | Simple, query-friendly | Slightly larger documents | **Selected** |
| Separate history collection | Full audit trail | Over-engineering, complex queries | Rejected |
| Embedded history array | Complete history | Query complexity, unbounded growth | Rejected |

---

### 3. Metrics Aggregation Strategy

**Decision**: Calculate metrics on-demand using MongoDB aggregation pipeline

**Rationale**:
- No additional storage needed
- Always returns fresh data
- MongoDB aggregation is efficient for this use case
- Metrics scale linearly with completed tasks (acceptable for ~100s of tasks)

**Aggregation Approach**:
```python
# Pseudo-aggregation pipeline for team metrics
pipeline = [
    {"$match": {"status": "DONE", "completed_at": {"$exists": True}}},
    {"$lookup": {"from": "projects", "localField": "project_id", ...}},  # Get team_id
    {"$group": {
        "_id": "$team_id",
        "avg_cycle_time": {"$avg": {"$subtract": ["$completed_at", "$assigned_at"]}},
        "avg_active_time": {"$avg": {"$subtract": ["$completed_at", "$started_at"]}},
        "task_count": {"$sum": 1}
    }}
]
```

**Alternatives Considered**:
| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| On-demand aggregation | Fresh, no extra storage | CPU on each request | **Selected** |
| Pre-computed metrics table | Faster reads | Stale data, sync complexity | Rejected |
| Background job updates | Fresh periodically | Added complexity, delay | Rejected |

---

### 4. Dashboard Auto-Refresh Pattern

**Decision**: React `useEffect` with `setInterval` for 5-minute polling

**Rationale**:
- Simple React pattern, no additional libraries
- User already has the page open, so polling is acceptable
- 5-minute interval is infrequent enough to not impact server
- Clears interval on component unmount (no memory leaks)

**Implementation Pattern**:
```javascript
useEffect(() => {
  const fetchData = async () => { /* fetch metrics */ };
  fetchData(); // Initial load

  const interval = setInterval(fetchData, 5 * 60 * 1000); // 5 minutes
  return () => clearInterval(interval);
}, []);
```

**Alternatives Considered**:
| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| setInterval polling | Simple, built-in | Not "smart" (fetches even if tab hidden) | **Selected** |
| Visibility API + polling | Only polls when visible | Slightly more complex | Future enhancement |
| WebSocket | Real-time | Out of scope, added complexity | Rejected |

---

### 5. Metrics Endpoint Structure

**Decision**: Single `/metrics` endpoint with query parameters for filtering

**Rationale**:
- Follows existing API patterns in the codebase
- Single endpoint reduces frontend complexity
- Query params allow flexible filtering (by team, by user, by date range)

**Endpoint Design**:
```
GET /api/tasks/metrics?team_id=<id>&days=30
GET /api/tasks/metrics?assignee_id=<id>&days=30
```

**Response Structure**:
```json
{
  "team_metrics": [
    {
      "team_id": "...",
      "team_name": "...",
      "avg_cycle_time_hours": 48.5,
      "avg_active_time_hours": 12.3,
      "completed_count": 25,
      "throughput_per_day": 1.2
    }
  ],
  "assignee_metrics": [
    {
      "user_id": 1,
      "user_name": "John Doe",
      "team_id": "...",
      "avg_cycle_time_hours": 36.0,
      "avg_active_time_hours": 8.5,
      "completed_count": 10
    }
  ],
  "period_days": 30
}
```

---

## Resolved Clarifications

All technical decisions have been made. No outstanding NEEDS CLARIFICATION items.

## Summary

| Topic | Decision |
|-------|----------|
| Chart library | Recharts |
| Timestamp storage | DateTimeField on Task document |
| Metrics calculation | On-demand MongoDB aggregation |
| Dashboard refresh | setInterval polling (5 min) |
| API structure | Single /metrics endpoint with query params |

# Personas — AIRE Iteration 1

---

## Persona 1: Sam, DevOps Engineer

**Role**: Operations / Infrastructure / Site Reliability  
**Responsibility**: Monitor service health, uptime, and operational readiness  

**Goals**:
- Quickly verify that bookshelf-api is running and responsive
- Integrate health checks into monitoring dashboards and alerting systems
- Reduce mean time to detection (MTTD) for service outages

**Pain Points**:
- No standardized health endpoint on this service (had to infer status from other routes)
- Monitoring scripts and dashboards are fragile without a dedicated health check
- Cannot easily distinguish between "service is down" and "service is running but slow"

**Characteristics**:
- Familiar with HTTP, REST, and JSON
- Runs automated monitoring and alerting (Prometheus, Datadog, CloudWatch, etc.)
- Needs simple, predictable endpoints with minimal latency
- Prefers no-auth endpoints for health checks (simpler to configure and troubleshoot)

**Story Coverage**:
- **Story 1.1**: Add GET /health Endpoint

**Devices & Tools**:
- Monitoring platform (Prometheus, Datadog, etc.)
- Curl, Postman, or similar HTTP tools for ad-hoc verification
- Alerting system (PagerDuty, OpsGenie, etc.)

**Quote**:
> "I need a simple, public endpoint I can poll every 10 seconds. If it's down, I wake up. If it's up, my dashboard is green. That's it."

---

## Assumptions

- Persona derived from business context in requirements.md ("supports monitoring and uptime verification")
- No end-user/customer personas needed; this is an operational/internal feature
- Single persona is sufficient for iteration 1 (scope is narrow)
- Future personas (e.g., Platform Engineering, Development) may emerge in later iterations

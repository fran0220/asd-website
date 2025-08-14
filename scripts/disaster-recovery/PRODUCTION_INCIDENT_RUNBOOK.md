# Production Incident Response Runbook

## 🚨 Emergency Contacts

| Role | Contact | Phone | Email |
|------|---------|-------|-------|
| Primary On-Call | Developer Team Lead | +1-XXX-XXX-XXXX | oncall@healthcare.org |
| Secondary On-Call | DevOps Engineer | +1-XXX-XXX-XXXX | devops@healthcare.org |
| Database Admin | DBA Team | +1-XXX-XXX-XXXX | dba@healthcare.org |
| Security Team | CISO | +1-XXX-XXX-XXXX | security@healthcare.org |

## 🎯 Incident Severity Levels

### Critical (P0) - Immediate Response Required
- **Definition**: Complete system outage, data breach, or corruption affecting all users
- **Response Time**: 15 minutes
- **Examples**: 
  - API completely down
  - Database corruption
  - Security breach
  - Data loss

### High (P1) - Urgent Response Required  
- **Definition**: Major functionality impacted, affecting significant user base
- **Response Time**: 1 hour
- **Examples**:
  - Consultation booking system down
  - Assessment generation failing
  - Authentication issues

### Medium (P2) - Standard Response
- **Definition**: Moderate impact, workarounds available
- **Response Time**: 4 hours
- **Examples**:
  - Performance degradation
  - Minor feature failures
  - Non-critical integrations down

### Low (P3) - Planned Response
- **Definition**: Minor issues, minimal user impact
- **Response Time**: 24 hours
- **Examples**:
  - Cosmetic issues
  - Documentation problems
  - Enhancement requests

## 🔧 Common Incident Response Procedures

### 1. System Health Check

```bash
# Check application status
curl -f ${PRODUCTION_URL}/health
curl -f ${PRODUCTION_URL}/api/health

# Check database connectivity
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1;"

# Check Redis connectivity
redis-cli -h ${REDIS_HOST} -p ${REDIS_PORT} ping

# Check container status (if using Docker)
docker ps | grep asd-backend
docker logs asd-backend-container --tail 50
```

### 2. Performance Issues

#### Symptoms
- Slow response times (>2s)
- High CPU/memory usage
- Database connection pool exhaustion

#### Immediate Actions
```bash
# Check system resources
top
htop
free -h
df -h

# Check application metrics
curl ${PRODUCTION_URL}/api/metrics

# Check database performance
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT query, calls, total_time, mean_time, rows 
FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;"

# Restart application if needed
sudo systemctl restart asd-backend
# OR for Docker
docker restart asd-backend-container
```

### 3. Database Issues

#### Connection Issues
```bash
# Check database status
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "SELECT version();"

# Check active connections
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT count(*) as active_connections 
FROM pg_stat_activity 
WHERE state = 'active';"

# Check for locks
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT blocked_locks.pid AS blocked_pid,
       blocked_activity.usename AS blocked_user,
       blocking_locks.pid AS blocking_pid,
       blocking_activity.usename AS blocking_user,
       blocked_activity.query AS blocked_statement,
       blocking_activity.query AS current_statement_in_blocking_process
FROM pg_catalog.pg_locks blocked_locks
JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks ON blocking_locks.locktype = blocked_locks.locktype
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.granted;"
```

#### Data Corruption
```bash
# Check table integrity
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT schemaname, tablename, attname, n_distinct, correlation 
FROM pg_stats 
WHERE schemaname = 'public' 
ORDER BY tablename;"

# Immediate backup if corruption suspected
pg_dump -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} --format=custom --file="/backup/emergency_backup_$(date +%Y%m%d_%H%M%S).dump"
```

### 4. Authentication & Authorization Issues

#### Better Auth Problems
```bash
# Check auth service status
curl -f ${PRODUCTION_URL}/api/auth/session

# Check organization permissions
curl -H "Authorization: Bearer ${TEST_TOKEN}" ${PRODUCTION_URL}/api/v1/collaboration/consultations

# Review auth logs
tail -f /var/log/asd-backend/auth.log | grep ERROR

# Check Better Auth database tables
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%session%' OR table_name LIKE '%user%' OR table_name LIKE '%auth%';"
```

### 5. Consultation Data Issues

#### Missing or Corrupted Consultation Data
```bash
# Check consultation data integrity
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT 
    COUNT(*) as total_consultations,
    COUNT(CASE WHEN \"createdAt\" IS NULL THEN 1 END) as missing_created_date,
    COUNT(CASE WHEN \"organizationId\" IS NULL THEN 1 END) as missing_organization
FROM public.\"Consultation\";"

# Check related data consistency
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT 
    c.id as consultation_id,
    c.title,
    COUNT(a.id) as assessment_count,
    COUNT(p.id) as project_count,
    COUNT(ct.id) as contract_count
FROM public.\"Consultation\" c
LEFT JOIN public.\"Assessment\" a ON a.\"consultationId\" = c.id
LEFT JOIN public.\"Project\" p ON p.\"assessmentId\" = a.id
LEFT JOIN public.\"Contract\" ct ON ct.\"projectId\" = p.id
GROUP BY c.id, c.title
HAVING COUNT(a.id) = 0 OR COUNT(p.id) = 0
LIMIT 10;"
```

## 🔄 Rollback Procedures

### 1. Application Rollback

#### Docker Deployment Rollback
```bash
# List recent images
docker images | head -10

# Stop current container
docker stop asd-backend-container

# Start previous version
docker run -d --name asd-backend-container-rollback \
  -p 3000:3000 \
  -e DATABASE_URL=${DATABASE_URL} \
  -e REDIS_URL=${REDIS_URL} \
  asd-backend:previous-version

# Verify rollback
curl -f ${PRODUCTION_URL}/health
```

#### Blue-Green Deployment Rollback
```bash
# Switch traffic back to blue environment
# Update load balancer configuration
# Verify green environment is healthy before decommissioning
```

### 2. Database Rollback

#### Schema Migration Rollback
```bash
# Run migration rollback (if using Prisma)
npx prisma migrate reset --preview-feature

# Manual rollback using backup
PGPASSWORD=${DB_PASSWORD} pg_restore -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} --clean --no-owner /backup/pre_migration_backup.dump
```

### 3. Configuration Rollback

#### Environment Variables
```bash
# Backup current config
cp /etc/systemd/system/asd-backend.service /backup/asd-backend.service.backup

# Restore previous config
cp /backup/asd-backend.service.previous /etc/systemd/system/asd-backend.service

# Reload and restart
sudo systemctl daemon-reload
sudo systemctl restart asd-backend
```

## 📊 Monitoring & Alerting

### Key Metrics to Monitor

1. **Application Metrics**
   - Response time (<2s requirement)
   - Error rate (<0.5% requirement)
   - Throughput (requests/second)
   - Active sessions

2. **Infrastructure Metrics**
   - CPU usage (<80%)
   - Memory usage (<80%)
   - Disk space (<85%)
   - Network I/O

3. **Database Metrics**
   - Connection count
   - Query performance
   - Lock waits
   - Cache hit ratio

4. **Business Metrics**
   - Consultation creation rate
   - Assessment completion rate
   - User login success rate
   - API endpoint availability

### Alert Thresholds

| Metric | Warning | Critical |
|--------|---------|----------|
| Response Time | >1.5s | >2s |
| Error Rate | >2% | >5% |
| CPU Usage | >70% | >90% |
| Memory Usage | >75% | >90% |
| Disk Space | >80% | >95% |
| Database Connections | >80% of max | >95% of max |

## 🔐 Security Incident Response

### Data Breach Response

1. **Immediate Actions (0-15 minutes)**
   - Isolate affected systems
   - Preserve evidence
   - Contact security team

2. **Assessment (15-60 minutes)**
   - Determine scope of breach
   - Identify affected data
   - Document timeline

3. **Containment (1-4 hours)**
   - Stop the breach
   - Secure systems
   - Implement temporary fixes

4. **Recovery (4-24 hours)**
   - Restore systems
   - Implement permanent fixes
   - Validate security

5. **Post-Incident (24-48 hours)**
   - Notify affected parties
   - Document lessons learned
   - Update security measures

### Commands for Security Investigation

```bash
# Check for suspicious login attempts
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT * FROM public.\"Session\" 
WHERE \"createdAt\" > NOW() - INTERVAL '1 hour' 
ORDER BY \"createdAt\" DESC;"

# Check API access patterns
tail -f /var/log/asd-backend/access.log | grep -E "(POST|PUT|DELETE)" | grep -v "200"

# Check for data export activities
PGPASSWORD=${DB_PASSWORD} psql -h ${DB_HOST} -p ${DB_PORT} -U ${DB_USER} -d ${DB_NAME} -c "
SELECT * FROM public.\"AuditLog\" 
WHERE action LIKE '%export%' OR action LIKE '%download%' 
AND \"createdAt\" > NOW() - INTERVAL '24 hours';"
```

## 📞 Communication Templates

### Incident Notification Template

```
🚨 INCIDENT ALERT - [SEVERITY LEVEL]

Incident ID: INC-YYYY-MM-DD-XXX
Start Time: [TIMESTAMP]
Severity: [P0/P1/P2/P3]
Status: [INVESTIGATING/IDENTIFIED/RESOLVED]

Summary: [Brief description of the issue]

Impact: [Description of user impact]

Actions Taken:
- [Action 1]
- [Action 2]

Next Steps:
- [Next step 1]
- [Next step 2]

ETA for Resolution: [TIME]

Contact: [ONCALL ENGINEER] - [EMAIL] - [PHONE]
```

### Resolution Notification Template

```
✅ INCIDENT RESOLVED

Incident ID: INC-YYYY-MM-DD-XXX
Start Time: [TIMESTAMP]
Resolution Time: [TIMESTAMP]
Duration: [DURATION]

Summary: [Brief description of the issue]

Root Cause: [Description of root cause]

Resolution: [Description of how it was resolved]

Actions to Prevent Recurrence:
- [Action 1]
- [Action 2]

Post-Incident Review: Scheduled for [DATE/TIME]
```

## 📋 Post-Incident Review Process

### Within 24 Hours
1. Conduct blameless post-mortem
2. Document timeline of events
3. Identify root cause
4. Define action items
5. Update runbooks if needed

### Within 1 Week
1. Implement preventive measures
2. Update monitoring/alerting
3. Share lessons learned
4. Update incident response procedures

## 🔗 Useful Links

- [Production Dashboard](${MONITORING_URL}/dashboard)
- [Log Management](${LOGGING_URL})
- [Database Monitoring](${DB_MONITORING_URL})
- [Application Metrics](${METRICS_URL})
- [Incident Management](${INCIDENT_MANAGEMENT_URL})

---

**Last Updated**: [DATE]
**Next Review**: [DATE]
**Document Owner**: DevOps Team
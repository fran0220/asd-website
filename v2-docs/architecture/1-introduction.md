# 1. Introduction

This document outlines the architectural approach for enhancing **ASD Professional Consultation & Project Collaboration System** with **business model transformation from course delivery to professional consultation + project collaboration**. Its primary goal is to serve as the guiding architectural blueprint for AI-driven development of new features while ensuring seamless integration with the existing system.

**Relationship to Existing Architecture:**
This document supplements existing project architecture by defining how new consultation, assessment, project management, and payment components will integrate with the current Better Auth + Hono + PostgreSQL foundation. Where conflicts arise between new business model requirements and existing course-centric patterns, this document provides guidance on maintaining consistency while implementing transformational enhancements.

**Key Enhancement Drivers:**
- Revenue optimization: 300-600% per-project increase, platform commission 10%→15%
- User relationship evolution: Short-term courses → Long-term project partnerships  
- Professional service delivery: Structured consultation workflows with assessment reports
- Technology foundation: Leverage 95% mature Better Auth Organization plugin

## Existing Project Analysis

### Current Project State

- **Primary Purpose:** ASD (Autism Spectrum Disorder) Professional Education Platform with consultation and assessment capabilities
- **Current Tech Stack:** 
  - **Backend**: Hono 4.8.12, Better Auth 1.3.4, PostgreSQL + Prisma ORM, TypeScript, Redis (IORedis)
  - **Frontend**: React 19.1.1, Vite 7.1.0, Chakra UI 3.24.2, TypeScript, Zustand, React Query
  - **AI Integration**: CopilotKit 1.9.3, Mem0 1.0.39, OpenAI 5.10.1
  - **Cloud Services**: Alibaba Cloud (ECS, RDS, OSS, DirectMail)
- **Architecture Style:** Domain-driven microservices with Better Auth Organization plugin integration
- **Deployment Method:** Node.js containerized deployment on Alibaba Cloud ECS

### Available Documentation

- ✅ **Comprehensive Technical Brief** (docs/brief.md) - 540+ lines covering MVP strategy, technology stack, business model transformation
- ✅ **Detailed PRD** (docs/prd.md) - Complete product requirements with epic structure and success metrics
- ✅ **Backend Architecture Documentation** (asd-backend/docs/architecture/) - Full domain architecture, API design, coding standards
- ✅ **Frontend Architecture Documentation** (docs_frontend/architecture/) - Component standards, routing, state management
- ✅ **Better Auth Integration Guide** (better-auth-doc/) - Complete authentication and organization management
- ✅ **CopilotKit Documentation** (CopilotKit-docs/) - AI integration patterns
- ✅ **Mem0 Documentation** (asd-backend/docs/mem0-docs/) - Memory management for AI systems

### Identified Constraints

- **Better Auth Organization Plugin Integration**: 95% complete with sophisticated 400+ line auth.ts implementation
- **Database Schema Complexity**: 20+ domain tables with comprehensive relationships via Prisma
- **Code Architecture Standards**: Strict 200-line file limits for TypeScript, 8-file folder limits
- **Frontend-Backend Gap**: 72% functional but 28% still using mock implementations
- **Performance Requirements**: <2s page load, 99.5% uptime, 500+ concurrent users
- **Testing Infrastructure**: E2E, integration, and performance testing suites established
- **Security Compliance**: Audit logging, performance monitoring, security middleware
- **Deployment Pipeline**: Docker containerization with CI/CD via GitHub Actions

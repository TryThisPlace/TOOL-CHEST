# TOOL CHEST Control Room - PRD

## Original Problem Statement
Build a Personal Tool & Personal Knowledge Base Tool Chest starting on Notion in a database named TOOL CHEST. The purpose is an online portal to a virtual project control room interface with a 3D holographic HUD environment to browse and manage AI & Project Tools.

## Architecture
- **Frontend**: React 19 + Tailwind CSS (Cyber-Holographic HUD theme)
- **Backend**: FastAPI (Python) on port 8001
- **Database**: MongoDB (motor async driver)
- **Fonts**: Orbitron, Rajdhani, Barlow, JetBrains Mono

## User Personas
- **Billy Brasa (Primary)**: Power user managing a complex AI tool ecosystem across Claude, Emergent, GenSpark, Notion, Oracle Cloud, Google Drive
- **AI Council Members**: Claude Pro, Claude API Workers, Emergent, GenSpark - automated agents with read/write access

## Core Requirements (Static)
1. Notion as Source of Truth (TOOL CHEST nodes + TOOL CHEST Links edges)
2. Oracle as consumer-facing runtime mirror
3. Google Drive as backup state memory
4. Holographic HUD interface with center viewport
5. Tool management with lifecycle (Inbox -> Active) promotion
6. Relationship tracking (Requires, Optional, Bundle, Replaces, Related)
7. Local laptop shell mode + cloud hosted copy on anyuser.org

## What's Been Implemented (Jan 2026)
- [x] Entry Portal with 3D hexagon logo, boot sequence animation, ENTER button
- [x] Control Room HUD layout (top bar, left panel, center viewport, right panel)
- [x] Tool Registry grid view with 16 seeded tools matching Notion schema
- [x] Left Panel: Platform filters, Record Type filters, Lifecycle filters
- [x] Search functionality (by name, summary, tags)
- [x] Tool Detail View with full info, links, relationships
- [x] Right Panel context display with selected tool info and edges
- [x] Graph View with interactive node-edge canvas visualization
- [x] Navigation between tools via relationship links
- [x] Backend CRUD API for tools and links
- [x] Dashboard stats endpoint
- [x] Graph data endpoint
- [x] Seed data: 16 tools, 13 relationships matching user's actual ecosystem

## Test Results
- Backend: 95% -> 100% (fixed POST status codes)
- Frontend: 100%
- Integration: 100%

## Prioritized Backlog

### P0 (Next)
- Notion API integration (when user provides API key)
- Add/Edit tools directly from the portal UI
- File reader in center viewport (read any file type in the HUD)

### P1
- Notion -> MongoDB sync pipeline
- Oracle mirror setup (when Oracle access is ready)
- GenSpark graphic package integration for custom visuals
- 3D entry animation enhancement (Three.js/React Three Fiber)

### P2
- Desktop shell wrapper (Electron/Tauri) for local laptop mode
- Dual-screen HDMI control (Tool Sets on second monitor)
- WordPress integration for anyuser.org 3D login portal
- Claude API auto-update worker (writes to Inbox lifecycle)
- State Memory folder system for isolated state snapshots
- Batch HTML reference splitting workflow

## Decision Log
- Notion = canonical infrastructure
- Oracle = runtime mirror (future)
- Links DB = dependency truth
- Batch HTML files = kept as References
- Desktop shell = Phase 2 (Electron wrapper around web HUD)
- RAM: 24GB DDR4 sufficient for current scope

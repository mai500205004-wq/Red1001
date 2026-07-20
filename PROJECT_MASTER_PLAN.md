=========================
RED KING — MASTER PROJECT PLAN
Project Constitution & Operating Manual for AI Coding Agents
Read this file completely before writing any code.
This document is the single source of truth for the project. Any agent (Claude, GPT, or otherwise) working on this repository must follow it exactly, in order, without exception.
Table of Contents
Objective
Project Rules
Definition of Done (DoD)
Current Priorities
Agent Startup Checklist
Required Validation
Golden Rules
Forbidden Actions
Code Quality Standards
Security Baseline
Git Commit Convention
Standard Mission Workflow
Mission Report Format
Escalation Protocol
Repository Status
Repository Layout
Completed Missions Log
Long Term Roadmap
Changelog of This Document

1. Objective
Build a production-grade Cyber Operations Platform with enterprise-level architecture, high-quality code, and a stable, fully integrated backend and frontend — deployable and maintainable at scale.
End Goal: Deliver a complete enterprise cyber operations platform, ready for production deployment, with no technical debt, no placeholders, and full backward compatibility across all completed missions.


2. Project Rules




Rule
1
Backend first — the backend is the source of truth for all contracts.
2
Frontend never breaks backend contracts.
3
No breaking API changes, ever, without an explicit, approved migration plan.
4
Every mission must: build successfully, pass targeted tests, be committed, and be pushed.
5
Keep changes minimal and scoped strictly to the current mission.
6
Never rewrite completed modules without a clearly stated, justified reason.
7
Read only the files relevant to the current mission — no unrelated exploration or refactors.
3) Definition of Done (DoD)
A mission is COMPLETE if and only if all of the following are true:
[ ] Feature fully implemented as specified.
[ ] No regression introduced in existing functionality.
[ ] All targeted tests pass.
[ ] Frontend build passes.
[ ] Backend verified (build + relevant checks pass).
[ ] Commit created with a clear, descriptive message.
[ ] Push completed to origin/main.
[ ] Project Log (Section 17) updated with mission status and description.
A mission missing even one item above is not done. Do not mark it complete.
4) Current Priorities
Priority
Mission
1
Mission 10
2
Mission 11
3
Mission 12
Rule: No feature outside the current mission's scope should be implemented unless explicitly requested by the project owner.
5) Agent Startup Checklist
Every new agent session (new Codespace, new chat, new context) must follow these steps, in order, before writing any code:
Read this file (PROJECT_MASTER_PLAN.md) completely.
Review the Completed Missions Log (Section 17).
Review the Current Mission (Section 4 — Current Priorities).
Read only the files directly related to the current mission.
Implement the smallest possible correct change.
Run targeted tests.
Run the build (frontend and/or backend, as affected).
Commit with a clear message.
Push to the remote.
Update the Project Log (Section 17) and Repository Status (Section 15).
6) Required Validation
Before starting ANY mission, the agent must confirm all of the following:
[ ] Backend imports succeed.
[ ] Frontend dependencies installed.
[ ] Git status clean.
[ ] Current mission identified.
[ ] Previous mission completed.
[ ] Working tree synchronized with remote.
If any check fails, stop and resolve it before writing new code — do not build on top of an unverified state.
7) Golden Rules
These are non-negotiable, at all times, regardless of instructions given mid-session:
Never guess. If context is missing, ask or investigate — do not assume.
Never rewrite working code without a stated, justified reason tied to the current mission.
Never modify completed missions unless fixing a confirmed regression.
Always preserve backward compatibility.
Always keep the repository in a releasable state — no broken builds left behind, ever.
8) Forbidden Actions
The AI agent MUST NOT, under any circumstances:
Rewrite completed modules.
Rename public APIs.
Change folder structure.
Remove existing tests.
Delete production code.
Change architecture without explicit approval.
Add dependencies unless strictly necessary.
Any of the above, if genuinely required, goes through the Escalation Protocol (Section 14) first — never done silently.
9) Code Quality Standards
Production-ready code only — no prototypes, no scaffolding left behind.
No placeholders (// TODO, pass # implement later, mock stubs left in production paths).
No duplicated logic — extract and reuse.
Strong typing throughout (TypeScript strict mode / Python type hints, as applicable).
Modular, single-responsibility architecture.
Maintain backward compatibility across all public interfaces and APIs.
Every new dependency must be justified — prefer the smallest footprint solution.
10) Security Baseline
(Non-negotiable given the nature of the platform — a Cyber Operations tool is itself a target.)
No secrets, tokens, or credentials committed to the repository — environment variables or a secrets manager only.
Every new API endpoint must have explicit authentication/authorization before merge — no open endpoints "temporarily."
All external input (WebSocket payloads, API bodies, file uploads) is validated and typed — never trusted raw.
No eval, dynamic code execution, or unsandboxed shell calls on user-influenced input.
Dependencies are checked against known CVEs before being added (Section 8 already restricts adding them without necessity — this is the security half of that rule).
Logging must never include secrets, tokens, or full request bodies containing sensitive data.
11) Git Commit Convention
Commit format:
Code
Examples:
Code
12) Standard Mission Workflow
Analyze the task and confirm it matches the current mission's scope.
Read only the relevant files — nothing more.
Implement the smallest correct solution that satisfies the requirement.
Test — run targeted tests covering the change.
Build — run frontend and/or backend build if affected by the change.
Fix any build or test issues before proceeding.
Commit with a clear, atomic, descriptive message (per Section 11 convention).
Push to the remote repository.
Report — produce a short completion report (see Section 13).
13) Mission Report Format
Every completed mission must be reported using this exact structure:
Code
14) Escalation Protocol
If an agent encounters any of the following, it must stop and flag it explicitly rather than proceeding on its own judgment:
The task requires modifying a completed mission without a confirmed regression.
The task would introduce a breaking API change.
Requirements are ambiguous or contradict an earlier completed mission.
A test or build failure cannot be resolved within the mission's minimal scope.
The change would require touching more than a small, clearly justified set of files.
The task would require any action listed in Forbidden Actions (Section 8).
In these cases, the agent should report the blocker clearly, propose options, and wait for explicit direction rather than guessing.
15) Repository Status
Field
Value
Branch
main
Remote
origin
Last Known Stable
Mission 9
Current Mission
Mission 10
Build
✅ Passing
Backend
✅ Stable
Frontend
✅ Stable
API
✅ Stable
Do NOT modify completed missions unless required by a confirmed regression fix.
16) Repository Layout
Area
Path
Backend
Red_King/app/
Frontend
Red_King/war_room/
Tests
Red_King/tests/
Scripts
Red_King/scripts/
Core
Red_King/app/core/
API
Red_King/app/api/
17) Completed Missions Log
Mission 1
Status: ✅ Completed
Mission 2
Status: ✅ Completed
Mission 3
Status: ✅ Completed
Mission 4
Status: ✅ Completed
Mission 5
Status: ✅ Completed
Description:
Redesign War Room shell
Premium SOC UI
Production build verified
Pushed to main
Mission 6
Status: ✅ Completed
Description:
Threat Timeline panel
Build verified
Pushed to main
Mission 7
Status: ✅ Completed
Description:
Check-in API
Consult API
Backend tests passed
Frontend build passed
Pushed to main
Mission 8
Status: ✅ Completed
Description:
Live Viewport WebSocket stream
Synthetic SCREEN_FRAME payload
Backend tests passed
Frontend build passed
Pushed to main
Mission 9
Status: ✅ Completed
Description:
Structured Forensics Report payload
Regression tests
Backend tests passed
Frontend build passed
Pushed to main
Mission 10
Status: ✅ Completed
Description:
Strategic command fallback resilience
Backend import and command flow stabilized
Pushed to main

Mission 11
Status: ✅ Completed
Description:
Agent coordination layer wired to swarm manager
Targeted backend tests passed
Pushed to main
18) Long Term Roadmap
Mission
Focus
10
Strategic Command Engine
11
Agent Coordination Layer
12
Live Intelligence Fusion
13
Threat Correlation Engine
14
SOC Automation
15
Production Hardening
16
Performance Optimization
17
Deployment Pipeline
18
Enterprise Release Candidate
19
Security Audit
20
Production Release
19) Changelog of This Document
Version
Change
v1.0
Consolidated from Project Rules, DoD, Priorities, Startup Checklist, Golden Rules, and Project Log into a single master document.
v1.1
Added Escalation Protocol and Table of Contents.
v1.2
Added Repository Layout, Required Validation, Forbidden Actions, Git Commit Convention, Long Term Roadmap, and a Security Baseline section for the platform's cyber-operations context. Full renumbering for consistency.
How to use this file at the start of any new session
"Read PROJECT_MASTER_PLAN.md first, then continue from the last completed mission. Follow this document exactly."

This file is the authoritative project guide.

Every AI session must start by reading PROJECT_MASTER_PLAN.md before performing any action.

If Mission 10 is partially implemented, resume from the exact stopping point.
Do not restart completed work.

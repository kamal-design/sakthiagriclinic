---
trigger: always_on
---
# UI/UX Spec Contract Rule

Every UI/UX or feature specification created by `spec-planner` in `artifacts/specs/<feature>-spec.md` MUST include these verifiable sections before implementation begins:

1. **Requirement IDs (`REQ-01`..`REQ-N`)**: Numbered, falsifiable functional, bilingual (EN/TA), and outdoor-contrast (`48px` tap target, icon + label status, Karamadai Living Soil tokens) acceptance criteria.
2. **Mermaid User-Flow Diagram**: A valid `mermaid` flowchart showing every screen transition and decision branch so developers can visually verify the flow in Antigravity's Artifact Viewer.
3. **UI State Matrix**: A Markdown table with explicit rows for **Empty**, **Loading**, **Success**, **Validation Error**, **Offline**, and **Mobile (`390×844`) / Desktop (`1280×800`)** viewports for each affected component.
4. **Playwright Selector Contract**: Exact `getByRole` or `data-testid` locators mapped to each `REQ-ID`.
5. **Out of Scope**: Explicit boundaries to prevent unnecessary refactors or over-engineering.

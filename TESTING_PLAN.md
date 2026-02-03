# Testing Implementation Plan - Sophia

## Goal
Implement robust testing for Sophia, covering unit logic and end-to-end user flows.

## 1. Unit & Integration Tests (Bun + React Testing Library)
We will use Bun's test runner which is fast and Jest-compatible.

**Status**: ✅ Passed (6 tests)

### Test Suites
1.  **Store Logic (`store.test.ts`)**
    - ✅ Verify `setSelectedTool` updates state.
    - ✅ Verify `setDirty` flag works.
    - ✅ Verify `toggleSidebar`.
2.  **Component Rendering (`Canvas.test.tsx`)**
    - ✅ Render `NoteNode` and check if textarea exists.
    - ✅ Render `Toolbar` and click buttons to verify store update.

## 2. End-to-End (E2E) Test (Browser Agent)
Since we are an agent, we will perform the E2E test "manually" using the `browser_subagent`.

**Status**: ⚠️ Skipped (Environment Error)
*The automated browser could not launch due to system configuration ($HOME var missing). Manual verification required.*

### E2E Script (Manual)
1.  **Start App**: Run `bun dev --port 3001`.
2.  **Launch Browser**: Open `http://localhost:3001`.
3.  **Flow**:
    - Check if Canvas loads.
    - Click "Note" tool.
    - Click on Canvas -> Verify Note appears.
    - Type text into Note.
    - Refresh Page.
    - Verify Note and Text persist.

# GitHub Project Integration: codeArchi v2.0 Enhancement

## Connection Status: ✅ CONNECTED

The **codeArchi v2.0 Enhancement** project is successfully connected and actively tracking development progress.

### Project Details
- **Repository**: `muzma/codeArchi`
- **Project**: [codeArchi v2.0 Enhancement](https://github.com/users/muzma/projects/10)
- **Visibility**: Private
- **Project ID**: 10
- **Status**: Active tracking

---

## Current Project Status

### Tracked Stories (9 total)
1. **STORY-1.1**: Architecture Diagram Parser and Converter (#390) - In Progress
2. **STORY-1.2**: GitGraph Diagram Parser and Converter (#391) - Ready
3. **STORY-1.3**: Entity Relationship Diagram (ERD) Parser and Converter (#392) - Ready
4. **STORY-1.4**: ZenUML Diagram Parser and Converter (#393) - Ready
5. **STORY-1.5**: Packet Diagram Parser and Converter (#394) - Ready
6. **STORY-1.6**: Diagram Type Detection and Routing Enhancement (#395) - Ready
7. **STORY-1.7**: Comprehensive Regression Testing and Documentation (#396) - Ready
8. **STORY-2.1**: Insert Menu Core Component and Navigation (#397) - Ready
9. **EPIC-1 Completion and Integration - Brownfield Enhancement** (#398) - Ready

### Epic Structure
- **EPIC-1**: New Mermaid Diagram Type Support (Stories 1.1-1.7) ✅ Stories Created
- **EPIC-2**: Insert Menu & UI Framework (Story 2.1 + additional stories) 📋 In Progress
- **EPIC-3**: AI-Powered Diagram Generation (Planned)
- **EPIC-4**: Template Catalog System (Planned)
- **EPIC-5**: Visual Style Enhancements (Planned)

### Recent Activity
- ✅ All EPIC-1 story cards created with detailed technical specifications
- ✅ GitHub project connection established and verified
- ✅ EPIC-1 completion refinement epic created (#398)
- ✅ Label system and workflow configured

---

## Integration Commands & Workflow

### Essential Commands for Project Management

```bash
# View project status and items
gh project view 10 --owner muzma
gh project item-list 10 --owner muzma --limit 20

# View specific story details
gh issue view 390 --repo muzma/codeArchi  # STORY-1.1
gh issue view 398 --repo muzma/codeArchi  # EPIC-1 Completion

# Create new story issue from local story card
gh issue create --title "STORY-X.Y: Story Title" \
  --body-file docs/stories/STORY-X.Y-description.md \
  --repo muzma/codeArchi \
  --label "epic-1-diagram-types,story,sprint-1"

# Add issue to project
gh project item-add 10 --owner muzma --url https://github.com/muzma/codeArchi/issues/XXX

# Update story status
gh issue edit XXX --add-label "in-progress"
gh issue edit XXX --remove-label "ready"

# List available labels
gh label list --repo muzma/codeArchi

# Check project connectivity
gh project view 10 --owner muzma
```

### Story Creation Workflow

1. **Create detailed story card** in `docs/stories/` using established template
2. **Create GitHub issue** from story card using CLI or UI
3. **Add to project** using project ID (10) and issue URL
4. **Set appropriate labels**: epic-X, story, sprint-X, priority
5. **Assign milestone** and **story points** in project fields

---

## Project Board Configuration (Historical Reference)

*Note: The "codeArchi v2.0 Enhancement" project is already set up. The following is reference for understanding the configuration.*

### Board Settings

**Project Name**: `mermaid-to-excalidraw v2.0 Enhancement`
**Description**:
```
Major enhancement adding 5 new diagram types (Architecture, GitGraph, ERD, ZenUML, Packet),
AI-powered diagram generation, template catalog (100+ templates), icon library (250+ icons),
and visual style modernization.

Timeline: 16 weeks (4 sprints)
Total: 25 stories, 115 story points
```

**Visibility**: Private
**Template**: Start from scratch (Table view)

---

## Custom Fields Setup

Add these custom fields to your project:

### 1. Status (Single Select)
- 📋 **Backlog** - Not yet started
- 🎯 **Ready** - Ready for development
- 🚧 **In Progress** - Currently being worked on
- 👀 **In Review** - Code review in progress
- ✅ **Done** - Completed and merged
- 🚫 **Blocked** - Waiting on dependencies

### 2. Epic (Single Select)
- 🔷 **Epic 1: New Diagram Types** (31 pts)
- 🎨 **Epic 2: Insert Menu UI** (19 pts)
- 🤖 **Epic 3: AI Generation** (26 pts)
- 📚 **Epic 4: Templates & Icons** (26 pts)
- ✨ **Epic 5: Visual Style** (13 pts)

### 3. Sprint (Single Select)
- **Sprint 1** (Weeks 1-4) - Foundation
- **Sprint 2** (Weeks 5-8) - UI Framework
- **Sprint 3** (Weeks 9-12) - AI & Templates
- **Sprint 4** (Weeks 13-16) - Content & Polish

### 4. Story Points (Number)
Values: 1, 2, 3, 5, 8, 13

### 5. Priority (Single Select)
- 🔴 **Critical** - Must have for release
- 🟠 **High** - Important for release
- 🟡 **Medium** - Nice to have
- 🟢 **Low** - Future enhancement

### 6. Type (Single Select)
- **Story** - User story
- **Task** - Technical task
- **Bug** - Bug fix
- **Spike** - Research/investigation

### 7. Assignee (Built-in)
GitHub username

### 8. Labels (Built-in)
- `epic-1-diagram-types`
- `epic-2-insert-menu`
- `epic-3-ai-generation`
- `epic-4-templates-icons`
- `epic-5-visual-style`
- `backend`
- `frontend`
- `testing`
- `documentation`
- `good-first-issue`

---

## Board Views

### View 1: Sprint Board (Default)
**Type**: Table
**Group by**: Sprint
**Sort by**: Priority (descending), Story Points (descending)
**Filters**:
- Status is not "Done"
- Type is "Story"

**Columns displayed**:
- Title
- Status
- Epic
- Story Points
- Priority
- Assignee

---

### View 2: Epic Roadmap
**Type**: Board
**Group by**: Epic
**Sort by**: Story Points (descending)
**Filters**: None

**Columns**:
- Epic 1: New Diagram Types
- Epic 2: Insert Menu UI
- Epic 3: AI Generation
- Epic 4: Templates & Icons
- Epic 5: Visual Style

---

### View 3: Current Sprint
**Type**: Table
**Group by**: Status
**Sort by**: Priority (descending)
**Filters**:
- Sprint is "[Current Sprint]"

**Columns displayed**:
- Title
- Status
- Epic
- Story Points
- Assignee

---

### View 4: Backlog
**Type**: Table
**Group by**: Epic
**Sort by**: Priority (descending), Story Points (descending)
**Filters**:
- Status is "Backlog" or "Ready"

**Columns displayed**:
- Title
- Epic
- Sprint
- Story Points
- Priority

---

### View 5: Burndown (Manual)
**Type**: Table
**Group by**: Sprint
**Sort by**: Status
**Filters**: None

**Custom calculation**: Track completed vs. remaining story points per sprint

---

## Automation Rules

### Rule 1: Auto-move to "In Progress"
**Trigger**: Issue is assigned
**Condition**: Status is "Ready" or "Backlog"
**Action**: Set Status to "In Progress"

---

### Rule 2: Auto-move to "In Review"
**Trigger**: Pull request is opened
**Condition**: PR linked to issue
**Action**: Set Status to "In Review"

---

### Rule 3: Auto-close on merge
**Trigger**: Pull request is merged
**Condition**: PR linked to issue
**Action**:
- Set Status to "Done"
- Close issue

---

### Rule 4: Label sync
**Trigger**: Epic field is changed
**Action**: Add corresponding label (`epic-1-diagram-types`, etc.)

---

## Issue Template

When creating issues from stories, use this format:

```markdown
## User Story
As a [user type],
I want [action],
so that [benefit].

## Business Value
[Why this story matters - from story card]

## Acceptance Criteria
- [ ] AC1: [Description]
- [ ] AC2: [Description]
- [ ] AC3: [Description]
...

## Integration Verification
- [ ] IV1: [Backward compatibility check]
- [ ] IV2: [Integration check]
- [ ] IV3: [Performance check]

## Technical Implementation
**Files to create/modify**:
- `path/to/file.ts`

**Dependencies**:
- Package X version Y

**Pattern to follow**:
[Architecture pattern description]

## Test Cases
### Test Case 1: [Name]
**Input**:
```
[test input]
```

**Expected Output**:
[expected result]

## Definition of Done
- [ ] All acceptance criteria met
- [ ] Code reviewed and approved
- [ ] Unit tests written (80%+ coverage)
- [ ] Integration tests passing
- [ ] Documentation updated
- [ ] No regression in existing functionality

## Reference Documentation
- PRD: docs/prd.md
- Architecture: docs/architecture.md
- Epic: docs/epics/[epic-file].md
- Story Card: docs/stories/STORY-X.Y.md

## Story Points: [X]
## Epic: [Epic Name]
## Sprint: [Sprint Number]
## Priority: [Critical/High/Medium/Low]
```

---

## Creating Issues from Stories

### Method 1: Manual Creation (GitHub UI)

1. Navigate to **Issues** → **New issue**
2. Copy content from story card template
3. Fill in custom fields:
   - Epic: [Select from dropdown]
   - Sprint: [Select sprint]
   - Story Points: [Enter points]
   - Priority: [Select priority]
   - Status: Backlog
4. Add labels: `epic-X-name`, `story`
5. Click **Create issue**

---

### Method 2: Bulk Import (GitHub CLI)

Save this script as `create-issues.sh`:

```bash
#!/bin/bash

# Create STORY-1.1: Architecture Diagram
gh issue create \
  --title "STORY-1.1: Architecture Diagram Parser and Converter" \
  --body-file docs/stories/STORY-1.1-architecture-diagram.md \
  --label "epic-1-diagram-types,story,sprint-1" \
  --assignee "@me" \
  --project "mermaid-to-excalidraw v2.0 Enhancement"

# Create STORY-1.2: GitGraph Diagram
gh issue create \
  --title "STORY-1.2: GitGraph Diagram Parser and Converter" \
  --body "User Story: As a developer documenting Git workflows..." \
  --label "epic-1-diagram-types,story,sprint-1" \
  --project "mermaid-to-excalidraw v2.0 Enhancement"

# ... repeat for all 25 stories
```

Run:
```bash
chmod +x create-issues.sh
./create-issues.sh
```

---

### Method 3: CSV Import

Create `stories-import.csv`:

```csv
Title,Body,Labels,Epic,Sprint,Story Points,Priority,Status
"STORY-1.1: Architecture Diagram Parser and Converter","As a developer using mermaid-to-excalidraw, I want to convert Mermaid Architecture diagrams...","epic-1-diagram-types,story","Epic 1: New Diagram Types","Sprint 1",5,"Critical","Ready"
"STORY-1.2: GitGraph Diagram Parser and Converter","As a developer documenting Git workflows...","epic-1-diagram-types,story","Epic 1: New Diagram Types","Sprint 1",5,"High","Backlog"
...
```

1. Go to **Projects** → **Import items**
2. Upload `stories-import.csv`
3. Map columns to custom fields

---

## Sprint Planning Workflow

### Sprint 1 Setup (Weeks 1-4)

1. **Filter backlog**: Epic 1 + Epic 5
2. **Select stories**:
   - STORY-1.1 (5 pts)
   - STORY-1.2 (5 pts)
   - STORY-1.3 (5 pts)
   - STORY-1.4 (5 pts)
   - STORY-1.5 (5 pts)
   - STORY-1.6 (3 pts)
   - STORY-1.7 (3 pts)
   - STORY-5.1 (5 pts)
   - STORY-5.2 (5 pts)
   - STORY-5.3 (3 pts)
3. **Set Sprint field**: Sprint 1
4. **Set Status**: Ready
5. **Total points**: 44 points

**Sprint Goal**: Complete all 5 new diagram types and visual style modernization

---

### Sprint 2 Setup (Weeks 5-8)

1. **Filter backlog**: Epic 2
2. **Select stories**:
   - STORY-2.1 (5 pts)
   - STORY-2.2 (5 pts)
   - STORY-2.3 (3 pts)
   - STORY-2.4 (3 pts)
   - STORY-2.5 (3 pts)
3. **Set Sprint field**: Sprint 2
4. **Total points**: 19 points

**Sprint Goal**: Complete Insert menu UI framework with all submenus

---

### Sprint 3 Setup (Weeks 9-12)

1. **Filter backlog**: Epic 3 + Epic 4 (partial)
2. **Select stories**:
   - STORY-3.1 (5 pts)
   - STORY-3.2 (5 pts)
   - STORY-3.3 (8 pts)
   - STORY-3.4 (5 pts)
   - STORY-3.5 (3 pts)
   - STORY-4.1 (5 pts)
   - STORY-4.2 (5 pts)
3. **Set Sprint field**: Sprint 3
4. **Total points**: 36 points

**Sprint Goal**: Complete AI integration and template catalog infrastructure

---

### Sprint 4 Setup (Weeks 13-16)

1. **Filter backlog**: Epic 4 (remaining)
2. **Select stories**:
   - STORY-4.3 (8 pts)
   - STORY-4.4 (5 pts)
   - STORY-4.5 (3 pts)
3. **Set Sprint field**: Sprint 4
4. **Total points**: 16 points

**Sprint Goal**: Complete template content creation and asset optimization

---

## Tracking Progress

### Daily Standup View
Use **Current Sprint** view filtered by:
- Status: In Progress
- Assignee: @me

**Standup questions**:
1. Yesterday: Check "Done" items
2. Today: Check "In Progress" items
3. Blockers: Check "Blocked" items

---

### Weekly Sprint Review

1. **Switch to Burndown view**
2. **Calculate**:
   - Completed points this week
   - Remaining points in sprint
   - Velocity (points/week)
3. **Update**:
   - Move unfinished stories to next sprint
   - Adjust sprint plan if velocity differs

---

### Epic Progress Dashboard

Create a **README** in your project:

```markdown
## Epic Progress

| Epic | Total | Completed | Remaining | Progress |
|------|-------|-----------|-----------|----------|
| Epic 1: New Diagram Types | 31 | 0 | 31 | ░░░░░░░░░░ 0% |
| Epic 2: Insert Menu UI | 19 | 0 | 19 | ░░░░░░░░░░ 0% |
| Epic 3: AI Generation | 26 | 0 | 26 | ░░░░░░░░░░ 0% |
| Epic 4: Templates & Icons | 26 | 0 | 26 | ░░░░░░░░░░ 0% |
| Epic 5: Visual Style | 13 | 0 | 13 | ░░░░░░░░░░ 0% |
| **TOTAL** | **115** | **0** | **115** | ░░░░░░░░░░ 0% |

## Sprint Progress

| Sprint | Points | Completed | Remaining | Status |
|--------|--------|-----------|-----------|--------|
| Sprint 1 (Weeks 1-4) | 44 | 0 | 44 | 🎯 Planned |
| Sprint 2 (Weeks 5-8) | 19 | 0 | 19 | 📋 Backlog |
| Sprint 3 (Weeks 9-12) | 36 | 0 | 36 | 📋 Backlog |
| Sprint 4 (Weeks 13-16) | 16 | 0 | 16 | 📋 Backlog |
```

Update weekly after sprint review.

---

## Milestones

Create GitHub Milestones for each sprint:

### Milestone 1: Sprint 1 - Foundation
**Due Date**: Week 4
**Description**: Complete all 5 new diagram types and visual style modernization
**Stories**: 10 (44 points)

### Milestone 2: Sprint 2 - UI Framework
**Due Date**: Week 8
**Description**: Complete Insert menu UI with all submenus
**Stories**: 5 (19 points)

### Milestone 3: Sprint 3 - AI & Templates
**Due Date**: Week 12
**Description**: Complete AI integration and template catalog infrastructure
**Stories**: 7 (36 points)

### Milestone 4: Sprint 4 - Content & Polish
**Due Date**: Week 16
**Description**: Complete template content creation and asset optimization
**Stories**: 3 (16 points)

---

## Pull Request Integration

### PR Template

Create `.github/PULL_REQUEST_TEMPLATE.md`:

```markdown
## Related Issue
Closes #[issue number]

## Story
[Story ID and title, e.g., STORY-1.1: Architecture Diagram Parser]

## Changes
- [ ] Added architecture diagram parser
- [ ] Added architecture diagram converter
- [ ] Added unit tests (80%+ coverage)
- [ ] Updated documentation

## Testing
- [ ] All existing tests pass
- [ ] New tests added and passing
- [ ] Manual testing completed

## Integration Verification
- [ ] IV1: Existing diagrams still work
- [ ] IV2: New diagram type detected correctly
- [ ] IV3: Performance benchmarks met

## Screenshots (if applicable)
[Add screenshots of UI changes]

## Epic: [Epic Name]
## Story Points: [X]
```

### PR Workflow

1. Create branch: `story-1.1-architecture-diagram`
2. Make changes, commit
3. Push and open PR
4. Link PR to issue: `Closes #123` in PR description
5. Request review
6. **Automation**: Issue moves to "In Review"
7. Merge PR
8. **Automation**: Issue moves to "Done" and closes

---

## GitHub Actions Integration

### Workflow: Update Project on Merge

Create `.github/workflows/update-project.yml`:

```yaml
name: Update Project Board

on:
  pull_request:
    types: [closed]

jobs:
  update-board:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    steps:
      - name: Update story points
        uses: actions/github-script@v6
        with:
          script: |
            // Get linked issues
            const issues = context.payload.pull_request.body.match(/#\d+/g);

            // Update project board
            // (Implementation depends on GitHub Projects API)
```

---

## Export and Backup

### Weekly Backup Script

```bash
#!/bin/bash

# Export project data
gh project list --owner excalidraw --format json > project-backup.json

# Export issues
gh issue list --state all --json number,title,state,labels,assignees > issues-backup.json

# Commit to docs
git add project-backup.json issues-backup.json
git commit -m "chore: backup project data $(date +%Y-%m-%d)"
git push
```

---

## Best Practices

### 1. Keep Board Updated
- Update status daily
- Move cards during standup
- Close completed issues promptly

### 2. Story Point Estimation
- Use planning poker for team consensus
- Re-estimate if story grows
- Track actual vs. estimated for velocity

### 3. Dependencies Management
- Mark blocked issues with "Blocked" status
- Add comment explaining blocker
- Link to blocking issue

### 4. Sprint Planning
- Plan sprint capacity (40-50 points for 1 dev, 4 weeks)
- Leave 20% buffer for bugs/tech debt
- Don't overcommit

### 5. Documentation
- Link PRs to issues
- Update story cards with implementation notes
- Keep architecture doc current

---

## Quick Reference Commands

```bash
# List all issues in project
gh issue list --project "mermaid-to-excalidraw v2.0 Enhancement"

# Create new issue
gh issue create --title "STORY-X.Y: Title" --body-file story.md --label epic-X

# Update issue
gh issue edit 123 --add-label "in-progress"

# Close issue
gh issue close 123 --comment "Completed in PR #456"

# View project
gh project view 10 --owner muzma

# Export project items
gh project item-list 10 --owner muzma --format json
```

---

## Sync Status and Next Steps

### ✅ Completed Integration Tasks
- [x] GitHub project connection established and verified
- [x] All EPIC-1 stories created in GitHub project (#390-#397)
- [x] EPIC-1 completion refinement epic created (#398)
- [x] Label system and workflow configured
- [x] Command line integration documented
- [x] Local story cards created for all EPIC-1 stories (1.1-1.7)
- [x] Local story cards created for EPIC-2 stories (2.1-2.5)

### 🔄 Ongoing Tasks
- [ ] Status synchronization between local files and GitHub issues
- [ ] Create GitHub issues for remaining stories (STORY-2.2-2.5)
- [ ] Set up milestones for sprint planning
- [ ] Configure automation for project updates

### 📋 Immediate Action Items
1. **Create GitHub issues** for STORY-2.2-2.5 using local story cards
2. **Add new issues** to GitHub project
3. **Update project status** to reflect current progress
4. **Begin development** on prioritized stories

### 🔧 Quick Commands to Get Started

```bash
# Create remaining EPIC-2 issues
gh issue create --title "STORY-2.2: Diagram as Code Submenu" --body-file docs/stories/STORY-2.2-diagram-as-code-submenu.md --repo muzma/codeArchi --label "epic-2-insert-menu,story,sprint-2"

gh issue create --title "STORY-2.3: Shape Library Submenu" --body-file docs/stories/STORY-2.3-shape-library-submenu.md --repo muzma/codeArchi --label "epic-2-insert-menu,story,sprint-2"

gh issue create --title "STORY-2.4: UI State Management and Persistence" --body-file docs/stories/STORY-2.4-ui-state-management-persistence.md --repo muzma/codeArchi --label "epic-2-insert-menu,story,sprint-2"

gh issue create --title "STORY-2.5: Accessibility and Keyboard Navigation" --body-file docs/stories/STORY-2.5-accessibility-keyboard-navigation.md --repo muzma/codeArchi --label "epic-2-insert-menu,story,sprint-2"

# Add new issues to project (replace XXX with actual issue numbers)
gh project item-add 10 --owner muzma --url https://github.com/muzma/codeArchi/issues/XXX
```

---

**Setup Time**: ~2 hours
**Maintenance**: ~30 min/week (sprint planning, board grooming)
**Benefits**: Clear visibility, automated workflows, progress tracking
**Connection Status**: ✅ ACTIVE & FULLY CONNECTED

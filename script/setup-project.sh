#!/bin/bash

set -e

echo "📦 Creating GitHub Project..."
# Create project and get both ID and number
PROJECT_JSON=$(gh project create --owner muzma --title "codeArchi v2.0 Enhancement" --format json)
PROJECT_ID=$(echo "$PROJECT_JSON" | jq -r '.id')
PROJECT_NUMBER=$(echo "$PROJECT_JSON" | jq -r '.number')

echo "✅ Project created: #$PROJECT_NUMBER (ID: $PROJECT_ID)"

echo ""
echo "🏷️  Creating custom fields..."
# Add custom fields using project number
gh project field-create $PROJECT_NUMBER --owner muzma --name "Epic" --data-type SINGLE_SELECT --single-select-options "Epic 1,Epic 2,Epic 3,Epic 4,Epic 5"
gh project field-create $PROJECT_NUMBER --owner muzma --name "Sprint" --data-type SINGLE_SELECT --single-select-options "Sprint 1,Sprint 2,Sprint 3,Sprint 4"
gh project field-create $PROJECT_NUMBER --owner muzma --name "Story Points" --data-type NUMBER
gh project field-create $PROJECT_NUMBER --owner muzma --name "Priority" --data-type SINGLE_SELECT --single-select-options "Critical,High,Medium,Low"

echo "✅ Custom fields created"

echo ""
echo "🏷️  Creating labels..."
# Create all required labels
LABELS=(
  "epic-1-diagram-types:New diagram type parsers:0366d6"
  "epic-2-insert-menu:Insert menu UI components:1d76db"
  "epic-5-visual-style:Visual styling improvements:5319e7"
  "story:User story:a2eeef"
  "sprint-1:Sprint 1:d4c5f9"
  "sprint-2:Sprint 2:c5def5"
  "critical:Critical priority:d73a4a"
  "high:High priority:ff9800"
  "medium:Medium priority:fef2c0"
  "low:Low priority:c5def5"
  "frontend:Frontend changes:1d76db"
  "testing:Testing related:bfd4f2"
  "documentation:Documentation:0075ca"
  "accessibility:Accessibility improvements:7057ff"
)

for label_spec in "${LABELS[@]}"; do
  IFS=':' read -r name description color <<< "$label_spec"
  gh label create "$name" --description "$description" --color "$color" --force 2>/dev/null || true
done

echo "✅ Labels created"

echo ""
echo "🎯 Creating milestones..."
# Create milestones
gh api repos/muzma/codeArchi/milestones -f title="Sprint 1 - Foundation" -f description="Core diagram parsers and visual style" 2>/dev/null || true
gh api repos/muzma/codeArchi/milestones -f title="Sprint 2 - UI Framework" -f description="Insert menu and UI components" 2>/dev/null || true

echo "✅ Milestones created"

echo ""
echo "📝 Importing issues from CSV..."

# Check for Python availability (try py launcher first on Windows)
if command -v py &> /dev/null && py --version &> /dev/null; then
    PYTHON_CMD="py"
elif command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif [ -f "/d/Program Files/Python/Python311/python.exe" ]; then
    PYTHON_CMD="/d/Program Files/Python/Python311/python.exe"
else
    echo "⚠️  Python not found. Installing issues requires Python."
    echo "Please install Python from https://www.python.org/downloads/ or Microsoft Store"
    echo ""
    echo "Alternatively, you can manually create issues from docs/github-issues-import.csv"
    exit 1
fi

# Import issues using Python for proper CSV parsing
$PYTHON_CMD - <<'PYTHON_SCRIPT'
import csv
import subprocess
import sys
import io

# Force UTF-8 output on Windows
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

def create_issue(title, body, labels, milestone):
    """Create a GitHub issue using gh CLI"""
    if not title or title == "Title":  # Skip header and empty titles
        return None

    cmd = ["gh", "issue", "create", "--title", title, "--body", body]

    if labels and labels.strip():
        cmd.extend(["--label", labels])

    if milestone and milestone.strip():
        cmd.extend(["--milestone", milestone])

    try:
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        return result.stdout.strip()
    except subprocess.CalledProcessError as e:
        print(f"[X] Error creating issue '{title[:50]}...': {e.stderr}", file=sys.stderr)
        return None

# Read and process CSV
with open('docs/github-issues-import.csv', 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    issue_count = 0
    for row in reader:
        title = row.get('Title', '').strip()
        body = row.get('Body', '').strip()
        labels = row.get('Labels', '').strip()
        milestone = row.get('Milestone', '').strip()

        issue_url = create_issue(title, body, labels, milestone)
        if issue_url:
            issue_count += 1
            print(f"[OK] Created: {title[:60]}... ({issue_url})")

    print(f"\n[OK] Created {issue_count} issues successfully")

PYTHON_SCRIPT

echo ""
echo "✅ Project setup complete!"
echo ""
echo "🔗 View your project at: https://github.com/users/muzma/projects/$PROJECT_NUMBER"

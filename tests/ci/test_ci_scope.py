import unittest
from automation.validation.ci_scope import documentation_only


class ScopeTests(unittest.TestCase):
    def test_documentation(self):
        self.assertTrue(documentation_only(["docs/PROJECT_STATUS.md", "docs/DAILY_AUDIT_STATE.json", "CHANGELOG.md"]))

    def test_fail_closed(self):
        for path in ("src/App.tsx", "public/data/congress/2026.json", "data/history/boe-review.json",
                     "docs/arbitrary.json", ".github/workflows/check-application.yml", "docs/../src/a.md",
                     "automation/audit/source_cache.py", "tests/e2e/right-detail.spec.ts"):
            self.assertFalse(documentation_only(["docs/PROJECT_STATUS.md", path]), path)
        self.assertFalse(documentation_only([]))

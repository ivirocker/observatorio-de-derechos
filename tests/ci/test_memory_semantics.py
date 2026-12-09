"""Regression cases for blocking semantic checks on versioned memory."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / ".github" / "workflows"))
from check_memory_semantics import dependency_problems, unique_object


class MemorySemanticTests(unittest.TestCase):
    def test_duplicate_keys_cannot_override_publication_policy(self):
        with self.assertRaisesRegex(ValueError, "duplicada"):
            unique_object([("publicationAllowed", False), ("publicationAllowed", True)])

    def test_detectors_accept_forward_links_but_not_missing_or_cyclic_links(self):
        items = [{"id": "AUD-07", "dependencies": ["AUD-10"]}, {"id": "AUD-10", "dependencies": []}]
        self.assertEqual(dependency_problems(items), [])
        items[1]["dependencies"] = ["AUD-07"]
        self.assertEqual(dependency_problems(items), ["AUD-07", "AUD-10"])
        items[1]["dependencies"] = ["AUD-50"]
        self.assertEqual(dependency_problems(items), ["AUD-07", "AUD-10"])

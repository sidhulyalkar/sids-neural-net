#!/usr/bin/env python3
"""Local Git fixtures: conflict, identical overlap, disjoint media and no mutation."""
import importlib.util
import os
import tempfile
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "audit", Path(__file__).with_name("audit-cross-branch-integration.py"))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)

with tempfile.TemporaryDirectory() as tmp:
    previous = Path.cwd()
    try:
        os.chdir(tmp)
        audit.git("init", "-b", "main")
        audit.git("config", "user.name", "Integration Fixture")
        audit.git("config", "user.email", "fixture@example.invalid")
        Path("shared.txt").write_text("base\n")
        Path("identical.txt").write_text("base\n")
        audit.git("add", ".")
        audit.git("commit", "-m", "base")
        audit.git("branch", "side")
        Path("shared.txt").write_text("main\n")
        Path("identical.txt").write_text("same\n")
        audit.git("commit", "-am", "main")
        audit.git("checkout", "side")
        Path("shared.txt").write_text("side\n")
        Path("identical.txt").write_text("same\n")
        Path("public").mkdir()
        Path("public/media.bin").write_bytes(b"\x00\xff")
        audit.git("add", ".")
        audit.git("commit", "-m", "side")
        before = audit.output("rev-parse", "HEAD")
        report = audit.audit("main", "side")
        assert report["conflict_paths"] == ["shared.txt"], report
        assert report["identical_overlap"] == ["identical.txt"], report
        assert report["different_overlap"] == ["shared.txt"], report
        assert report["media_paths"] == ["public/media.bin"], report
        assert not report["merge_tree_clean"]
        assert not report["contract_present"]
        assert audit.audit("main", "main")["merge_tree_clean"]
        assert audit.output("rev-parse", "HEAD") == before
        assert audit.output("status", "--porcelain") == ""
        print("Cross-branch audit fixtures passed")
    finally:
        os.chdir(previous)

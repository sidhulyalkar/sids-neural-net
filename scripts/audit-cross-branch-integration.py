#!/usr/bin/env python3
"""Read-only-to-refs integration report; no checkout, merge commit or deploy."""
import argparse
import json
import subprocess
from pathlib import Path

LANES = {
    "production": "master",
    "travel": "visual-cortex/travels",
    "archive": "feat/wildlens-archive-provisional-20261203",
    "journal": "feat/wildlens-visitor-journal-20261203",
    "ski": "design/ski-cinema-20261201",
}
CONTRACT = "docs/world/wildlens/CONTRACTS.md"
SHARED = {"package.json", "package-lock.json", "app/globals.css",
          "app/sitemap.ts", "app/photography/page.tsx",
          "components/world/worldRenderer.ts", "components/world/WorldScene.tsx",
          "components/world/WorldHome.tsx", "components/world/world.module.css"}


def git(*args, allowed=(0,)):
    result = subprocess.run(["git", *args], stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, check=False)
    if result.returncode not in allowed:
        raise RuntimeError(f"git {args[0]} failed ({result.returncode}): "
                           + result.stderr.decode(errors="replace"))
    return result


def output(*args):
    return git(*args).stdout.decode().strip()


def paths(a, b):
    # Disable rename detection deliberately: report both old and new paths.
    return set(filter(None, git("diff", "--no-renames", "--name-only",
                                "-z", a, b).stdout.decode().split("\0")))


def has_file(ref, path):
    return git("cat-file", "-e", f"{ref}:{path}", allowed=(0, 1, 128)).returncode == 0


def audit(base, head):
    ancestor = output("merge-base", base, head)
    ours, theirs = paths(ancestor, base), paths(ancestor, head)
    overlap = ours & theirs
    identical = sorted(p for p in overlap
                       if git("diff", "--quiet", base, head, "--", p,
                              allowed=(0, 1)).returncode == 0)
    counts = output("rev-list", "--left-right", "--count", f"{base}...{head}").split()
    # merge-tree writes only local Git objects; never updates working tree or refs.
    preview = git("merge-tree", "--write-tree", "--name-only", "--no-messages",
                  "-z", base, head, allowed=(0, 1))
    records = preview.stdout.decode(errors="replace").split("\0")
    conflicts = sorted(set(p for p in records[1:] if p)) if preview.returncode else []
    return {"head": head, "merge_base": ancestor, "base_only_commits": int(counts[0]),
            "lane_only_commits": int(counts[1]), "lane_changed_paths": sorted(theirs),
            "overlap_paths": sorted(overlap), "identical_overlap": identical,
            "different_overlap": sorted(overlap - set(identical)),
            "shared_paths": sorted(theirs & SHARED),
            "media_paths": sorted(p for p in theirs if p.startswith("public/")),
            "merge_tree_clean": preview.returncode == 0, "conflict_paths": conflicts,
            "contract_present": has_file(head, CONTRACT)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="HEAD")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    base = output("rev-parse", "--verify", args.base + "^{commit}")
    before = output("rev-parse", "HEAD")
    status = git("status", "--porcelain", "-z").stdout
    report = {"base": base, "contract_present": has_file(base, CONTRACT), "lanes": {}}
    for name, branch in LANES.items():
        ref = f"refs/integration-audit/{name}"
        git("fetch", "--no-tags", "origin", f"+refs/heads/{branch}:{ref}")
        head = output("rev-parse", "--verify", ref + "^{commit}")
        report["lanes"][name] = {"branch": branch, **audit(base, head)}
    assert before == output("rev-parse", "HEAD")
    assert status == git("status", "--porcelain", "-z").stdout
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    for name, data in report["lanes"].items():
        print(f"{name}: {data['head']} | {len(data['lane_changed_paths'])} paths | "
              f"{len(data['different_overlap'])} different overlaps | "
              f"merge-tree clean={data['merge_tree_clean']}")
    print("Report only; a clean merge tree is not release, privacy or contract approval.")


if __name__ == "__main__":
    main()

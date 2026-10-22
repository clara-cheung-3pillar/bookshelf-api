# Evidence Manifest — Story 1.1 B1 Behaviour Tests

**Story**: 1.1 — Search bookshelf by title and author
**Tier**: B1 (this story's own .feature file)
**Generated**: 2026-10-22T05:56:08Z

## Results
- **Feature file**: spec/behavior/story-1.1.feature
- **Scenarios**: 9 (all 9 passed)
- **Steps**: 70 (all 70 passed)
- **Duration**: ~89ms

## ACs covered
- AC-1.1.1: 2 scenarios (unfiltered returns all; no filtering logic)
- AC-1.1.2: 2 scenarios (title match; no-match)
- AC-1.1.3: 2 scenarios (uppercase and mixed-case same result)
- AC-1.1.4: 2 scenarios (author match; case-insensitive)
- AC-1.1.5: 1 scenario (no-match returns 200 [])

## Toolchain
- @cucumber/cucumber 13.3.0 (native, Podman unavailable)
- HTTP calls via Node.js built-in http module to in-process Express server

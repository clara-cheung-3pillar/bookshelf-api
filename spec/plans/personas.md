# Personas — bookshelf-api

**Generated**: 2026-10-22T05:11:16Z
**AIRE Version**: 1.0

---

## Persona 1: Team Member (Reader)

**Name**: Sam
**Role**: Developer / team member borrowing from the shared bookshelf
**Goals**:
- Quickly find a specific book without scrolling through the entire list
- Check whether a particular author's books are on the shelf
- Find what was published in a given year

**Frustrations**:
- Scanning a long, unsorted list to find one title
- Not knowing whether a colleague has the book they're looking for

**Technical level**: Comfortable calling a REST API directly or through a tool
**Usage pattern**: Occasional; quick lookup before visiting the shelf
**Stories**: 1.1, 1.2

---

## Persona 2: API Consumer (Integrator)

**Name**: Alex
**Role**: Developer building a tool or UI on top of the bookshelf API
**Goals**:
- Predictable, stable API behaviour with backward-compatible changes
- A query parameter that fits naturally into existing REST patterns
- Clear documentation so they can implement the integration correctly

**Frustrations**:
- Breaking changes that require client updates
- Undocumented or inconsistently behaved endpoints

**Technical level**: High — reads and writes against the REST API programmatically
**Usage pattern**: Frequent; builds automated workflows on top of the API
**Stories**: 1.1, 1.2

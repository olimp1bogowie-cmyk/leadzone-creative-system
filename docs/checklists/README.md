# Quality checklists

Each item is marked:

- **auto**: the audit (`tools/audit.mjs`) checks it. The check name is given, so you can find it in the report.
- **manual**: a person (or a reviewer agent) has to check it. Most manual items take a minute.

| Checklist | When |
|---|---|
| [accessibility.md](accessibility.md) | During the build and before launch |
| [seo.md](seo.md) | During the build and before launch |
| [responsive.md](responsive.md) | After every layout change |
| [performance.md](performance.md) | After adding images, fonts or third-party code |
| [launch.md](launch.md) | Once, before the site goes live (includes the four above) |

The automated audit is necessary, not sufficient. Automated accessibility tools find only part of the problems that real users hit; the manual items exist for the rest.

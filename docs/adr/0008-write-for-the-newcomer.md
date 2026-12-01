# 0008: Write for the newcomer, not the practitioner

Every page is written for one reader: someone who makes websites (designer, developer, content
writer, product manager) and is new to accessibility and to WCAG. They know what a button or alt
text is. They do not know what "Level AA", "success criterion" or "conformance" means until the
page tells them. The site is an encyclopedia that teaches, so a page explains first and checks
second: what goes wrong, who it hurts, why the criterion exists, then how to test.

This replaces the reader in `docs/WRITING.md` ("one practitioner who has a page in front of them
and a criterion to meet"). The practitioner still gets everything they had (examples, labs, test
procedure, common questions), lower on the page. It reaches beyond posts to the restatement and
to every new prose field on a criterion record, and the writing test (ADR 0007) checks those too.

## Considered options

- **The complete outsider**, who does not build websites. Rejected: they cannot act on what the
  site teaches, and writing for them would push out the examples, labs and test procedures that
  make the site worth returning to.
- **Keep the practitioner.** Rejected: it assumes the vocabulary a newcomer arrives without, and
  the site lost them at the first "success criterion".
- **Layer both readers on every page** with separate beginner and expert copy. Rejected: two
  voices per page doubles the writing and the review, and the practitioner loses nothing by
  reading a plain sentence.

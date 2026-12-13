---
title: ADA website compliance for state and local government
description: What the US Justice Department’s ADA Title II rule asks of state and local government websites and apps, who it covers, and its deadlines in 2027 and 2028.
published: 2026-12-13
criteria: [1.1.1, 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8]
---

A blind resident tries to renew a parking permit on the city’s website, and the map of permit
zones is a picture with no text behind it. A man with a hand tremor tries to pay a water bill in
the county’s app, and the buttons are too small to hit. A woman with a memory impairment has to
type the letters from a distorted picture before she can apply for food assistance. Each is shut
out of a public service that everyone else uses from home.

The [ADA](/glossary/#ada), the Americans with Disabilities Act of 1990, is the US civil rights law
against discrimination on the grounds of disability. Its Title II covers state and local
government. In April 2024 the US Department of Justice, which writes the regulations for Title II,
published a rule that sets, for the first time, the technical standard a state or local
government’s websites and mobile apps must meet. That standard is [WCAG](/glossary/#wcag) 2.1 at
[Level AA](/glossary/#level). WCAG, the Web Content Accessibility Guidelines, is the W3C standard
that sets out what a web page needs so that disabled people can use it, as numbered criteria a
page passes or fails. Every criterion has a level, A, AA or AAA, and Level AA means passing every A
and AA criterion.

This is not legal advice. The rule’s text, its exceptions and how courts read them decide what
your organisation must do, and the Department has said it may propose changes to the rule before
its new dates arrive. For a decision about your own website or app, read the rule itself and ask a
lawyer who practises disability law in your state.

## Who the rule covers, and who it does not

Title II applies to what the law calls public entities. The definitions in 28 CFR 35.104, the part
of the US Code of Federal Regulations that holds the Title II rules, name three kinds: any state or
local government; any department, agency, special purpose district or other instrumentality of
one; and Amtrak and commuter rail authorities. The Department’s fact sheet on the rule gives
examples: public schools, community colleges and public universities, police departments, courts,
elections offices, public hospitals and clinics, parks and recreation programmes, public libraries
and transit agencies.

The rule reaches content a government offers “directly or through contractual, licensing, or other
arrangements”, in the words of section 35.200. A city’s parking app run by a private company is
covered, and so is a county web page that a local design firm builds and updates. Both are the
fact sheet’s own examples.

It is not a rule about private businesses. Title III of the ADA covers businesses open to the
public, such as shops, banks, hotels and restaurants, and this rule does not apply to them. The
Department’s 2026 amendment says so in a footnote: it addresses Title II only, and the Title III
regulations, in 28 CFR part 36, are not part of it. The Department’s 2022 guidance on web
[accessibility](/glossary/#accessibility), how well disabled people can use a site, says
businesses open to the public must still make what they offer online accessible, and that they
may choose how. It points to WCAG as helpful guidance and sets no technical standard for them. If
you build sites for a private company, this rule sets no deadline for you. If a council or a
school district is your client, it does.

## Which standard, and by when

Section 35.200 requires a public entity’s web content and mobile apps to meet the Level A and
Level AA [success criteria](/glossary/#success-criterion) and
[conformance](/glossary/#conformance) requirements of WCAG 2.1. A success criterion is one
testable check a page passes or fails, and WCAG 2.1 has 50 of them at Levels A and AA. Conformance
requirements are WCAG’s own terms for claiming a page meets it, such as passing every criterion
at the level across the whole page and across every page of a process like an application form.
The rule names one fixed text: the WCAG 2.1 Recommendation of 5 June 2018.

Web content, in the rule’s definitions, means what a browser presents and the code behind it:
text, images, sound, video, controls, animations, and documents in PDF, word processor,
presentation and spreadsheet formats. A mobile app is software downloaded to run on a phone or
tablet.

The date a government must comply by depends on its total population: the figure the US Census
Bureau gives for it in the most recent ten-yearly census. An independent school district uses the
Census Bureau’s Small Area Income and Poverty Estimates. A body with no figure of its own, such as
a city library, uses the figure of the government it belongs to.

The 2024 rule set the dates at 24 April 2026 and 26 April 2027. On 20 April 2026 the Department
published an interim final rule, a rule that takes effect at once and invites comments afterwards,
which moved each date back by one year. The text in force, as the eCFR shows it in December 2026:

- A public entity with a total population of **50,000 or more** must comply from **26 April 2027**.
- A public entity with a total population of **less than 50,000**, and any special district
  government, must comply from **26 April 2028**.

A special district government is a body other than a county, municipality, township or
independent school district, set up under state law to carry out one function or a limited number,
with enough administrative and financial independence to count as a separate government, and with
no population figure of its own from the Census Bureau. A school district is not one.

The interim final rule changed nothing else. The standard, the exceptions and who is covered stand
as published in 2024. Its comment period closed on 22 June 2026. The Department wrote that during
the extension it would consider proposing changes to the rule’s substance, and that if it does not,
and no new reason for delay arises, it expects to put the rule into effect at the new dates. On the
day this post was published, the Federal Register showed no later change. Check the eCFR before you
rely on either date.

The dates are when the technical standard applies, not when the duty starts. The same document
says that, whatever the dates, public entities already have a continuing duty under Title II to
make the services they offer online accessible.

## What WCAG 2.1 Level AA asks, in one example

The Department’s fact sheet explains the rule with one failure. A city posts an image that carries
information, with no text describing it. A person who is blind and uses a
[screen reader](/glossary/#screen-reader), software that reads the page aloud, has no way to know
what the image shows. That is [1.1.1 Non-text Content](/criteria/1.1.1/), Level A: an image that
carries information needs a text alternative that does the same job, usually its
[alt text](/glossary/#alt-text), the text a screen reader reads in its place. A map of permit zones
needs alt text that names the zones, or a list of streets beside it. The lab below lets you write
alt text for images that carry different jobs.

::lab{id="alt-text" num="1.1.1"}

## Exceptions, and what they do not change

Section 35.201 lists five kinds of content the standard does not apply to. Each is narrower than
its name.

- **Archived web content.** All four conditions must hold: it was made before the compliance date,
  or reproduces paper or other physical media from before it; it is kept only for reference,
  research or recordkeeping; it is not altered or updated after it is archived; and it sits in an
  area clearly marked as an archive.
- **Older documents.** PDF, word processor, presentation and spreadsheet files already on the site
  or app before the compliance date are left out, unless people use them now to apply for, gain
  access to or take part in a service.
- **Content posted by a third party**, such as a resident’s comment, unless the third party posts
  it under a contract, licence or other arrangement with the government.
- **Individual, secured documents.** Documents in those formats about one person, their property
  or their account, behind a password or otherwise secured, such as a tax bill. The Department’s
  guide for small governments notes that the same bill shown as an ordinary web page is not left
  out.
- **Older social media posts**: a government’s own posts from before the compliance date.

Three other sections set limits. Under section 35.204, a government that can show that meeting the
standard would fundamentally alter a service, or impose undue financial and administrative
burdens, need do only as much as avoids that result. The decision must come from the head of the
body or someone they name, after considering all the resources available, with a written statement
of the reasons, and the body must still do what it can so that disabled people get the service.
Under section 35.205, a failure counts as compliance only where the government can show its impact
is so small that disabled people can still get the same information, interactions, transactions
and services, as quickly, privately, independently and easily as anyone else. Under section
35.202, a separate accessible version of a page is allowed only where technical or legal limits
make the page itself impossible to fix.

None of this removes the ADA’s older duty to communicate effectively. A disabled person who asks
for excepted content, such as an archived video, still needs it in a form they can use: the fact
sheet’s example is the city adding captions to the video and sending the person a copy.

### A town of 30,000

Take a town of 30,000 people. Its date is 26 April 2028. A parade flyer posted as a PDF in 2019 is
an older document, left out. A permit application posted as a PDF in 2019 is not, because
residents use it to apply for a permit now. Council minutes written in May 2028 must meet the
standard even if they are filed under “Archive”, because they were made after the date. A
resident’s reply under the town’s post on social media is third-party content, but the town’s own
posts from that day on are not. Its payments app, run by a contractor, must meet the standard.

## What WCAG 2.2 Level AA adds

WCAG 2.2 became a W3C Recommendation on 5 October 2023, after the rule’s proposal and its comment
period. In the rule’s explanation, the Department says it weighed adopting 2.2 and chose 2.1,
because web professionals had had less time to learn the new criteria, less guidance existed for
them, and the public had not been able to comment on the final text.

The same explanation says a government may meet the rule by conforming to WCAG 2.2 Level AA. That
rests on section 35.203, equivalent facilitation, which allows any other design or method that
gives substantially equivalent or greater accessibility and usability. WCAG 2.2 Level AA holds
every WCAG 2.1 Level A and AA criterion except one, 4.1.1 Parsing, which W3C judged obsolete and
removed: browsers and [assistive technologies](/glossary/#assistive-technology), the software and
devices disabled people use to reach a page, no longer trip on the markup errors it caught. It adds
six criteria at Levels A and AA:

- [2.4.11 Focus Not Obscured (Minimum)](/criteria/2.4.11/), Level AA: a control that has
  [keyboard focus](/glossary/#keyboard-focus), the marker showing which control will respond to the
  keyboard, is never hidden entirely behind other content, such as a sticky header or a cookie
  banner.
- [2.5.7 Dragging Movements](/criteria/2.5.7/), Level AA: for people who cannot drag, anything done
  by dragging, such as moving a pin on a map, can also be done with single taps or clicks.
- [2.5.8 Target Size (Minimum)](/criteria/2.5.8/), Level AA: for people with a tremor or anyone
  tapping on a phone, a target is at least 24 by 24 CSS pixels, or has enough space around it.
- [3.2.6 Consistent Help](/criteria/3.2.6/), Level A: for people who struggle to find help, a phone
  number, contact form or chat that repeats across pages comes in the same order on each.
- [3.3.7 Redundant Entry](/criteria/3.3.7/), Level A: for people with memory difficulties, a
  process fills in or offers what they already entered, in place of asking for it twice.
- [3.3.8 Accessible Authentication (Minimum)](/criteria/3.3.8/), Level AA: signing in does not
  depend on remembering, transcribing or solving something without another way through.

A government that meets WCAG 2.2 Level AA has done those six on top of the rule’s standard.

### Signing in to a resident portal

A resident portal for tax bills or benefits starts with a sign-in. A picture puzzle shuts out
people who cannot solve it, and a password field that blocks pasting shuts out anyone relying on a
password manager to remember for them. People with memory, reading or number difficulties are the
ones stopped. 3.3.8 passes when pasting works, a password manager can fill the form, or there is
another way in, such as a passkey or an emailed link. Try each in the lab below.

::lab{id="accessible-auth" num="3.3.8"}

## What to do next

1. Find your total population and your date: 26 April 2027 for 50,000 or more, 26 April 2028 for
   less, or for a special district government.
2. List every website, app and online document you offer, including those that contractors and
   vendors run for you.
3. Test them against WCAG 2.1 Level AA. Testing against WCAG 2.2 Level AA covers 2.1 as well, apart
   from 4.1.1, and adds the six criteria above.
4. Write the standard into new contracts, so a vendor’s app or form meets it on delivery.
5. Sort old content honestly against the five exceptions, and fix anything people use today first.
6. Watch the Federal Register for a proposal to change the rule before your date.

## Sources

- [Nondiscrimination on the Basis of Disability; Accessibility of Web Information and Services of State and Local Government Entities (final rule, 24 April 2024)](https://www.federalregister.gov/documents/2024/04/24/2024-07758/nondiscrimination-on-the-basis-of-disability-accessibility-of-web-information-and-services-of-state), Federal Register, US Department of Justice
- [Extension of Compliance Dates for Nondiscrimination on the Basis of Disability (interim final rule, 20 April 2026)](https://www.federalregister.gov/documents/2026/04/20/2026-07663/extension-of-compliance-dates-for-nondiscrimination-on-the-basis-of-disability-accessibility-of-web), Federal Register, US Department of Justice
- [28 CFR part 35, subpart H, Web and Mobile Accessibility](https://www.ecfr.gov/current/title-28/chapter-I/part-35/subpart-H), eCFR
- [28 CFR 35.104, Definitions](https://www.ecfr.gov/current/title-28/chapter-I/part-35/subpart-A/section-35.104), eCFR
- [Fact Sheet: New Rule on the Accessibility of Web Content and Mobile Apps Provided by State and Local Governments](https://www.ada.gov/resources/2024-03-08-web-rule/), ADA.gov, US Department of Justice
- [Accessibility of Web Content and Mobile Apps Provided by State and Local Government Entities: A Small Entity Compliance Guide](https://www.ada.gov/resources/small-entity-compliance-guide/), ADA.gov, US Department of Justice
- [Guidance on Web Accessibility and the ADA](https://www.ada.gov/resources/web-guidance/), ADA.gov, US Department of Justice
- [Web Content Accessibility Guidelines (WCAG) 2.1, W3C Recommendation 5 June 2018](https://www.w3.org/TR/2018/REC-WCAG21-20180605/), W3C
- [What’s New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), W3C
- [Understanding Accessible Authentication (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html), W3C

---
title: How to test with a screen reader, for your first time
description: A first screen reader test with NVDA or VoiceOver, from turning it on and off to the keys that move around a page and what to listen for.
published: 2026-12-13
criteria: [1.1.1, 1.3.1, 2.4.2, 2.4.6, 3.1.1, 4.1.2, 4.1.3]
---

A blind person visiting your page hears it, one piece at a time, through a [screen
reader](/glossary/#screen-reader): software that reads the page aloud and lets them move around it
from the keyboard. If a photo has no description, they hear a file name. If a heading is only bold
text, they cannot jump to it. If a “Saved” message appears in the corner, they never learn it
appeared. None of this shows on screen, so the only way to catch it is to listen.

This post walks you through a first test with a screen reader you already have or can get free:
NVDA on Windows or VoiceOver on a Mac. It starts with how to turn the speech on and, more
important for a first try, off. Then it gives an order of checks, each one saying what to press,
what to listen for and which part of [WCAG](/glossary/#wcag) it covers. WCAG, the Web Content
Accessibility Guidelines, is the W3C standard that sets out what a page needs so that disabled
people can use it, as numbered criteria a page passes or fails. Every key below comes from the
vendor’s own guide: the NVDA 2026.3.2 User Guide from NV Access, and Apple’s VoiceOver User Guide
for Mac.

## Pick one screen reader

Use the one that runs on the computer in front of you.

- **NVDA** (NonVisual Desktop Access) is a free, open source screen reader for Windows from NV
  Access. Download it from NV Access and install it. Use it with Firefox, Chrome or Edge: NVDA
  reads web pages in those browsers in what it calls browse mode, described below.
- **VoiceOver** comes with every Mac. There is nothing to install. Open the page you are testing
  in Safari.

Headphones help if you share a room. Plan for 20 minutes the first time, most of it spent getting
used to the keys.

## Turn it on, and know how to turn it off

The first fear is speech you cannot stop. Learn the off switch before anything else, and try it
once before you open your page.

**NVDA.** If you let the installer create a desktop shortcut, Control+Alt+N starts NVDA. Most NVDA
commands use a key the guide calls the NVDA key: by default, Insert, or 0 on the number pad with
Num Lock off. Laptop users can set Caps Lock as the NVDA key in the first dialog NVDA shows.

- Control stops the speech at once.
- Shift pauses it; press Shift again and it carries on where it stopped.
- NVDA+Q, then Enter, quits NVDA.

**VoiceOver.** Command-F5 turns VoiceOver on and, pressed again, off. On a Mac or keyboard with
Touch ID, you can instead hold Command and press Touch ID three times. The first time, a welcome
dialog appears: Return keeps VoiceOver on, and Escape turns it off again. VoiceOver commands use a
key Apple calls the VO key, written VO: Control and Option held together, or Caps Lock on its own.

- Command-F5 is the off switch. Remember it above every other key.
- Escape closes a VoiceOver menu or the rotor, or stops an action.
- VO-Fn-Command-F8 opens Apple’s VoiceOver Tutorial, which is worth ten minutes before your first
  test.

It also helps to see what is being said. NVDA’s Speech Viewer, under Tools in the NVDA menu (open
it with NVDA+N), shows each phrase as text in a window. VoiceOver’s caption panel does the same:
VO-Fn-Command-F10 shows or hides it.

## Two ways to move around a page

A screen reader gives you two ways to move, and the test uses both.

The first is reading. NVDA turns a web page into something like a long text document, which it
calls browse mode. The down arrow reads the next line, the up arrow the line before, and Say all
reads from where you are to the end: NVDA+Down Arrow on a desktop keyboard, NVDA+A on a laptop.
VoiceOver moves its own cursor item by item with VO-Right Arrow and VO-Left Arrow, and VO-A reads
on from the VoiceOver cursor. In NVDA, Control stops a reading you do not want; in VoiceOver,
Command-F5 always silences it, by turning VoiceOver off.

The second is Tab, which moves [keyboard focus](/glossary/#keyboard-focus), the marker for the item
that will respond to your next key press, from one link, button or field to the next. When Tab
lands on a field, NVDA switches itself to focus mode so your typing goes into the field, and
Escape takes you back to browse mode. NVDA+Space switches between the two by hand. Apple notes
that on a Mac, Tab is mainly a way through forms; VoiceOver turns on keyboard navigation by Tab
while it runs.

Screen reader users also jump. NVDA has one-letter keys in browse mode: H moves to the next
heading, 1 to 6 to the next heading of that level, D to the next landmark (a region of the page,
such as the navigation or the main content), F to the next form field, K to the next link, and
Shift with any of them goes back. NVDA+F7 opens the Elements List, a list of the page’s links,
headings and more. VoiceOver’s rotor does the same job: VO-U opens it, Left Arrow and Right Arrow
move between lists such as Headings and Links, Up Arrow and Down Arrow move through a list, and
Return jumps to the item.

## The checks, in order

Run them in this order. The early ones take a minute each and tell you whether the page is worth
the longer checks yet.

### 1. The title

Load the page and listen. A screen reader user who has several tabs open, or who has just followed
a link, relies on the title to know where they are. In NVDA, press NVDA+T to hear the title of the
window, which in a browser includes the page title. In VoiceOver, VO-Fn-F2 gives a summary of the
current window; listen for the page title in it.

[2.4.2 Page Titled](/criteria/2.4.2/) asks for a title that says what the page is about. “Book an
appointment – Riverside Dental” passes. “Home” on every page, or the site name alone, does not. It
is [Level A](/glossary/#level), the minimum. Every criterion has a level, from A to AAA, and laws
and policies usually ask for Level AA: every A and AA criterion.

### 2. The language

Start Say all at the top of the page and listen to the first paragraph. A screen reader picks its
pronunciation rules from the language the page declares in its code. If the page declares none, or
the wrong one, the voice can read English words with another language’s rules, and the result is
hard to follow for anyone who relies on speech.

[3.1.1 Language of Page](/criteria/3.1.1/), Level A, asks that the page’s main language is set in
the code, so software can find it. If the speech sounds wrong, check the opening `html` tag for a
`lang` attribute that matches the page, such as `lang="en-GB"`.

### 3. Headings

Many screen reader users skim a page by its headings, the way a sighted reader scans the bold
lines. Press H in NVDA again and again, or open the VoiceOver rotor and move to the Headings list.
Each heading should be announced with the word “heading” and its level, in an order that matches
the page’s outline.

Two criteria meet here, and a heading can pass one and fail the other.

[1.3.1 Info and Relationships](/criteria/1.3.1/), Level A, asks that structure you can see is also
in the code: headings marked up as headings, lists as lists, tables with their header cells, and
each field tied to its [label](/glossary/#label), the visible text that says what to type. Text
that looks like a heading on screen but is never announced as one fails 1.3.1. So does a list of
links read out as loose lines of text, when NVDA’s L key should find it as a list.

[2.4.6 Headings and Labels](/criteria/2.4.6/), Level AA, asks that the headings and labels a page
has say what their section or field is for. It does not ask for headings to exist. In the lab
below, pick the vague headings and then the descriptive ones, and listen to the list each time:
“More”, “Information”, “Details” tells you nothing, where “Returns and refunds”, “How long you
have” and “What it costs” tells you where to go.

::lab{id="headings-labels" num="2.4.6"}

### 4. Images

A picture that carries meaning reaches a blind visitor only as its text alternative. Read through
the page with the arrow keys in NVDA, or VO-Right Arrow in VoiceOver, and stop at each image. A
screen reader says that it is an image, then reads its [alt text](/glossary/#alt-text), the
text alternative written in the `alt` attribute. VoiceOver’s Item Chooser, opened with VO-I, lists
the text, controls, links and graphics on the screen, which helps you find them all.

[1.1.1 Non-text Content](/criteria/1.1.1/), Level A, asks that every image that carries meaning has
a text alternative that gives the same meaning, and that a decorative image is marked so that
screen readers skip it, with an empty `alt=""`. Listen for three failures: a file name such as
“IMG_2041.jpg”, a word that says nothing such as “image” or “photo”, and a meaningful image you
never hear at all. A decorative flourish you never hear is a pass. A chart’s alternative should
give what the chart shows (“Bookings fell by a third in March”), not only its title.

### 5. Links, buttons and fields

Now press Tab through every link, button and field, and listen to what each one says as it takes
focus. A sighted user reads a control’s purpose from how it looks. A screen reader user has only
what the code tells the screen reader: the control’s [accessible name](/glossary/#accessible-name),
the name software reads out for it, then what kind of control it is, then its state.

[4.1.2 Name, Role, Value](/criteria/4.1.2/), Level A, asks that every control exposes its name and
role to software, along with any state or value the user can change, and that a change to them is
reported. A dark-mode switch that passes says its name, its role and its state, such as “Dark
mode, switch, on”; the exact words differ between screen readers. Listen for:

- a button that says only “button”, with no name, which is usual for an icon button with no text;
- a control built from a `div` that is announced as plain text, or not reached by Tab at all;
- a menu or accordion button that never says whether it is expanded or collapsed;
- a field announced with no label, or with a label that does not match the text beside it.

Standard HTML buttons, links and form fields expose all of this by themselves, so the failures
almost always come from custom controls. In NVDA, NVDA+Tab repeats what the focused item is if you
missed it.

### 6. Messages that appear

Last, do something on the page that makes a message appear without moving you anywhere: add an
item to a basket, run a search, save a form, or submit one with a required field left empty. A
sighted user sees “3 results” or “Item added” appear. A screen reader user hears it only if the
code marks it as a status message.

[4.1.3 Status Messages](/criteria/4.1.3/), Level AA, asks that a message reporting success, a
result, progress or an error is marked in the code, so a screen reader can say it while focus stays
where it is. Listen, without pressing anything, after each action. Silence fails. A message in a
dialog that takes focus is not a status message: the move of focus is already announced, so 4.1.3
does not apply to it. In the lab, press Add to basket with the message as plain text, then put it
in a status region and press it again.

::lab{id="status-message" num="4.1.3"}

## Write down what you heard

A finding from a screen reader test is three facts: what you did, what you heard, and what you
expected to hear. “Tabbed to the search icon; NVDA said ‘button’; expected ‘Search, button’ (4.1.2)”
is a finding a developer can fix without repeating your test. Note the screen reader, its version
and the browser too, since two screen readers can announce the same code differently.

## What this test does not show

A first test with one screen reader and one browser finds the failures that stop people outright.
It does not show the following.

- **How practised users hear the page.** People who use a screen reader every day work faster,
  often set speech much quicker than yours and use commands this post leaves out. What feels slow
  to you may be fine for them, and a layout that only confuses you may stop them too.
- **Other screen readers and phones.** NVDA with Firefox and VoiceOver with Safari can announce the
  same code differently, and screen readers on phones are driven by touch gestures, not keys.
- **What a sighted user meets.** A screen reader says nothing about contrast, zoom or whether focus
  is visible. This blog’s post “How to test a page in 15 minutes” covers those.
- **The whole of WCAG.** This test touches seven criteria, and some only in part. Passing them is
  not [conformance](/glossary/#conformance), which means passing every criterion at the chosen
  level across the whole page and every page of a process such as a checkout.

Each criterion page linked above has a “How to test” section that goes further than these checks,
and the [list of all criteria](/criteria/) holds the rest.

## Sources

- [NVDA 2026.3.2 User Guide](https://download.nvaccess.org/documentation/userGuide.html), NV Access
- [Turn VoiceOver on or off on Mac](https://support.apple.com/guide/voiceover/turn-voiceover-on-or-off-vo2682/mac), Apple
- [VoiceOver general commands on Mac](https://support.apple.com/guide/voiceover/general-commands-cpvokys01/mac), Apple
- [Get started with VoiceOver on Mac](https://support.apple.com/guide/voiceover/get-started-with-voiceover-vo4be8816d70/mac), Apple
- [Read text with VoiceOver on Mac](https://support.apple.com/guide/voiceover/read-text-vo2706/mac), Apple
- [VoiceOver web commands on Mac](https://support.apple.com/guide/voiceover/web-commands-vo27972/mac), Apple
- [Use the VoiceOver rotor on Mac](https://support.apple.com/guide/voiceover/voiceover-rotor-mchlp2719/mac), Apple
- [Use the VoiceOver Item Chooser on Mac](https://support.apple.com/guide/voiceover/item-chooser-vo2724/mac), Apple
- [Use VoiceOver and the Tab key on Mac](https://support.apple.com/guide/voiceover/tab-key-vo2753/mac), Apple
- [Use the VoiceOver braille and caption panel on Mac](https://support.apple.com/guide/voiceover/use-the-braille-and-caption-panel-unac078/mac), Apple
- [Understanding Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), W3C
- [Understanding Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), W3C
- [Understanding Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html), W3C
- [Understanding Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), W3C
- [Understanding Language of Page](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html), W3C
- [Understanding Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), W3C
- [Understanding Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), W3C

---
title: "Mobile accessibility in WCAG: zoom, reflow and small screens"
description: WCAG has no separate mobile standard. Six criteria cover small and zoomed screens, from text size and reflow at 320px to orientation, dragging and target size.
published: 2026-12-13
updated: 2026-12-13
criteria: [1.4.4, 1.4.10, 1.4.12, 1.3.4, 2.5.8, 2.5.7]
---

Someone with low vision zooms the page to read it, and every line runs off the right edge of the
window, so they scroll sideways and back for each line. Someone whose phone is fixed to the arm of
a wheelchair opens a page that works only the other way up. Someone with a tremor reaches for a
close icon the size of a fingernail and taps the share icon beside it. All three are using a small
screen, or a screen made small by zooming in.

[WCAG](/glossary/#wcag), the Web Content Accessibility Guidelines, is the W3C standard that sets
out what a page needs so that disabled people can use it, as numbered criteria a page passes or
fails. W3C has no separate standard for phones: it says mobile
[accessibility](/glossary/#accessibility), how well disabled people can use a site on a phone or
tablet, is covered by WCAG itself. A handful of its criteria do most of the work, and they apply
to a desktop browser zoomed in just as much as to a phone.

This post takes six of them in the order you can test them in one sitting: text made larger, the
page narrowed to a phone’s width, text spaced out, the device turned, and what a finger has to hit
or drag. All six are [Level AA](/glossary/#level). Every criterion has a level, A, AA or AAA, and
laws and policies usually ask for every A and AA criterion.

## Before you start: CSS pixels and a narrow window

Every value below is in CSS pixels, the unit a page is laid out in. A CSS pixel is not a dot on
the screen. When you zoom a browser to 200%, each CSS pixel is drawn twice as wide, so half as
many fit across the window. A window 1280 CSS pixels wide at 100% is 640 wide at 200% and 320
wide at 400%.

You need a desktop browser, Chrome or Firefox, and its developer tools, called DevTools. In
Chrome, open DevTools and click “Toggle device toolbar”: the page is drawn in a frame whose width
and height you can type in, with a button to rotate it. Chrome’s own documentation calls this a
first approximation of a phone. It is close enough for every check here, and a real phone is
worth a final look.

## Text twice as large

People with low vision often read only when text is bigger. Many do it with the browser’s zoom
and no other software. [1.4.4 Resize Text](/criteria/1.4.4/) asks that text can be made 200% of
its size without losing any content or function, and without a
[screen magnifier](/glossary/#screen-magnifier), software that enlarges part of the screen.
Captions and images of text are left out.

The browser does the enlarging. Your page fails when it gets in the way. W3C lists three common
failures: text cut off or hidden by a box with a fixed height, form fields whose text does not
grow with the rest, and text sized only in viewport units such as `vw`, which zoom does not
change. A body size of 16 pixels should look like 32 at 200%.

To check, set the window about 1280 pixels wide and press Ctrl and + (Cmd and + on a Mac) until
the zoom reads 200%. Read every heading, button and field. Look for words clipped at the edge of
a box, lines on top of each other, and controls pushed off the screen.

In the lab, take the notice card to 200% with its boxes locked in pixels and watch the text get
cut off. Then let the boxes grow with the text.

::lab{id="resize-text" num="1.4.4"}

## One column at 320 CSS pixels

Long lines are the next problem. When a zoomed line runs past the edge of the window, the reader
scrolls right to finish it and left to start the next, loses their place, and tires.
[1.4.10 Reflow](/criteria/1.4.10/) asks that a page can be read at a width of 320 CSS pixels without
scrolling in two directions, and without losing information or function. That width is a
1280-pixel window at 400%, and about the width of a small phone. To
[reflow](/glossary/#reflow) is to rearrange the content to fit the narrower window, usually into
one column.

A page laid out at a fixed 960 CSS pixels is three times wider than that window, so every line
needs sideways scrolling, and it fails. A responsive layout that drops to one column passes.
Moving the main menu behind a menu button passes too, because nothing is lost. Hiding the menu
with no button to reach it fails.

Some content needs two directions to make sense, and is exempt: data tables, maps, diagrams,
video, games, slides, and toolbars that must stay in view while you edit. The exemption covers
that part only. Put a wide table in its own scrolling box, and the heading, search field and
paragraphs around it still have to reflow. Pages written in vertical lines, as some Japanese text
is, are tested at a height of 256 CSS pixels.

To check, zoom a 1280-pixel window to 400%, or type 320 into the width box of Chrome’s device
toolbar. Scroll down the whole page. If you ever scroll sideways to read a line of text, note
where. Check every link and control is still there, in the page or behind a button.

In the lab, take the catalogue page to 400% at a fixed width, then let it reflow.

::lab{id="reflow" num="1.4.10"}

## Text spaced out

Some readers change the spacing of text to read it at all. People with dyslexia often add space
between lines, words and letters to read faster, and people with low vision may need more room
around each letter. [1.4.12 Text Spacing](/criteria/1.4.12/) asks that nothing is lost when a
reader sets all four of these at once, each a multiple of the font size:

- line height at least 1.5
- space after each paragraph at least 2
- letter spacing at least 0.12
- word spacing at least 0.16

The page does not have to use these values. It has to survive them. For body text set at 16
pixels, that is lines 24 pixels apart, 32 pixels after each paragraph, 1.92 pixels between
letters and 2.56 between words. Text that grows past a box with a fixed height and is cut off
fails. So does a heading that spills over the paragraph below it. Text shortened with an ellipsis
passes only if the full text can still be reached, on focus or on the page a link leads to.

To check, W3C suggests a bookmarklet or a browser extension that applies the four values. You can
do the same in Chrome DevTools: select any element, click “New Style Rule” in the Styles tab, and
replace the rule with this one.

```css
* {
  line-height: 1.5 !important;
  letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important;
}
p {
  margin-bottom: 2em !important;
}
```

Then read the page for cut-off words, overlapping text and buttons whose text no longer fits.
Test each layout a responsive page has, at full width and narrow.

In the lab, turn on all four overrides with fixed-height boxes, then make the boxes flexible.

::lab{id="text-spacing" num="1.4.12"}

## The device turned

Some people cannot turn their device. A phone or tablet mounted on a wheelchair stays the way it
was fixed. Others with low vision hold the phone sideways because text can be larger in
landscape. [1.3.4 Orientation](/criteria/1.3.4/) asks that a page works in both portrait and
landscape, unless one of them is essential.

Two failures are common. A page locks itself to one orientation, so it shows sideways when the
phone is turned. Or it hides its content behind a message asking you to rotate the device. W3C’s
examples of an essential orientation are narrow: a banking app that photographs a cheque, a piano
whose keys need the width, slides for a projector or a television, and virtual reality. A layout
that looks better one way is not essential.

To check, open Chrome’s device toolbar and type a phone size, such as 375 by 667. Use the page,
then press the rotate button and use it again. On a real phone, turn the rotation lock off and
turn the phone. Everything should be there both ways, even if the layout changes.

In the lab, lock the order-tracking page to portrait and turn the phone, then let it adapt.

::lab{id="orientation" num="1.3.4"}

## Targets big enough to hit

A target is anything you press with a pointer: a link, a button, an icon, a tab. Small targets
close together are hard to hit for people with a hand tremor, people who use a phone with one hand
or a knuckle, and anyone on a moving bus. [2.5.8 Target Size (Minimum)](/criteria/2.5.8/), new in
WCAG 2.2, asks that each target is at least 24 by 24 CSS pixels.

A smaller target can still pass on spacing. Draw a circle 24 pixels across over the middle of each
small target. If no circle overlaps another target or another circle, the targets pass. Three icons
16 by 16 pixels, set 8 pixels apart, have their centres 24 pixels apart, so the circles just meet
and they pass. Move them to 7 pixels apart and the circles overlap, and they fail. Links inside a
sentence are exempt, as are a browser’s own controls that you have not restyled. So is a target
whose position carries the meaning, such as pins on a map. A small target also passes if another
control on the page does the same job at full size.

Zooming in does not help. A target keeps its size in CSS pixels at any zoom, so it must pass at
100%. To check, open DevTools, select a small control in the Elements panel, and click the Show
sidebar button in the Styles tab’s action bar to see its box model. The size in the middle is
the content box only: add the padding and border on each side to get the target. Or click
“Select an element”, hover the control on the page, and read its size from the Inspect mode
tooltip, which includes padding and border. Look hardest at close buttons, icon rows,
pagination and the links in a footer.

In the lab, shrink the space between the targets until their circles overlap, then make the
targets 24 by 24.

::lab{id="target-size" num="2.5.8"}

## Dragging, and a way to do it without

Dragging takes four actions at once: press, hold, move, release. People who cannot hold a press
while they move cannot drag, and for many who use a trackball, a head pointer or eye-gaze
software it is slow and error-prone. [2.5.7 Dragging Movements](/criteria/2.5.7/), new in
WCAG 2.2, asks that anything done by dragging can also be done with single taps or clicks,
unless dragging is essential.

W3C’s examples show what the alternative looks like. A list you can drag to reorder also has move
up and move down buttons. A task board that moves cards between columns by dragging also has a
menu on each card that names the columns. A slider moves its handle to wherever you tap on the
track. A map that you drag around has arrow buttons too. A text field beside a slider counts as
well, since anyone can type a value.

Keyboard support alone does not pass. Someone on a touch screen may have no keyboard, so the
alternative has to work with a pointer. Scrolling the page, and other dragging the browser does
itself, is not covered.

To check, list every part of the page you can drag: a slider, a sortable list, a carousel, a
map. For each, find a way to do the same with single taps or clicks only, and do it.

In the lab, reorder the delivery options with dragging only, then add move up and move down
buttons.

::lab{id="dragging-movements" num="2.5.7"}

## What one pass covers

These six checks need one page, a desktop browser and its DevTools. They catch the
failures that make a site unusable to someone zoomed in or holding a phone, and they share a
setup: a narrow window, measured in CSS pixels. Run them on each template, at full width and at
320.

They do not cover everything a phone user meets. Swipes and pinches a page handles itself, and
how a [screen reader](/glossary/#screen-reader) on a phone reads the page aloud, each need their
own test. The [list of all criteria](/criteria/) has the rest, and each criterion page above has
its own test steps and examples.

## Sources

- [Mobile Accessibility at W3C](https://www.w3.org/WAI/standards-guidelines/mobile/), W3C
- [What’s New in WCAG 2.1](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-21/), W3C
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), W3C
- [Understanding Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), W3C
- [Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), W3C
- [Understanding Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), W3C
- [Technique C36: Allowing for text spacing override](https://www.w3.org/WAI/WCAG22/Techniques/css/C36), W3C
- [Understanding Orientation](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html), W3C
- [Failure F97: locking the orientation to landscape or portrait view](https://www.w3.org/WAI/WCAG22/Techniques/failures/F97), W3C
- [Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), W3C
- [Understanding Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), W3C
- [Simulate mobile devices with device mode](https://developer.chrome.com/docs/devtools/device-mode), Chrome for Developers, Google
- [CSS features reference](https://developer.chrome.com/docs/devtools/css/reference), Chrome for Developers, Google
- [Inspect mode](https://developer.chrome.com/docs/devtools/inspect-mode), Chrome for Developers, Google

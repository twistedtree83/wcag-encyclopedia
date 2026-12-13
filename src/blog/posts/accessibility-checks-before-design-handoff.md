---
title: Accessibility for designers, before you hand over a mockup
description: The checks a designer makes on one mockup before handover, in the order the decisions come up, from colour and focus to target size and layout.
published: 2026-12-13
criteria: [1.4.3, 1.4.11, 1.4.1, 2.4.7, 2.5.8, 1.4.10, 1.3.4]
---

A developer can fix a missing [label](/glossary/#label), the text that says what a field is for,
in an afternoon. A brand colour that fails a contrast check is
harder: by the time anyone measures it, it is on every button, in the style guide and on the
marketing site. The same goes for an icon button drawn at 16 pixels, a focus state nobody drew, and
a layout that only works at desktop width. Each of those is decided in the design file, and each one
stops someone. A person with low vision cannot read the button. A person with a tremor taps the
wrong icon. A person using only the keyboard cannot see where they are.

This post follows one mockup up to the moment you hand it over, and makes each check at the point
the decision comes up. The checks come from [WCAG](/glossary/#wcag), the Web Content
Accessibility Guidelines: the W3C standard that sets out what a page needs so that disabled people
can use it, as numbered criteria a page passes or fails. Every criterion has a
[level](/glossary/#level), from A, the minimum, to AAA. Laws and policies usually ask for Level AA,
which means every A and AA criterion, and all seven criteria here are at A or AA. Together they
cover most of what a mockup decides about [accessibility](/glossary/#accessibility), how well
disabled people can use the finished page.

The mockup is a class booking screen for a gym. It has a search field, a row of filter chips (Yoga,
Spin, Swim), and a list of classes. Each class shows its name, its time and instructor, a status
(spaces left or full), a heart icon to save it, and a Book button. The page background is white and
each class sits on a light grey card.

## Step 1: pick the text colours

People with low vision, and many older people whose eyes have lost contrast sensitivity, cannot
read text that is too close to its background in lightness. The measure is the [contrast
ratio](/glossary/#contrast-ratio): how far apart two colours are in lightness, from 1 : 1 for the
same colour twice to 21 : 1 for black on white. [1.4.3 Contrast (Minimum)](/criteria/1.4.3/),
Level AA, asks for 4.5 : 1 between text and its background, or 3 : 1 for large text. Large means at
least 24 CSS pixels, or about 18.66 pixels in bold. The ratio is never rounded up: 4.49 : 1 fails.

Measure every text style in the mockup against the colour it actually sits on:

- The class name, `#1f2933` on white, measures 14.75 : 1. It passes with room to spare.
- The time and instructor line was drawn in a light grey, `#9ca3af`, which measures 2.54 : 1 on
  white. It fails. A darker grey, `#6b7280`, measures 4.83 : 1 on white, so the fix looks done.
  But the line sits on the grey card, `#f3f4f6`, and there the same grey measures 4.39 : 1. It
  still fails. Measure against the card, not the page, and darken the text or lighten the card.
- The Book button has a 16-pixel bold label, the text on it that says what it
  does, in white on the brand teal `#14b8a6`. That measures 2.49 : 1, which fails even as large
  text. A darker teal, `#0d9488`, measures 3.74 : 1: enough for a 24-pixel heading, not for a
  16-pixel label. `#0f766e` measures 5.47 : 1 and passes at any size.

The brand teal is the case to settle first, because it spreads. If the brand colour cannot carry
white text, agree a darker shade for text and buttons now, and keep the bright one for areas with
no text on them.

Type your own pairs into the lab below, or move the lightness until the verdict changes, and note
where it crosses 4.5 : 1 and 3 : 1.

::lab{id="colour-check" num="1.4.3"}

## Step 2: check everything that is not text

A field border or an icon too faint to see leaves a person with low vision unable to find the
control at all. [1.4.11 Non-text Contrast](/criteria/1.4.11/), Level AA, asks for 3 : 1 between
the parts of a control or graphic a person needs to see and the colours next to them. That takes in
the edge of a field that has no other outline, the box of a checkbox, a chart line, and an icon that
has no text beside it.

In the booking screen:

- The search field’s border, `#d1d5db` on white, measures 1.47 : 1. If the border is the only thing
  that shows where the field is, it fails. `#868e96` measures 3.32 : 1 and passes.
- The heart icon, drawn in `#9ca3af`, measures 2.54 : 1 on white and fails, because it has no text
  beside it and is the only way to save a class. In `#6b7280` it measures 4.83 : 1.
- An unselected chip with a text label of its own needs no visible edge: W3C’s guidance says a
  control identified by its text does not need a boundary. The label is still text, so it falls
  under 1.4.3.

Exceptions exist for disabled controls, logos and graphics whose look is essential, such as a
photograph. A low contrast that is only a styling choice is not essential.

## Step 3: find every place colour carries the meaning

Someone who cannot tell red from green, or who reads on a monochrome screen, misses anything
colour alone says. [1.4.1 Use of Color](/criteria/1.4.1/), Level A, asks that colour is never the
only way a piece of information reaches the reader.

The mockup shows a class’s status with a coloured pill: green `#16a34a` for spaces left, red
`#dc2626` for full. Measured against each other, the two colours are 1.47 : 1, so to many people
they look the same. The fix is a second cue that is not colour: the words “3 spaces” and “Full” in
the pill, or a different icon for each. With words in the pill, the colours are now text colours and
must pass 1.4.3 too. The red passes at 4.83 : 1, but the green is 3.30 : 1 and fails as small text.
`#15803d` measures 5.02 : 1 and passes.

Run the same search across the whole file. A selected chip shown only by a change of fill colour
needs a tick or a bolder outline as well. A required field marked only by a red label needs the word
“required” or an asterisk explained above the form. A link inside a paragraph needs an underline, or
a colour at least 3 : 1 lighter or darker than the text around it.

## Step 4: draw the focus state

People who use a keyboard instead of a mouse, because they are blind or have limited use of their
hands, move from control to control with the Tab key. The control that will act on their next key
press has [keyboard focus](/glossary/#keyboard-focus), and if they cannot see which control that
is, they have to guess what Enter will do. [2.4.7 Focus Visible](/criteria/2.4.7/), Level AA, asks
that the control with focus always shows it.

The browser draws a focus ring by default, and W3C’s guidance treats that default as acceptable
while it is left alone. The trouble starts when a style sheet removes it to match a clean mockup and
nothing replaces it. So draw the focus state yourself, for every kind of control in the file: the
search field, a chip, the heart icon, the Book button. Put it in the component next to hover and
pressed, so the developer builds it with the rest.

A focus ring you design is a non-text part of the control, so 1.4.11 applies to it too: 3 : 1
against the colours next to it. A pale teal ring, `#5eead4`, measures 1.48 : 1 on white and fails.
A ring in the darker teal, `#0f766e`, measures 5.47 : 1. Around the Book button, which is filled
with that same teal, a ring drawn tight against the button would vanish into it. A 2-pixel white
gap between button and ring keeps the ring against white, where it passes.

Style a ring of your own in the lab below and see which designs stay visible.

::lab{id="focus-ring" num="2.4.7"}

## Step 5: size the targets

A small target is easy to miss, and a miss can press the control next to it. That hurts people with
a hand tremor, people using a phone with one hand or on a moving bus, and people who tap with a
knuckle or part of a finger. [2.5.8 Target Size (Minimum)](/criteria/2.5.8/), Level AA, asks that
anything you click or tap is at least 24 by 24 CSS pixels. A CSS pixel is the unit a style sheet
measures in, the same unit most design tools use for web frames.

A smaller target can still pass if it has room around it. Draw a circle 24 pixels across, centred on
the target. If that circle touches no other target, and no other small target’s circle, the target
passes. In the booking screen, the heart icon was drawn as a 16-pixel button with 2 pixels between it
and the Book button. The circle around the heart reaches the Book button, so it fails. Make the
heart’s tappable area 24 by 24 pixels, or move it far enough away that its circle stays clear. The
icon can stay 16 pixels; the area around it is what counts.

Links inside a sentence are exempt, and so is a target whose size is essential, such as a pin on a
map. Note the size of every tappable area in the file, not only the drawn shape, so the developer
builds the area you meant. The stricter
[2.5.5 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html),
Level AAA, asks for 44 by 44.

Move the targets in the lab below until the circles stop overlapping.

::lab{id="target-size" num="2.5.8"}

## Step 6: draw the layout narrow, then turn it

People with low vision zoom the page to read it. At 400% zoom, a desktop window 1,280 pixels wide
has room for 320 CSS pixels of content, the width of a small phone. If the layout does not
rearrange itself at that width, they scroll sideways along every line and lose their place.
[1.4.10 Reflow](/criteria/1.4.10/), Level AA, asks that content fits a width of 320 CSS pixels
without scrolling in two directions. That is [reflow](/glossary/#reflow), the layout rearranging
itself to fit a narrow space. Data tables, maps, diagrams and video may need both directions, but
the headings and controls around them may not.

So draw a 320-pixel frame of the booking screen and hand it over with the desktop one. The class
cards stack into one column. The filter chips wrap onto a second line, or sit in a menu, instead of
running off the edge. The search field fits the width. A sticky header that fills half of a
320-pixel screen leaves little room for anything else, so decide whether it stays sticky at that
width.

Then turn the frame. Someone whose tablet is fixed to a wheelchair cannot rotate it to suit the
page. [1.3.4 Orientation](/criteria/1.3.4/), Level AA, asks that content works in portrait and in
landscape, unless one orientation is essential, as it is for a piano keyboard or a photo of a bank
cheque. A “please rotate your device” screen fails. Draw the booking screen in landscape at phone
size, where the height is small, and check that the Book button and the search field are still
there to reach.

Turn the phone in the lab below and see what a locked layout does to someone who cannot.

::lab{id="orientation" num="1.3.4"}

## What goes in the handover

The developer cannot see your reasons in a picture, so write them down next to the frames:

1. Every text colour and the colour it sits on, with the measured ratio.
2. The colours of borders, icons and focus rings, each with its ratio against the colour next to it.
3. The second cue for each state that colour shows: the word, the icon or the outline.
4. The focus state of every kind of control, drawn, not described.
5. The size of every tappable area, and the space between small ones.
6. A 320-pixel frame, a landscape phone frame, and a note of what changes between them and the
   desktop frame.

None of this makes the finished page pass WCAG on its own. Headings, alternative text for images,
labels tied to fields in the code and keyboard behaviour are built later, and the
[list of all criteria](/criteria/) covers them. But the six steps above are the ones a developer
cannot fix without coming back to you, and each one fixed in the mockup is fixed once.

## Sources

- [Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), W3C
- [Understanding Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), W3C
- [Understanding Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), W3C
- [Understanding Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), W3C
- [Understanding Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), W3C
- [Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), W3C
- [Understanding Orientation](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html), W3C
- [Designing for Web Accessibility](https://www.w3.org/WAI/tips/designing/), W3C
- [Web Content Accessibility Guidelines (WCAG) 2.2: definitions of contrast ratio and large scale](https://www.w3.org/TR/WCAG22/), W3C

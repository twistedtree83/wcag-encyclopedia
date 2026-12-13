---
title: "Accessible modal dialogs: focus, keyboard and markup"
description: How to build an accessible modal dialog, with the markup and the WCAG 2.2 criteria it meets, from the button that opens it to the key that closes it.
published: 2026-12-13
updated: 2026-12-13
criteria: [2.1.1, 2.4.3, 2.4.7, 2.4.11, 2.1.2, 4.1.2]
---

A modal dialog is a box that opens on top of the page and asks for something before you can go
on: confirm a deletion, change an address, accept a choice. While it is open, the page behind it
cannot be used. That is what “modal” means, and it is the part that goes wrong.

A dialog that looks right with a mouse can fail every other way of using it. Someone who uses
only a keyboard presses Enter on the button and nothing opens, or the dialog opens and their
next Tab press lands on a link hidden behind it. Someone who uses a [screen
reader](/glossary/#screen-reader), software that reads the page aloud, hears nothing when the
dialog appears, or hears the page behind it as if the dialog were not there. And someone who
gets into the dialog may find no key that gets them out.

No single criterion covers a dialog. Six [WCAG](/glossary/#wcag) criteria do between them. WCAG,
the Web Content Accessibility Guidelines, is the W3C standard that sets out what a page needs so
that disabled people can use it, as numbered criteria a page passes or fails. This post takes
the six in the order a keyboard user meets them: opening the dialog, where focus goes, moving
inside it, leaving it, and what a screen reader is told it is.

## What a modal dialog is, in markup

W3C’s guidance on [ARIA](/glossary/#aria), the set of attributes that tells assistive software
what a custom control is, describes a modal dialog as a window over the page that makes
everything under it inert. Inert content can be seen, usually dimmed, but it cannot be clicked,
focused or read by a screen reader until the dialog closes.

HTML has an element for this, `dialog`, and a method, `showModal()`, that does most of the work.
The HTML standard says that `showModal()` puts the dialog on a layer above the page, makes the
rest of the document inert, and remembers which element had focus before it opened. Closing the
dialog gives focus back to that element. W3C lists the element as a technique for meeting 2.4.3,
one of the criteria below, and every current major browser has supported it since March 2022.

Here is a dialog that changes a delivery address, built that way:

```html
<button type="button" id="open-address">Change address</button>

<dialog id="address" aria-labelledby="address-title">
  <form method="dialog">
    <h2 id="address-title">Change delivery address</h2>
    <label for="postcode">Postcode</label>
    <input id="postcode" name="postcode" autocomplete="postal-code" autofocus>
    <button value="save">Save address</button>
    <button value="cancel">Cancel</button>
    <button value="cancel" aria-label="Close">×</button>
  </form>
</dialog>

<script>
  const dialog = document.getElementById('address');
  document.getElementById('open-address')
    .addEventListener('click', () => dialog.showModal());
</script>
```

The script is three lines because the browser does the rest. A form with `method="dialog"`
closes the dialog when any of its buttons is pressed, and the dialog’s `returnValue` holds the
`value` of the button that closed it, so your script can tell “save” from “cancel”. Each part of
this snippet comes up again below, criterion by criterion.

## Opening it: a real button

[2.1.1 Keyboard](/criteria/2.1.1/), [Level A](/glossary/#level), asks that everything a page
does can be done from a keyboard. Level A is the minimum level, and laws and policies usually ask
for Level AA, which takes in every A and AA criterion. W3C names the people this criterion
protects: people who are blind and cannot follow a pointer, people with low vision who lose it
on the screen, and people with a tremor who find a mouse hard to hold still.

For a dialog, 2.1.1 starts with the control that opens it. The usual failure is a `div` or a
`span` styled as a button, with a click handler and nothing else. It never takes focus, and Enter
and Space do nothing, so a keyboard user cannot open the dialog at all. Press Tab in the example
below to see the difference.

::example{num="2.1.1"}

The `button` element in the snippet takes focus, fires on Enter and on Space, and needs no extra
code for either. Everything inside the dialog has to work from the keyboard too, which the same
native elements give you.

## Where focus goes when it opens

[Keyboard focus](/glossary/#keyboard-focus) is the marker for the control the next key press
will act on. [2.4.3 Focus Order](/criteria/2.4.3/), Level A, asks that focus moves through the
page in an order that keeps its meaning and lets it work. When focus jumps somewhere unexpected,
people who are blind or have low vision lose their place, and so do people with reading
disabilities.

W3C’s Understanding page for 2.4.3 spells out what a modal dialog has to do. When it opens,
focus moves into it. While it is open, the content outside cannot take focus. When it closes,
focus returns to the button that opened it, or to the element after that button. Inside the
dialog, Tab follows the order of the markup, not the order the controls are drawn in. The lab
below holds a short form like one a dialog might ask for: change the order of its parts in the
HTML, or give one a positive `tabindex`, and watch the order Tab visits stop matching the order
on screen.

::lab{id="focus-order" num="2.4.3"}

Which element inside the dialog gets focus first depends on what the dialog holds. W3C’s ARIA
guidance gives four cases:

- Usually, the first control in the dialog.
- If the dialog opens with a list, a table or several paragraphs, the start of that content,
  so a screen reader user can read it from the top. A heading given `tabindex="-1"` can take
  focus from a script without becoming a Tab stop.
- If the dialog asks for a step that cannot be undone, such as deleting data, the least
  destructive choice, such as Cancel.
- If the dialog only tells the reader something, the button that most people will press, such
  as OK.

With `showModal()`, the HTML standard gives focus to the element carrying `autofocus`, and
without one the browser picks the first control it can focus. In the snippet, `autofocus` puts
focus on the postcode field, which is what the reader came to change. The standard also says not
to put `tabindex` on the `dialog` element itself.

## Moving inside it: seeing where you are

While the dialog is open, Tab moves through its controls and Shift and Tab moves back. W3C’s ARIA
guidance has focus wrap from the last control to the first and the other way round, so it never
reaches the page behind. With `showModal()`, the browser does this, though its own address bar
may join the loop. W3C allows that.

Moving inside the dialog is only useful if the reader can see where they are.
[2.4.7 Focus Visible](/criteria/2.4.7/), Level AA, asks that the control with focus shows a
visible indicator, usually a ring around it. Without one, a sighted keyboard user presses Tab
with no idea what Enter will press next. In a dialog that hurts most on the buttons: a reader
who cannot see which one has focus may delete the thing they meant to keep.

Dialogs are often styled from scratch, and the line that breaks this criterion is often in that
stylesheet: `outline: none` on the dialog’s buttons with nothing in its place. Keep the
browser’s ring, or draw one that stands out against both the dialog’s background and the button.
In the lab below, style a ring on a dark button and see when it can still be seen.

::lab{id="focus-ring" num="2.4.7"}

[2.4.11 Focus Not Obscured (Minimum)](/criteria/2.4.11/), Level AA and new in WCAG 2.2, asks
that the control with focus is not entirely hidden by something else the page put on screen.
W3C’s Understanding page says a properly built modal dialog always passes, because focus is
inside it, on top of everything else. The failure comes from a dialog that gets the rest wrong.
If focus stays on the page while the dialog covers it, the focused link sits under the dialog
where no one can see it, and the page fails 2.4.3 and 2.4.11 at once.

A non-modal box that stays open is the other risk: a chat window, a cookie banner, a panel that
does not take focus. If it covers the control that has focus, it fails, unless a key such as
Escape hides it without the reader having to go back into it. In the lab below, move a sticky
banner over the field that has focus and watch where the verdict changes.

::lab{id="sticky-banner" num="2.4.11"}

## Leaving it: a key that always works

[2.1.2 No Keyboard Trap](/criteria/2.1.2/), Level A, asks that if focus can move into part of a
page, the keyboard alone can move it out again. A trap is worse than a missing control. People
who rely on the keyboard, including people who are blind and people with physical disabilities,
cannot reach anything else on the page, and often have to close the tab.

A modal dialog is allowed to keep focus inside while it is open. W3C’s Understanding page for
2.1.2 gives a dialog as its example: Tab can cycle through its controls, as long as Cancel, OK
or the Escape key closes it. If the way out needs any other key, the page has to say which.
2.1.2 also applies to every part of a page, even content the page does not rely on to meet other
criteria, so a trapped dialog from an advertisement or a third-party widget fails the page too.

The trap usually comes from a dialog built by hand that loops focus correctly but has no key
bound to close it, and a close button that only answers a mouse. In the lab below, Tab through a
newsletter box with no way out, then give it an exit.

::lab{id="keyboard-trap" num="2.1.2"}

The native element covers this. The HTML standard treats Escape as a request to close: the
dialog fires a `cancel` event, and closes unless your script cancels the event. Do not cancel it
without another way out. W3C’s ARIA guidance also strongly recommends a visible button that
closes the dialog, which the snippet has twice: Cancel and the × button. A button stays a way out
for people who never think to press Escape.

When the dialog closes, focus goes back to the button that opened it, and with `showModal()` the
browser does that for you. W3C’s ARIA guidance allows one exception: when the dialog leads
straight into a next step, such as adding rows to a table, focus can move to the first new row.

## What a screen reader is told

A screen reader user does not see the dialog arrive. They learn about it from what the page tells
their software: that this is a dialog, what it is called, and what each control in it does.

[4.1.2 Name, Role, Value](/criteria/4.1.2/), Level A, asks that every control on the page exposes
its name, its role and its current state to [assistive
technology](/glossary/#assistive-technology), the software and devices such as screen readers
that people use in place of a screen or a mouse. The Understanding page says standard HTML
controls already meet it when used as the HTML standard intends. Custom controls need ARIA to
make up the difference. When a control exposes nothing, screen reader users cannot tell what it
is or what it will do, and people using [voice control](/glossary/#voice-control), software that
works the page from spoken commands, have no name to say.

In a dialog, the control most likely to fail is the close button. Drawn as an icon with no text,
it has no [accessible name](/glossary/#accessible-name), the name software reads out for it, and
W3C lists a control with no name as a failure of 4.1.2. In the snippet, the × is what a sighted
reader sees, and `aria-label="Close"` gives the button a name that says what it does. The lab
below builds a toggle from a `div` and then from a `button`, and shows what a screen reader is
given at each step. The same missing name, role or state is what fails a
hand-built close button.

::lab{id="name-role-value" num="4.1.2"}

The dialog itself needs a role and a name as well. W3C’s ARIA guidance asks for `role="dialog"`
on the box, and a name from its visible title with `aria-labelledby`, or from `aria-label` when
there is no title. With those, a screen reader can announce “Change delivery address, dialog” as
focus moves in. The `dialog` element has the role already, so the snippet adds only
`aria-labelledby`, pointing at the heading.

The guidance also explains `aria-modal="true"`, which tells assistive technology that the rest of
the page is out of reach. Some screen readers then stop reading anything outside the dialog. That
makes a false `aria-modal` worse than none: on a box that does not block the page, it hides
content people can still reach. W3C’s advice is to use it only when the page behind cannot be
used and is visibly covered. A dialog opened with `showModal()` is exposed as modal by the
browser, so the snippet needs no `aria-modal` of its own.

If you build a dialog from a `div` instead, each of these is yours to write: `role="dialog"`,
the name, `aria-modal`, the `inert` attribute on the rest of the page, moving focus in, looping
it, closing on Escape and returning focus. Each one is a chance to fail one of the six criteria.

## A check you can run with the keyboard

These steps need only a browser and a dialog on your page. Put the mouse aside before you start.

1. Press Tab until the button that opens the dialog has focus, then press Enter. The dialog
   should open. Try Space too.
2. Look at where focus lands. It should be inside the dialog, with a ring you can see, on the
   control you would use first.
3. Press Tab through every control in the dialog and past the last one. Focus should wrap to the
   first control (or the browser’s address bar), never to a link on the page behind.
4. Watch each Tab stop. The ring should show on every one, and nothing on screen should cover it.
5. Press Escape. The dialog should close, and focus should be back on the button that opened it.
6. Open it again and close it with its Cancel or close button, from the keyboard. Focus should
   return to the same place.
7. In DevTools, the developer tools built into the browser, open the Accessibility panel and
   select the dialog. It should show the role “dialog” and the title as its name. Select the
   close button: it should have a name, such as “Close”.

## Sources

- [The dialog element, HTML Living Standard](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element), WHATWG
- [Dialog (Modal) Pattern, ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), W3C
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), W3C
- [H102: Creating modal dialogs with the HTML dialog element](https://www.w3.org/WAI/WCAG22/Techniques/html/H102), W3C
- [Understanding Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), W3C
- [Understanding Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), W3C
- [Understanding Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), W3C
- [Understanding Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), W3C
- [Understanding No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html), W3C
- [Understanding Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), W3C
- [The Dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog), MDN, Mozilla

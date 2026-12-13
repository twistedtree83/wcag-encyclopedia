---
title: Do videos need captions? What WCAG asks of audio and video
description: Yes. When a video or recording needs captions, a transcript or audio description, how live differs from recorded, and sound that plays by itself.
published: 2026-12-13
criteria: [1.2.1, 1.2.2, 1.2.3, 1.2.4, 1.2.5, 1.4.2]
---

A video with no captions shuts out everyone who cannot hear it. A deaf person watching a product
demo sees lips move and learns nothing. A blind person listening to the same demo hears “then you
just click here” and never learns where “here” is. And a page that starts playing music as it
loads drowns out the [screen reader](/glossary/#screen-reader), the software that reads the page
aloud, that a blind visitor needs to find the button that would stop it.

Yes, videos need captions. A recorded video with sound needs them at the lowest level of
[WCAG](/glossary/#wcag). WCAG, the Web Content Accessibility Guidelines, is the W3C standard that
sets out what a web page needs so that disabled people can use it, as numbered criteria a page
passes or fails. Each criterion has a [level](/glossary/#level): Level A is the minimum, Level AA
adds more, and Level AAA is the strictest. Laws and policies usually ask for Level AA, which means
every A and every AA criterion. Captions are only one of the things a video can need, though, and
which others apply depends on what the file holds and whether it is live.

This post sets out what to make before a piece of media goes on a page. Six criteria cover it:
five for the media itself, under the heading WCAG calls time-based media, and one for sound that
plays by itself.

## Three questions to sort your file

Before you make anything, answer three questions about the file.

1. Does it have sound, pictures, or both? A podcast is sound only. A silent animation is pictures
   only. A recorded talk with a speaker on camera is both.
2. Is it recorded or live? Recorded means prerecorded: made before anyone watches it. Live means
   it reaches viewers as it happens, with no more than a broadcast delay.
3. Does it show anything its sound never says? A gesture, a chart on a slide or a name on screen
   that nobody reads aloud is information only the picture carries.

The answers decide which of three things the file needs. A **transcript** is every word spoken,
written out as text, with who says it and the sounds that matter. **Captions** are the same words
shown on screen in time with the video, so a viewer reads them as the people speak. **Audio
description** is a narrator’s voice, added in the pauses between speech, saying what the picture
shows.

W3C’s own planning table for media sums it up. Recorded sound-only needs a transcript (Level A).
Recorded pictures-only needs a text description or an audio track (Level A). Recorded video with
sound needs captions (Level A), then audio description or a full text version (Level A), then
audio description in every case (Level AA). Live video with sound needs captions (Level AA).

## Sound only, or pictures only: a text version

A podcast or a recorded talk with no picture leaves out everyone who cannot hear it. People who
are deaf or hard of hearing get its title and nothing more. A silent animation does the same to
people who are blind: it may show a whole process, and they get none of it.

[1.2.1 Audio-only and Video-only (Prerecorded)](/criteria/1.2.1/), Level A, covers both. A
recording with only sound needs a transcript that carries the same information. A recording with
only pictures needs either a text description of what it shows or an audio track that describes
it. Either way, someone who cannot use one sense gets the content through another.

The transcript can sit under the player or on a page linked from right beside it. Write it with
each speaker’s name and with the sounds that carry meaning, such as laughter or a door slamming.
A transcript also reaches people who are deaf and blind, who read it on a braille display, and
anyone who wants to search an episode for a phrase they remember.

In the lab below, take away the transcript and then the description, and see which listener or
viewer loses the whole clip each time.

::lab{id="media-only" num="1.2.1"}

A silent video needs no captions. Captions carry sound, and a silent video has none to carry.

## Video with sound: captions

Without captions, people who are deaf or hard of hearing miss everything the sound track carries:
what is said, who says it, and the sounds that change the meaning, such as an alarm or a crowd
laughing.

[1.2.2 Captions (Prerecorded)](/criteria/1.2.2/), Level A, asks for captions on every recorded
video with sound. Good captions do three things. They give the speech, word for word. They say who
is speaking when that is not obvious. And they describe the sounds that matter, in brackets, such
as [phone rings] or [music stops]. Background music that carries no meaning can be left out.

Captions can be closed, which viewers turn on and off with the CC button, or open, drawn into the
picture so they are always on. Both count. In HTML, closed captions for a `video` element come from
a `track` element with `kind="captions"`, which points at a caption file in the WebVTT format.

Automatic captions, the kind a video platform makes from the sound by itself, are not enough on
their own. W3C’s media guide says machine captions do not meet the need unless someone has checked
that they are fully accurate, and they usually need a lot of editing. A speech engine gets names,
jargon and numbers wrong, which is often exactly what the sentence depends on. Use them as a first
draft, then watch the whole video with the sound off and correct every line.

In the lab below, switch the briefing’s captions from accurate to automatic, never checked, and
compare what is heard with what the captions show.

::lab{id="captions" num="1.2.2"}

A transcript does not replace captions on a video with sound. A deaf viewer cannot read a document
and watch the speaker at the same time, and the transcript cannot show when each line was said.
Publish both if you can: the caption file holds the text of the transcript already.

## What only the picture shows: description

Captions carry what is heard. They do nothing for what is seen. People who are blind or have low
vision hear the sound track and miss anything shown and never said: who has walked in, what a pair
of hands does, the figures on a slide. A sentence like “then you just do this” tells them nothing
when “this” is a gesture.

[1.2.3 Audio Description or Media Alternative (Prerecorded)](/criteria/1.2.3/), Level A, gives
you a choice. Add audio description, or offer a text version that tells the whole story in order:
every line of dialogue and every action, scene change and piece of text on screen. W3C calls this
text version a media alternative. A transcript of the dialogue alone is not one, because it
repeats the same gap the sound track has. A shooting script counts only if it was corrected to
match the video as finally edited.

[1.2.5 Audio Description (Prerecorded)](/criteria/1.2.5/), Level AA, removes the choice. At this
level the video needs audio description, so a blind viewer can watch the same video as everyone
else instead of reading a separate document beside it. If you met 1.2.3 with audio description
already, 1.2.5 asks nothing more. If you met it with a text version, 1.2.5 is extra work: a
narration track, or a second version of the video with the narration mixed in.

Neither criterion asks for anything when the sound track already says everything that matters.
A talk where the speaker reads each slide aloud, or a demo where the presenter says “I’m clicking
Save, the green button at the top right”, needs no description. That is the cheapest way to meet
both: write the script so that the narration says what the camera shows.

In the first lab, pause where Sam says “then you just do this” and compare a plain transcript with
a described one.

::lab{id="media-alternative" num="1.2.3"}

In the second, watch the budget review with no description, then with a described transcript only,
then with description cues in the gaps. Only the last passes 1.2.5.

::lab{id="description" num="1.2.5"}

Audio description has to fit the pauses in speech. When the pauses are too short, one answer is to
pause the video while the description plays, called extended audio description. WCAG asks for that
only at Level AAA, in 1.2.7, so at Level AA you write description that fits the gaps there are.

## Live video: captions as it happens

A deaf employee at a company meeting that is streamed with no captions can read what was said only
once a recording is captioned, a day later. By then the meeting is over, and so is the chance to
ask a question in it.

[1.2.4 Captions (Live)](/criteria/1.2.4/), Level AA, asks for captions on live video with sound,
shown as the words are spoken. A transcript promised for later does not meet it. The captions have
to cover all the speech, the audience questions as well as the presenter, and name who is
speaking.

Live captions often come from a person typing as the words are spoken, through a CART service
(Communication Access Realtime Translation), which has to be booked before the event. W3C says
the criterion is aimed at broadcasts, so it does not cover a two-way video call between people
made through a web app.

Live video has fewer duties than recorded video. WCAG asks for no audio description of a live
stream, and live sound with no picture, such as an internet radio stream, needs a live text
version only at Level AAA. Once the event is over and you post the recording, though, it is
recorded media. The recording needs corrected captions under 1.2.2 and description under 1.2.3 and
1.2.5, like any other video.

In the lab below, let the live captions fall six seconds behind, then switch them off, and watch
what a viewer who relies on them loses.

::lab{id="live-captions" num="1.2.4"}

## When the media is the alternative

None of the four recorded-media criteria apply to a clip that adds nothing to text already on the
page and says so. A video version of written steps, with a note above it such as “Video version of
the steps above”, needs no captions or description, because the text is already there for anyone
who cannot use the video. If the video shows even one thing the text does not, the exception no
longer holds.

The same goes for sound a viewer does not need. A video whose only sound is background music
needs no captions for it. W3C suggests saying so beside the player, so a deaf viewer knows they are
missing nothing.

## Sound that plays by itself

A page that starts playing sound as it loads is the one media failure that can stop someone using
the whole page. A screen reader user hears two things at once and cannot pick out the screen
reader’s voice. Turning down the computer’s volume silences the screen reader too, so they lose
the only way they had to find the control that stops the sound. People who find it hard to focus
on reading while sound plays are thrown by it as well.

[1.4.2 Audio Control](/criteria/1.4.2/), Level A, applies to sound that plays without anyone
choosing to start it and lasts more than 3 seconds. The page needs a control to pause or stop the
sound, or a volume control for it that works apart from the computer’s own volume and can go down
to silence. Sound that starts because someone pressed a clearly named play button is not automatic
and needs nothing extra.

The simplest way to pass is not to play sound automatically at all: load every video paused. If a
page must play sound, put the control first on the page, where a screen reader user meets it before
anything else.

1.4.2 also reaches further than the other criteria here. WCAG lists it among the four criteria
that every part of a page must meet, even a part the page does not rely on to meet the standard,
because sound that cannot be stopped gets in the way of the whole page.

In the lab below, run the clock with the track on a loop and no control, then give the page a
pause control, or shorten the track to 2 seconds, and run it again.

::lab{id="audio-control" num="1.4.2"}

## Before you publish

For each recorded video with sound, the Level AA set comes down to four steps.

1. Watch it with the screen covered. Note everything you missed: actions, scene changes, text on
   screen, people who appear without speaking. If the list is empty, the video needs no
   description.
2. Write corrected captions, with speakers and the sounds that matter. Turn on the captions and
   watch the whole video with the sound off to check them.
3. If your list from step 1 is not empty, add audio description in the pauses, as a second audio
   track or a described version linked beside the player. A described transcript as well helps
   people who are deaf and blind.
4. Load the page and wait. Make sure nothing plays sound by itself for more than 3 seconds without
   a control at the top of the page.

For a podcast, write a transcript. For a live stream, book live captioning before the date, then
caption and describe the recording before you post it.

Each criterion page has more examples and a step-by-step test. The cheapest time to meet all six is
before filming: a script that says what the camera shows needs no description, and a speaker who
names the slide they are on saves a narrator the work.

## Sources

- [Understanding Audio-only and Video-only (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html), W3C
- [Understanding Captions (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html), W3C
- [Understanding Audio Description or Media Alternative (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-or-media-alternative-prerecorded.html), W3C
- [Understanding Captions (Live)](https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html), W3C
- [Understanding Audio Description (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html), W3C
- [Understanding Audio Control](https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html), W3C
- [Web Content Accessibility Guidelines (WCAG) 2.2, Conformance](https://www.w3.org/TR/WCAG22/#conformance), W3C
- [Captions/Subtitles](https://www.w3.org/WAI/media/av/captions/), W3C
- [Planning Audio and Video Media](https://www.w3.org/WAI/media/av/planning/), W3C
- [track: the embed text track element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/track), MDN, Mozilla

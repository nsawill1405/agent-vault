## Layout hygiene: the three things a human notices in one second

These are the complaints a player makes about a UI that passed every other check
on this list, and they are now enforced by `verify_ui.py` rather than left to
taste. They are measured on the RESOLVED rectangles at the reference resolution,
not read off the property tree, because every one of them is a rendering fact.

**1. ELEMENTS MUST NEVER TOUCH.** Minimum 8px between siblings at the reference
resolution; an overlap is a failure, a gap under 8px is a warning. Two controls
with no space between them read as one control with a line through it, and at the
smallest supported scale a 1px gap is a 0px gap. Anything meant to sit on top of
something else - a sweep over a cooldown dial, a value over a bar - declares
itself with `"overhang": true`, so that "these overlap" always means either a bug
or a decision somebody wrote down. Checks: `sibling_overlap`, `sibling_gap`.
Gaps are measured on what is DRAWN: a Border `UIStroke` draws 4px outside the frame and the
depth stack adds a 5px shadow, so an 8px visible gap needs 21px of layout gap vertically
and 16px horizontally, in every `UIListLayout` of panels too (rows touched twice in one
real build before this was measured). A text outline must be `ApplyStrokeMode = Contextual`;
Border strokes the label's rectangle and puts the text in a dark box the PNG never shows.
Gate: `scripts/verify_text_strokes.py --ui src/ui`.

**1b. WHAT IS DRAWN STAYS INSIDE THE LINES.** Size a parent for what its child DRAWS,
not for its frame: an outside stroke on every side plus the bottom edge. A button needs
`88 + 2 x stroke + depth + 2 x 6` of row at least, so with stroke 4 and depth 6 an 88px
button needs a row of 118, and it sits a few px above the row's centre because its bottom
edge is heavier. It was corrected by hand on every game until `verify_ui` failed it (an
88px button in a 108px row stood on the row's outline). A window's close button sits inside
the window, beside a shorter header, and never across a line. Check: `drawn_inset`, a
failure, not a warning. Only `"overhang": true` opts out, and a parent's outline is not
something to overhang.

**1c. THE SCREEN BELONGS TO THE GAME.** A HUD shows what is used every few seconds and
nothing else. Screens opened now and then live behind one MORE button, a pass control
appears once it is owned, and a label repeating what a highlight already says goes. Keep
every unlock on the bottom bar, locked ones included: hiding them was rejected, because
locked goals are the reason to play on. A scrolling bar gets an arrow at each end that moves
it one slot and greys out at the end, as dragging is not obvious to everyone, and it shows
whole slots only: size the window to a whole number of them and settle a drag on the nearest
one. Any amount of game money carries the money icon: every price, popup and buy button.
Negative space is a feature: a player called a 34% HUD cluttered and overwhelming within
minutes of seeing it. `hud_cover` fails a HUD over 20%, and `hud_centre` fails anything
always visible in the middle of the screen.

**2. CENTRED IS A MEASUREMENT, NOT A PROPERTY.** An element that asks to be
centred has its rendered centre compared against its parent's, to 1.5px. The
classic Roblox bug is a `0.5` scale position with no `0.5` anchor: the element
lands **half its own size** off centre, which looks almost right, and it is
exactly the error the checker names when it sees it. Never eyeball centring off a
mockup - the mockup is drawn from the same numbers that are wrong. Check:
`off_centre`.

**3. NO BOX DRAWN AROUND A CONTROL.** A frame that exists only to position
something must be `"transparent": true`. An opaque container hugging one child -
within 6px on every side - is not a container, it is an outline nobody asked for,
and it is the box-around-a-button defect. The same
applies to a bar's track hugging its fill. If a control needs a visible border,
that is a stroke or a padded panel with a stated padding, not an accidental
wrapper. Check: `wrapper_box`.

**A note on what these checks cost.** They fire on layouts that were signed off
by eye and by every other gate, which is the point - but a warning is not a
licence to widen every gap to 8px mechanically. Read what it names, then either
fix the spacing or declare the overlap. What is not acceptable is leaving it
unexamined because the page "looks fine" in the mockup at 1280x720.

**A vertical list inside a scroller must start at the top.** Centred, it overflows above
the canvas and those rows can never be scrolled to. This once hid the first four rows of an
unlock screen while every gate passed, and only a real click found it. `ui_build.py` now
forces Top. After building a long list, read each row's `AbsolutePosition` against its frame
in play.

**Every gate green still needs real clicks.** On one finished game, real clicks found that
list, an unwired cutscene skip and a camera inside a giant model. Before calling a screen
done, click every button in play through its `instance_path` and `mouseButtonClick` and read
the result back, open every page, and read `AbsolutePosition` / `.Visible` up the parents.

**A screen built from the user's picture keeps that picture's layout.** Keep its structure,
spacing and flatness. "Make it look nicer" means one change at a time on the same layout
(borders, outline, rule lines), shown each time; never a redesign into rounded cards,
emblems, keycap badges, gradients or patterns nobody asked for.

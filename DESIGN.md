---
version: alpha
name: RNS Solutions
description: "Deep cobalt, one hot red and giant condensed type. Behind it, 2,820 small tiles fall into place and rebuild themselves into one website after another."

colors:
  dark:
    ground: "#0a1250"
    band: "#0e1968"
    card: "#17248c"
    line: "#3a4dc8"
    ink: "#f4f1ff"
    soft: "#bcc6ff"
    hot: "#ff4a3d"
    on-hot: "#16040f"
    flood: "#ff4a3d"
  light:
    ground: "#ffffff"
    band: "#e6edff"
    line: "#aebcf2"
    ink: "#0a1250"
    soft: "#444f8f"
    hot: "#d92a1c"
    on-hot: "#ffffff"
    flood: "#2a44e6"
  tiles: ["#f4f1ff", "#1d2fb8", "#2a44e6", "#ff4a3d", "#8fb4ff"]

typography:
  display:
    fontFamily: Sofia Sans Extra Condensed
    fontWeight: 800
    lineHeight: 0.79 to 0.92
    letterSpacing: -0.012em
  body:
    fontFamily: Sofia Sans
    fontWeight: 400
    fontSize: 18px
    lineHeight: 1.5

rounded:
  all: 0

components:
  button: { background: "{colors.hot}", color: "{colors.on-hot}", minHeight: 54px }
  chip: { border: "1.5px solid {colors.line}", minHeight: 46px, selected: "{colors.ink} ground" }
---

## The idea

A website is a pile of pixels that someone put in the right place. The tiles show that happening. They are the only decoration, so everything around them stays flat and square.

## Rules

- **One picture.** The tiles appear in the opening, in the "One pile, any website" section and at the end of each page. The sections between are solid colour, and the tiles stop drawing there.
- **Corners are square,** like the tiles. The exceptions are inside the sample websites, which belong to other (made-up) businesses.
- **Red means act.** Buttons, the chosen option and errors. In the dark look it also fills one whole section and the footer. In the light look that job goes to blue.
- **Headings are big and short.** Two to five words, sentence case, one colour. No small labels above them and no numbers beside them.
- **Words stay on plain ground.** Falling tiles never cross body text.
- **Samples look nothing alike.** Each has its own type, colours and drawing. That is the argument of the site: a clinic is not a café.

## Phones first

- Styles are written for a 390px screen, and wider screens add to them.
- Everything you tap is at least 46px high. Form text is 17px, so iPhones do not zoom in.
- Words are in the HTML, so they show before any code runs. The tiles load after that. 
- The tiles run at 30 frames a second when they move slowly, lower their sharpness if a phone struggles, and stop when hidden.
- With "reduce motion" on, nothing moves. Without WebGL 2, a plain grid takes the tiles' place.

## Writing

Plain words, short sentences, active voice. Say what happens: "Book a demo" leads to "Request sent". Made-up businesses are always called samples or placeholders.

## References

Direction and checks follow [taste-skill](https://github.com/Leonxlnx/taste-skill). The format of this file follows [awesome-design-md](https://github.com/VoltAgent/awesome-design-md). From its Figma entry it borrows one relationship: a quiet frame, broken by whole sections of flat colour.

Fonts are open source (SIL Open Font License), from [Fontsource](https://fontsource.org).

## Admin page

- Demo opens first and is safe to share on a call: no edit buttons, no requests, no client details. Keep it that way.
- Everything that changes something lives under Websites.
- Lists are put in order with up and down buttons, not by dragging, so it works with a thumb.

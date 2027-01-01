# What we like

Learnt while making Norway: what was chosen, what was sent back, and why. How to build things is in [CONTRIBUTING.md](../CONTRIBUTING.md), how to find mistakes in [polish.md](polish.md).

## The place

- **It should feel right to somebody who lives there.** Which side of the river, which way the front door faces, what stands next door. If the exact spot and the real surroundings do not both fit, the surroundings win: the bull at Torshov is off its spot on purpose, because it belongs between its four apartment blocks. Look at photos of what is around a thing, not only at its coordinates.
- **Things look like the real ones of that country.** Trains, trams, buses and ferries in the colours of the region ([VEHICLES.md](../VEHICLES.md)), the country's own road signs, its own houses, vegetation and light, and animals of its own breeds. Where a train or a boat has another shape there, it gets a model of its own, not a Norwegian one in new colours. Vehicles in a story from the past keep the colours of their time.
- **Size follows the place.** A small town gets a small island and a few finds, a city gets more. Equal counts feel mechanical and lead to padding. But never give the best-known place the fewest.
- **A name fits everything that is shown.** Half of Nordland is not "Bodø", so that page is called "Salten & Helgeland".
- **Too crowded? Divide it.** The map of the country has the counties, the page of a county has its towns, a city has its neighbourhoods. The county tells only what belongs to none of its pages.
- **Every place is part of something bigger.** Pale land goes on around it, and tapping it leads there. Only what has a page of its own gets a sign.
- **One shape.** An island grows as one oval, not with a lobe stuck on. Roads and rails lead somewhere: to the rim, into a tunnel, to a station.
- **Each county has a character of its own**: other light, other green, other sea, other traffic.
- **Details are worth coming close to.** People do zoom all the way in.

## The stories

- Sights are big things, secrets are small ones. Fun first, but true, with a source that was opened and read.
- For somebody from the other side of the world. Plain British English: short, dry, warm. No clichés.
- Every story has one owner. Search the other `location.ts` files before you tell it.
- War, deaths and memorials are told with respect, carry `solo: true`, and are never part of a celebration.
- Do not copy real Sámi patterns as decoration. The band of Finnmark is a free pattern on purpose.
- Some tiny scenes are marked "nobody counts" in the code. They are private jokes for friends. Do not remove or enlarge them, do not turn them into finds, and never mention them in a text.

## The celebration

This is what people remember, so it matters most.

- **About what the place is really known for.** Whoever watches should recognise it at once: Munch for Oslo, rain and umbrellas for Bergen, northern lights for Tromsø. A lab rat and a music box were stopped for being niche.
- **One clear idea**, with sound and picture tied together. In Tromsø the cathedral is an organ and every note becomes a pillar of light.
- **One thing turns into the next.** Glass flies out of the real rose window and becomes the name. No cross-fading.
- **People at work, seen from close by, with a bit of humour**, and an ending that lands: the bare sheep ends up in the jumper that was knitted off its back.
- **The name is written by what the story is about**, smoothly, in one go, by something that could really do it: a road, wakes of boats, a pipeline, ski tracks. Physical things on the map beat letters in the sky. Look at every letter from close by.
- **The letters come in the most natural way there is.** Often that is when the things themselves become the whole name on one beat: all the hats of Buskerud come down at once, and there it is. And then they stay hats: do not swap the things for paint or light once the name is there. Slow drawing, line after line, is for when somebody really draws: the painter in Oslo, the sun over Nordland. If things only move along the lines one by one because letters are made that way, find something better.
- **It happens in the landscape, not in front of it.** The real mountains, fjords, towns and roads stay in view and take part: water runs down the real valleys, the real hills burst into flower, the name lies on the land or the sea. No slab, wall, field or stage of its own that hides the county. Things to help with that are in `engine/landscape.ts`.
- Real music of the place is welcome when it is free to use (the composer died more than 70 years ago).
- **The celebration of a whole country is a story, and may take up to a minute.** Somebody from there should feel proud and a little in love with their country: its people through the ages, getting dressed for the national day, everybody in one parade, the light coming back. People to follow, closer views in the middle, and the whole country at the end. This goes for every country, not only the first.
- **The national song belongs in it where the country allows that.** Look up first who wrote tune and words, whether they are free to use, and what law and custom say. Then play it exactly as it is written, with respect: never as a joke, never with changed notes, and best at the end. For Norway that is `anthem` in `src/locations/norway/story.ts`. In Lithuania the law forbids it for entertainment ([article 6](https://www.infolex.lt/teise/DocumentSinglePart.aspx?AktoId=109788&StrNr=1)), so there it is “Lietuva brangi”, which people sang when the national song was banned.
- **What everybody there knows by heart goes deepest.** The national song line by line, with its words lying in the landscape and the land doing what each line says, was liked best of all. A song, a poem or a morning ritual that people grew up with beats a clever idea they have never met. Show the words, one line at a time, and let the mountains, the sea and the weather act them out. Whoever does not read the language gets the meaning below, in parentheses. As the celebration itself Norway got Morning Mood, because it feels most like a party: everybody plays a part, the light comes back, and the whole country wakes up.
- **A celebration may leave something behind.** The giant flag in Morning Mood comes down and stays on the pole at Eidsvoll, and a tap on it plays the national song. That was the owner's own idea.
- **A journey along the country is not a story.** The coastal ship in winter, one long walk and Christmas Eve were found boring; the parade, the golden castle and the oath of 1814 went too. Something has to change, all over the country at once, and somebody close by has to want something.
- Sent back: niche facts, chaos, fireworks because it is a party, anything that would do for another city as well.
- An improved version of a show that is already liked usually beats a new one. When a show falls flat, first try a closer camera, people who do the work, and a better ending.

**How to choose one:** pitch a few ideas in a line or two each and let the owner react before anything is built. Then build two to five that really differ, in `shows/` in the place's folder (each exports a `title`): with `npm run dev` and `?shows` in the address (`http://localhost:5173/norway/troms/?shows`) the page has a button for each. Visitors never see them. Until somebody has chosen, a place does fine with the free curtain call. Do not decide this one alone.

Craft shows are a favourite (knitting, weaving, carving). Suggest one where it truly belongs.

Letters with a history: in runic lettering leave out ᛟ with its legs and double S runes, which neo-Nazis use.

## Buttons, signs and the Wanderbook

- A place may have its own buttons, cards and pages (`design.ts`), and the shapes may be bold: trolls, drops, crabs, apples. They still have to be easy to understand, and never ugly. No great idea? Then let it inherit.
- A design about one town belongs in that town, never in its county.
- What is about the whole book or the whole world must not look Norwegian. Other countries are coming.
- The Wanderbook is a real book. Pages turn, nothing scrolls. It is called the Wanderbook everywhere people can read it, never "logbook".
- Countries and places are written the way they write themselves.
- Calm wins: no arrows on signs, no special mouse pointers, no hint on a phone. White is not found yet, blue is found, everywhere.
- Coats of arms only where the page is exactly one county or municipality.

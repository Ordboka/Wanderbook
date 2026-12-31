import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Dovrefjell & Rondane',
  kind: 'city',
  tagline: 'The mountains Norway swears by, with shaggy residents from the Ice Age.',
  coords: [62.23, 9.75],
  was: ['norway/dovrefjell'],
  secrets: {
    fox: {
      name: 'Small guests only',
      icon: '🦊',
      difficulty: 'easy',
      clue: 'Somebody white and fluffy is waiting by a barrel with a pipe in it.',
      fact: 'The Arctic fox had vanished from Dovrefjell. From 2007 on, young foxes bred near Oppdal were set free here, and barrels of dog biscuits help them through lean winters. The way in is a pipe: just right for them, too narrow for the bigger red fox.',
      more: `A hundred years ago a white fox fur was worth so much that hunters nearly emptied the mountains. The Arctic fox was protected around 1930, but did not recover. By 2006 there may have been as few as 40 in Norway, Sweden and Finland together.

Its natural food is lemmings, which are plentiful in some years and almost missing in others. Milder winters also let the red fox move higher up, and it is stronger and takes over the dens.

With breeding, releases and the barrels, the three countries now have around 550. Foxes that live near a barrel have been found more likely to have pups.`,
      source: 'https://cyprus-mail.com/2024/03/05/norway-gives-arctic-foxes-a-helping-hand-amid-climate-woes',
    },
    priests: {
      name: 'The congregation in the scree',
      icon: '🗿',
      difficulty: 'easy',
      clue: 'A few tall, pale gentlemen in stone hats are standing on a slope in the south. Bring an umbrella.',
      fact: 'Kvitskriuprestan are pillars of hard-packed soil left by the ice. The tallest were six metres high. Rain washes the slope away, except under big stones, which work like umbrellas. When a pillar loses its hat, it is only a matter of time.',
      more: `“Kvit” is white and “skriu” is a landslide. The rest sounds like “the priests”, and it is hard not to see a row of them in pale robes. People who study names have their doubts about that part.

The tallest were thought to be about 200 years old. The slope eats its way uphill: the oldest pillars fall at the front, and new ones appear further up.

When the snow melted in 2023, the last two tall ones came down, and only a low one was left. We show the row as it was. They have been protected by law since 1977, but nobody has managed to explain that to the rain.`,
      source: 'https://no.wikipedia.org/wiki/Kvitskriuprestinn',
    },
    ruff: {
      name: 'The bird in plain clothes',
      icon: '🪶',
      difficulty: 'medium',
      clue: 'There is a dance on the marsh. The dancers have dressed up, all except one.',
      fact: 'Ruffs breed on the marsh Fokstumyra. In spring the males grow huge collars. The dark ones fight for a spot on the dance floor, the white ones keep them company. A few never grow a collar, look just like females, and slip past the fighting.',
      more: `All three kinds are born that way. The difference sits in one block of around a hundred genes, passed on together. The dark fighters are the most common. The ones in disguise are so rare that scientists only described them in 2006.

The marsh has its own story. The Dovre railway was built straight across it in 1916–17, and several kinds of birds disappeared or became scarce. That caused such worry that in 1923 Fokstumyra became the first large nature reserve in Norway.

Cranes nest here too. There is a marked path, and in the nesting season you are asked to stay on it.`,
      source: 'https://www.allaboutbirds.org/news/among-ruffs-some-fight-loving-fighters-dont-like-to-fight/',
    },
    painting: {
      name: 'Fifteen years for one night',
      icon: '🌌',
      difficulty: 'hidden',
      clue: 'By the lake east of the round mountains, a man has put up his easel. He needs it to be dark.',
      fact: 'In 1899 the painter Harald Sohlberg went skiing in Rondane at Easter, and saw the mountains by night. He made the first sketch on the train home. “Winter Night in the Mountains” was finished in 1914. Norwegians later voted it their national painting.',
      more: `He came back several times, took photographs, drew, painted other versions and started again. The final one is deep blue, with white mountains like a palace, a single bright star, and bare black trees on both sides like the curtains of a theatre.

There are no people in it. That is unusual for a Norwegian winter picture, and possibly the point.

The vote was held in 1995 by NRK, the public broadcaster. The painting hangs in the National Museum in Oslo. By the lake Atnsjøen there is now a viewpoint named after him, Sohlbergplassen, so that everybody can have the same view without the fifteen years.`,
      source: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.01185',
    },
    oath: {
      name: 'Until Dovre falls',
      icon: '🤝',
      difficulty: 'medium',
      clue: 'Some gentlemen in tall hats are making a promise. It depends on a mountain.',
      fact: 'In May 1814 [112 men](eidsvoll) had written a constitution for Norway. Before they went home they shook hands and swore to be united and loyal “until Dovre falls”. In other words, for ever. Norwegians still say it. Dovre is still standing.',
      more: `Why Dovre, when most of the men met some 200 kilometres further south? Everybody knew it. The only road between the two halves of the country went over it. Its top, Snøhetta, was also thought to be the highest mountain in Norway.

The oath was needed. The great powers of Europe had decided that Norway should be handed from Denmark to Sweden, and nobody had asked the Norwegians. The union with Sweden came that same autumn, but the constitution survived it, and is still in use.

The phrase now turns up in wedding speeches, at football matches and in arguments about who should do the washing-up.`,
      source: 'https://en.wikipedia.org/wiki/Dovrefjell',
    },
    range: {
      name: 'The road that is not there',
      icon: '💣',
      difficulty: 'medium',
      clue: 'An old tank is parked below Snøhetta. It has an appointment with some gardeners.',
      fact: 'For 85 years the army practised shooting at Hjerkinn. Then it cleaned up. People searched the ground for unexploded shells, carried away some 550 tonnes of scrap and turned roads back into heath. Norway had never restored so much nature in one go.',
      more: `The range opened in 1923 and was as big as 23,000 football pitches. Parliament decided to close it in 1999, the last shots were fired in 2008, and the clearing went on until about 2020. More than 4,000 larger shells that had never gone off were found and blown up.

Removing a road is harder than building one. The gravel has to go, the ground must get its old shape back, and local plants need to be coaxed into moving in. At this height they are in no hurry.

The wild reindeer can cross the area in peace again. Visitors are still told not to pick up anything made of metal.`,
      source: 'https://no.wikipedia.org/wiki/Hjerkinn_skytefelt',
    },
    guri: {
      name: 'The girl with the horn',
      icon: '📯',
      difficulty: 'medium',
      clue: 'Across the river in the far south, somebody on a hilltop is keeping an eye on the road.',
      fact: 'In August 1612, Scottish soldiers marched through this valley to fight for Sweden. At Kringen farmers were waiting. The legend says that a girl called Prillar-Guri blew her horn from a hilltop when the soldiers were in the trap.',
      more: `The battle is real, and it was grim. The [war](kalmarwar) was between Denmark-Norway and Sweden, and few of the roughly 300 Scots had much say in being there. More than half of them died, most of those captured were killed the next day, and only a handful saw Scotland again.

Guri is harder to pin down. No report from the time mentions her. She turns up in stories and songs about 200 years later, along with a man who rode backwards on his horse to distract the soldiers, and logs rolling down the hillside.

Her hill is called Pillarguritoppen, and she has a statue in Otta. A checked red cloth in the local folk costume is said to look very much like the tartan of the Sinclairs. A captain of that name fell here, and these days Scots and locals remember the day together.`,
      source: 'https://en.wikipedia.org/wiki/Battle_of_Kringen',
    },
    pits: {
      name: 'Mind the gap',
      icon: '🕳️',
      difficulty: 'hidden',
      clue: 'In the middle of nowhere, low rows of stones point at a patch of ground that looks a little too tidy.',
      fact: 'More than 1,200 traps for wild reindeer lie across these mountains: pits, hidden under twigs and moss. Low rows of stones led the animals the right way. The fences are knee-high. A calm reindeer would rather follow a wall than step over it.',
      more: `Many of the pits lie in long lines straight across the routes the herds used, with some 40 metres between them. The big systems were mostly in use in Viking times and the early Middle Ages, and must have taken a lot of people to build and look after.

That many traps give far more meat, hide and antler than a few mountain farms can use. Reindeer were a business.

Such pits were finally banned in 1899. For archaeologists they are now a map: they show where the reindeer walked a thousand years ago, before roads and a railway cut the mountains in pieces.`,
      source: 'https://snl.no/fangstgrav',
    },
    avens: {
      name: 'Follow the sun',
      icon: '🌼',
      difficulty: 'medium',
      clue: 'Beside the old inn in the north, some white flowers keep turning their heads.',
      fact: 'Mountain avens are sunbathers. The white flowers turn to follow the sun across the sky and reflect its light into the middle, where it gets a couple of degrees warmer. That is good for the seeds, and cold insects find it cosy too.',
      more: `The flower grows in this small garden at Kongsvold, 890 metres above the sea, together with some 420 other kinds of plants, nearly all from the mountains around.

The first garden was laid out by [Thekla Resvoll](resvoll) in 1924, right beside Kongsvoll railway station. Most people never climb to where these plants live. Here all they had to do was get off the train.

Botanists have been coming to Dovrefjell for more than two hundred years. Some of the rocks are rich in lime, and rare plants grow on them. As early as 1911 several were protected, partly from the botanists.`,
      source: 'https://www.fs.usda.gov/wildflowers/plant-of-the-week/dryas_octopetala.shtml',
    },
  },
  sights: {
    snohetta: {
      name: 'Snøhetta',
      icon: '🏔️',
      fact: 'The name means “the snow hood”. In 1798 the geologist [Jens Esmark](esmark) was the first to reach the top, 2,286 metres up. For years people took it for the highest mountain in Norway. Then somebody measured the ones in Jotunheimen.',
      more: `It was an honest mistake. Everybody who travelled between Oslo and Trondheim could see Snøhetta from the road. The mountains of Jotunheimen, further south-west, were hard to get to, and few people had been there to measure anything.

Snøhetta is now number 24 on the list, but still the highest outside Jotunheimen. The walk up takes a day, and the top is often busy in summer.

The mountain also gave its name to the architects Snøhetta, who drew the opera house in Oslo and the new library in Alexandria. They have a tradition of climbing it together.`,
      source: 'https://en.wikipedia.org/wiki/Sn%C3%B8hetta',
      at: [-7.8, -11.2, 8],
      size: [4.6, 4.6],
    },
    muskox: {
      name: 'The musk oxen',
      icon: '🐂',
      fact: 'Musk oxen lived here before the last ice age ended. In 1913 railway builders further north dug up two of their bones, and people began to wonder: why not bring them back? The calves came by ship from Greenland. Today there are around 220.',
      more: `It took a few tries. Some were let out on an island near Ålesund and died out. A group came to Dovrefjell in 1932, but they were shot during the Second World War. The calves released between 1947 and 1953 did well, and all the animals here come from them.

In 1971 five of them left, walked east and settled in Sweden, where their small family still lives.

In late summer the bulls decide who is in charge. They back away from each other, charge and meet head to head, with ten centimetres of horn to take the blow. The crash can be heard more than a kilometre away.

When they feel threatened they stand in a ring, horns out and calves in the middle. That works well against wolves, and badly against people with guns. They can also run at 60 kilometres an hour, so you are asked to stay 200 metres away, whatever your camera says. The one standing still is not necessarily calm.`,
      source: 'https://no.wikipedia.org/wiki/Moskus',
      at: [-3.4, -12.4, 1.95],
      size: [2.8, 2.6],
    },
    viewpoint: {
      name: 'Viewpoint Snøhetta',
      icon: '🪵',
      fact: 'A box of rusty steel and glass with something soft inside: a wall of thick pine that looks as if wind and water had shaped it. A computer-controlled milling machine did it in less time. You sit in it, by the fire, and look for wild reindeer.',
      more: `The pavilion opened in 2011, at the end of a gravel path of one and a half kilometres. It belongs to the Norwegian Wild Reindeer Centre, and school classes come here to learn about the animals. The architects are called Snøhetta, so for once they had their own name in the window.

Shipbuilders by the Hardangerfjord made the wooden part. They milled it from beams 25 centimetres thick, following a digital model, and put it together the old way, with wooden pegs and no glue.

The year it opened it was named the best display building in the world. What it displays is a mountain, and the mountain is not always willing: it is often in the clouds. The fire is there for that.`,
      source: 'https://www.snohetta.com/projects/viewpoint-snohetta',
      at: [-4.5, -7.9, 2.95],
      size: [2.9, 2.2],
    },
    dovreline: {
      name: 'The Dovre railway',
      icon: '🚂',
      fact: 'It took more than ten years of digging, a world war and a good deal of snow before trains could cross Dovrefjell. The line opened in September 1921. Just north of Hjerkinn station it reaches its highest point, 1,024 metres above the sea.',
      more: `Before that, travellers from Oslo to Trondheim had to take a long way round, through the valley to the east. The new line joined the south and the middle of Norway for good.

Hjerkinn station is built of logs and is protected as a monument. If you want to get on or off here, you have to tell them: the train only stops when somebody asks.

The steam engines had a hard climb. The strongest type, built for this line in the 1930s, was nicknamed Dovregubben after the [giant](dofri) in the mountain.

Look out of the window north of here. Musk oxen like the valley as well, and do not read timetables.`,
      source: 'https://en.wikipedia.org/wiki/Dovre_Line',
      at: [-1.15, -6.75, 2.15],
      size: [1.4, 2],
    },
    inns: {
      name: 'Kongsvold, the stubborn inn',
      icon: '🛖',
      fact: 'People crossing Dovrefjell used to freeze to death. Around 1120 a king had shelters built, and there has been an inn near this spot ever since. A landslide hit it, so it moved. In 1718 it was burned down. In 1720 it was back.',
      more: `The fire was lit by Norway’s own soldiers. A Swedish army was near, and it was not to find a warm bed or a bag of flour on the mountain. All the inns on Dovrefjell went up in flames that December.

Hjerkinn and Fokstugu, further south, have a history just as long. These mountain inns had a duty: whoever knocked had to be let in, in any weather.

Nearly everybody came by. Kings on their way to be crowned in Trondheim, traders, botanists, and [pilgrims](pilgrims), who are now coming again. The oldest houses at Kongsvold are the ones from 1720, and you can still have dinner there. After a day in the wind, a plate of [rømmegrøt](rommegrot) is a serious meal.`,
      source: 'https://pilegrimsleden.no/en/interest-points/kongsvold-fjeldstue',
      at: [1.35, -11.2, 2.05],
      size: [2.3, 2.1],
    },
    rondane: {
      name: 'Rondane',
      icon: '🦌',
      fact: 'Norway’s first national park, from 1962: old, rounded mountains, ten of them above 2,000 metres. The wild reindeer came first, by thousands of years. When a path bothers them, it is the path that has to move.',
      more: `Up to 4,000 wild reindeer live in Rondane and the mountains nearby. They descend from the herds that followed the melting ice north. In most other places in Europe they are gone, and most of the reindeer you see further north in Norway are herded.

They are very shy. One group of hikers can keep a herd from crossing a valley to reach its food. So some of the marked trails in the park have been moved away from the places the animals need most.

It is a dry corner of Norway. There are no glaciers left, and the slopes are covered by pale yellow lichen, which looks like nothing and is what the reindeer live on all winter. It grows a few millimetres a year. Step on the stones instead.`,
      source: 'https://en.wikipedia.org/wiki/Rondane_National_Park',
      at: [6.2, 8.6, 6.4],
      size: [4.6, 5],
    },
  },
  topics: {
    esmark: {
      name: 'Jens Esmark',
      when: 'Geologist, 1763–1839',
      text: 'He came from Denmark to the silver mines in Kongsberg, and became Norway’s first professor of geology. He climbed mountains with a barometer: the air gets thinner as you go up, so it can tell you how high you are. In 1824 he wrote that huge glaciers must once have covered Norway and carved out the fjords. He was among the first in the world to see that there had been an ice age.',
      source: 'https://en.wikipedia.org/wiki/Jens_Esmark',
    },
    resvoll: {
      name: 'Thekla Resvoll',
      when: 'Botanist, 1871–1948',
      text: 'She grew up near these mountains and wrote her doctorate on how small plants cope with short summers and hard winters. She taught botany at the university in Oslo for more than thirty years, went to Java to study trees, and fought for women’s right to vote. Her sister Hanna was a botanist too, and explored the plants of Svalbard.',
      source: 'https://en.wikipedia.org/wiki/Thekla_Resvoll',
    },
    eidsvoll: {
      name: 'The men at Eidsvoll',
      when: 'April and May 1814',
      text: 'For six weeks 112 men lived and argued in a manor house at Eidsvoll, north of Oslo: officials, officers, farmers, merchants and a few sailors. They wrote a constitution that gave power to an elected parliament, and signed it on 17 May. That day is now the national day, with children’s parades and a great deal of ice cream.',
      source: 'https://eidsvoll1814.no/en/the-story-of-1814-in-123',
    },
    dofri: {
      name: 'The giant of Dovre',
      when: 'Dofri, or Dovregubben',
      text: 'Old stories say that a giant called Dofri lives inside these mountains. As a boy, the later king Harald Fairhair helped him, and the giant was his friend for life. The playwright Henrik Ibsen made him king of the trolls, and Edvard Grieg wrote the music for his hall. In English it is called “In the Hall of the Mountain King”. In Norwegian it is the Dovre giant’s hall.',
      source: 'https://en.wikipedia.org/wiki/Dovrefjell',
    },
    kalmarwar: {
      name: 'The Kalmar War',
      when: '1611–1613',
      text: 'A war between Denmark-Norway and Sweden, mostly about who should control trade and taxes in the north. Sweden hired soldiers abroad, also in Scotland, although the Scottish king was on the other side. The Danish fleet guarded the coast, so some of them landed in western Norway and tried to walk across the country.',
      source: 'https://en.wikipedia.org/wiki/Kalmar_War',
    },
    pilgrims: {
      name: 'The pilgrims’ path',
      when: 'From Oslo to Trondheim, 643 kilometres',
      text: 'In the Middle Ages people walked over Dovrefjell to the grave of Saint Olav in Trondheim. The path was marked again in the 1990s, and people from all over the world now walk it, for religious reasons or just to think. The days across the mountain are among the finest. North of Kongsvold it follows Vårstigen, “the spring path”, up a steep hillside: the way people took when the river flooded the valley.',
      source: 'https://www.pilegrimsleden.no/en/interest-points/varstigen',
    },
    rommegrot: {
      name: 'Rømmegrøt',
      when: 'Sour cream porridge',
      text: 'Thick sour cream is boiled with flour and milk until the butter floats up. You eat it with sugar, cinnamon and that butter, and usually with thin slices of cured meat on the side. It used to be food for weddings, midsummer and people who had just had a baby, because so much cream was a luxury. A small plate goes a long way.',
      source: 'https://en.wikipedia.org/wiki/R%C3%B8mmegr%C3%B8t',
    },
  },
})

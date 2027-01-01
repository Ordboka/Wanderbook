import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Bryggen',
  kind: 'area',
  tagline: 'Everybody photographs the front. The good stories are behind it.',
  coords: [60.39771, 5.32425],
  pin: [4.5, 0.5, 0.3],
  secrets: {
    smoke: {
      name: 'The smoke game',
      icon: '💨',
      difficulty: 'easy',
      clue: 'One chimney is working harder than the others. And it coughs.',
      fact: 'New apprentices had to survive the “Bergen Games”. In one, the boy sat in stinging smoke and had to answer questions, or sing. Coughing was not accepted as an answer.',
      more: `Boys often came from northern Germany at 14 or 15 to learn the trade. Around Whitsun, seven weeks after Easter, the older men tested the newcomers.

In the smoke game a boy could be lowered into a chimney, with something nasty on the fire below. In the water game he was thrown into the harbour, and beaten with twigs each time he tried to climb back into the boat. There was also a mock trial, where cymbals drowned out the noise.

It was cruel, and it seems to have had a purpose: it is said to have scared the spoiled sons of rich families away from Bergen, so that the jobs stayed with boys who needed them.`,
      source: 'https://hanse.org/en/the-medieval-hanseatic-league/die-kontore',
    },
    unicorn: {
      name: 'The unicorn on the wall',
      icon: '🦄',
      difficulty: 'easy',
      clue: 'An animal that does not exist keeps an eye on the harbour.',
      fact: 'A wooden unicorn watches the harbour from the front of Enhjørningsgården, “the unicorn house”. The old houses had names, and a carved figure on the front worked much like a company logo.',
      more: `The neighbour, Svensgården, has a carved king’s head over the door.

The German merchants as a group had a sign too: half an eagle, borrowed from the coat of arms of their home town Lübeck, and next to it a [stockfish](stockfish) wearing a crown. Few dried fish have done so well in life. Look for it on one of the other houses.`,
      source: 'https://thehiddennorth.com/bryggen-self-guided-walk/',
    },
    beer: {
      name: 'No beer, no fish',
      icon: '🍺',
      difficulty: 'medium',
      clue: 'Somebody is on her knees in the mud, and has found some very old post.',
      fact: 'In the early 1300s a man called Thorir the Fair cut a letter in [runes](runes) on a stick. He tells his business partner that he is short of almost everything, beer and fish included. He also asks for gloves.',
      more: `The stick lay in the ground until a fire in 1955 destroyed the northern part of the wharf. Archaeologists moved in, and stayed for years. They found about 670 inscriptions in runes.

Until then, scholars were not sure that runes had been used for much more than names and solemn words. These were shopping, business, prayers and gossip. One stick says: “My beloved, kiss me.” A walrus skull says who owns it.

A museum was built on the spot, and opened in 1976. Thorir’s letter ends by asking his partner to promise not to beat him for being poor. Whether he got the gloves, we do not know.`,
      source: 'https://rundata.info/inscription/n-648/',
    },
    cellar: {
      name: 'The fireproof cupboard',
      icon: '🔥',
      difficulty: 'medium',
      clue: 'Everything here is made of wood. Well, nearly everything.',
      fact: 'Small stone storehouses stand at the back of the wooden houses. When fire came, the most valuable goods went in there. In 1702 about seven eighths of Bergen burned down.',
      more: `The fire began on 19 May 1702, and is counted as the worst in the city’s history. Most of the wooden houses you see on the wharf date from the years just after it.

People rebuilt as they always had: on the old plots, with the same narrow alleys and the same way of joining the logs. The houses are about 300 years old, and the pattern they stand in is medieval.

The stone storehouses are called kjellere, “cellars”, although they stand above the ground. Some of them are said to be from the 1400s.`,
      source: 'https://riksantikvaren.no/en/world-heritage/bryggen-in-bergen/',
    },
    guns: {
      name: 'The late letter',
      icon: '💣',
      difficulty: 'medium',
      clue: 'The old tower has cannons in the attic. They had one busy day.',
      fact: 'The Rosenkrantz Tower fired its cannons in war only once, in 1665, at an English fleet chasing Dutch merchant ships. The king had secretly agreed to let the English do it. His letter came too late.',
      more: `About sixty Dutch ships, some of them full of treasure from Asia, had taken shelter in Bergen. The king of [Denmark and Norway](union) was supposed to be neutral. In secret he wanted the English to attack, and to share the loot.

Nobody had told the commander in Bergen in time. So he did his job, defended the harbour, and the English had to leave with badly damaged ships. More than 150 people lost their lives, and hundreds more were hurt, for that delay in the post.

The tower was given its present shape in the 1560s by the governor, Erik Rosenkrantz. It was his home, and a reminder to the German merchants next door about who was in charge.`,
      source: 'https://en.wikipedia.org/wiki/Battle_of_V%C3%A5gen',
    },
    lift: {
      name: 'Up she goes',
      icon: '🏗️',
      difficulty: 'hidden',
      clue: 'The pale house near the market end of the quay has had three hundred years to lean. Help is on the way.',
      fact: 'The old wharf is sinking, slowly. In February 2021 ten people lifted one of the houses here by hand: about 350 tonnes, a metre up, one jack each. It took four days.',
      more: `Under the houses lie logs, and metres of rubbish from the Middle Ages. As long as it all stays wet, it keeps. In the 1980s new drains nearby lowered the water in the ground, the old layers began to rot, and the houses followed them down.

Now rainwater is led back into the soil, and the houses are repaired one at a time. The carpenters use the old methods, and where they can the old kinds of tools, and keep as much of the old timber as possible.

The house in question is Finnegården, home of the Hanseatic Museum. It had also been leaning on two of its neighbours.`,
      source: 'https://www.tu.no/bygg/her-svever-byggene-i-lufta/425428',
    },
    roof: {
      name: 'The grey roof',
      icon: '🔨',
      difficulty: 'hidden',
      clue: 'Along the alley, one roof does not match the others.',
      fact: 'On 20 April 1944 a ship full of explosives blew up in the harbour. More than 150 people died and about 5,000 were hurt. Many roofs on the wharf were torn off, and some houses still wear the metal sheets put up in haste afterwards.',
      more: `Norway was [occupied by Germany](war) at the time. The ship, the Dutch Voorbode, had stopped in Bergen for repairs with around 120 tonnes of explosives on board. It should never have been let into the harbour. The investigations found that it was an accident.

The church, the fortress and whole streets were badly damaged, and thousands of children were sent out of the city. A piece of the anchor landed high on a mountainside, and is still there, with a plaque.

The old wharf was badly hurt too. It was patched up, sheet by sheet, and it is still standing.`,
      source: 'https://snl.no/eksplosjonen_p%C3%A5_V%C3%A5gen',
    },
    barrel: {
      name: 'Not married, honestly',
      icon: '💌',
      difficulty: 'hidden',
      clue: 'After dark, a barrel by the open house is not as empty as it looks.',
      fact: 'The German merchants on the wharf were not allowed to marry as long as they lived here. The rule was strict. Love was less so: Norwegian women turn up in the merchants’ wills.',
      more: `The home towns in Germany had their reasons. A merchant with a wife and children in Bergen might stay, become Norwegian, and start to compete with them.

So this was a town of men and boys in the middle of the city, about a thousand of them, with their own rules and their own court. After some years most went home, with their savings, and then they could marry.`,
      source: 'https://kringom.no/en/midthordland/bergen/bryggen',
    },
  },
  sights: {
    openhouse: {
      name: 'A house with its side off',
      icon: '🏚️',
      fact: 'We took the wall off, so you can look in. Goods at the bottom, the office above, beds for the apprentices on top of that, and [stockfish](stockfish) under the roof. No fire was allowed, winter or not.',
      more: `Every merchant ran a small household of men: himself, a journeyman or two who had finished their training, and the apprentices. The boys slept in beds like cupboards, two in each. It saved space, and it was warmer.

There was no stove, no cooking, and no open flame. In a street built entirely of wood, one spark was enough. The rooms were often painted in strong colours, and in winter they were as cold as they were pretty.

One of the houses still has its old rooms: the Hanseatic Museum, which opened in 1872. As of 2026 it is closed for repairs, and visitors are shown the warm rooms by St Mary’s Church instead.`,
      source: 'https://en.wikipedia.org/wiki/Hanseatic_Museum_and_Sch%C3%B8tstuene',
      at: [9.4, 1.1, 4.3],
      size: [1.7, 2.4],
    },
    alley: {
      name: 'The alley behind the front',
      icon: '🚪',
      fact: 'Each “house” on the wharf is really a long row of buildings with an alley down the side. Wooden galleries run along the upper floors, so there was a street on the ground and another in the air.',
      more: `The merchants lived and had their offices near the water. Behind that came storerooms, and at the very back the stone cellars and the rooms where one could make a fire. The alley was the yard, the workplace and the way to everything.

About 62 of the old buildings are left. The others were pulled down around 1900 or lost in fires, and the tall brick houses next door stand where some of them stood. Artists and craftspeople work in many of them now, so you can walk in, up the crooked stairs, and get lost in a very small area.

It has been on [UNESCO’s World Heritage List](worldheritage) since 1979. Nothing in it is quite straight.`,
      source: 'https://riksantikvaren.no/en/world-heritage/bryggen-in-bergen/',
      at: [1.1, -4.2, 2.3],
      size: [1.2, 3],
    },
    schotstue: {
      name: 'The warm rooms',
      icon: '♨️',
      fact: 'Fire was forbidden in the wooden houses, so the men shared assembly rooms at the back, the Schøtstuene. Here there was a fire, hot food, light and beer. In winter, everybody suddenly loved meetings.',
      more: `The name is said roughly “shut-stoo-eh-neh”. Several houses went together to run one of these rooms, with a cookhouse next to it.

It was much more than a dining room. The boys had their lessons here, disputes were judged, and feasts were held. In winter it was the only place on the wharf where you could feel your toes.

Some of the rooms still exist, and are part of a museum beside St Mary’s Church.`,
      source: 'https://www.visitnorway.com/listings/schotstuene/274921/',
      at: [-3.8, -8.2, 2.4],
      size: [2.6, 1.9],
    },
    mary: {
      name: 'St Mary’s Church',
      icon: '⛪',
      fact: 'The oldest building in Bergen, begun around 1130. The German merchants had it as their own church from 1408 to 1766. In the 1670s they gave it a pulpit so grand that people still come to stare.',
      more: `A pulpit is the raised box where the priest stands to speak. This one is Baroque, the style that never asked whether it was too much. It is covered in gold, stars and carved figures, and there is nothing else like it in Norway.

The church was called “the German church”, and sermons were still held in German for a century after the merchants had left.

It is built of stone, with two towers, and has seen the wooden town around it burn down again and again.`,
      source: 'https://en.wikipedia.org/wiki/St_Mary%27s_Church,_Bergen',
      at: [-7.9, -7.5, 4.7],
      size: [3, 2.4],
    },
    hakon: {
      name: 'Håkon’s Hall',
      icon: '👑',
      fact: 'King Håkon needed somewhere big for his son’s wedding, and built this. In September 1261 some 2,000 guests came to the party. They filled the hall and two more houses.',
      more: `Bergen was where the kings lived then. The groom was Prince Magnus, later known as [Magnus the Lawmender](lawmender). The bride was Ingeborg, a Danish princess.

The hall was finished just in time. In later centuries it was used as a storehouse, and more or less forgotten, until people in the 1800s realised what the old barn was. It was restored, then lost its roof in the explosion of 1944, and was restored again.

It is still in use for royal dinners. The tall one between it and the wharf is the Rosenkrantz Tower. Together they are the heart of Bergenhus, the old fortress at the end of the wharf.`,
      source: 'https://bymuseet.no/en/?p=1676',
      at: [-14.4, -0.5, 3.4],
      size: [1.6, 3],
    },
  },
  topics: {
    lawmender: {
      name: 'Magnus the Lawmender',
      when: 'King of Norway, 1263–1280',
      text: 'In 1274 he gave the whole country one law, instead of a different one for each region. Hardly any country in Europe had such a thing. It was in force for about 400 years. He got the nickname, Lagabøte in Norwegian, after he died: he had mended the law.',
      source: 'https://en.wikipedia.org/wiki/Magnus_the_Lawmender',
    },
  },
})

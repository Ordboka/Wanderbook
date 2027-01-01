import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Sentrum',
  kind: 'area',
  tagline: 'The country’s parliament, its main stage and a free ice rink, all on one short street.',
  coords: [59.9127, 10.7402],
  pin: [-0.1, -2, 0.35],
  secrets: {
    lions: {
      name: 'Made by a prisoner',
      icon: '🦁',
      difficulty: 'easy',
      clue: 'Two big cats guard the parliament. Ask one of them who its father was.',
      fact: 'The granite lions outside parliament were carved by two prisoners from Akershus fortress, and put in place in 1865. Both were thieves, and one was in for life. They were later set free, with a good word from the sculptor who had taught them.',
      more: `The sculptor Christopher Borch made the models, and the convicts did the heavy work with hammer and chisel. Their names were Søren Andersen Buskerudseie and Theodor Pedersen Vøyen. For more than a hundred years a third prisoner, the murderer Gulbrand Eriksen Mørstad, got the credit instead. He was the best carver of them all, but he probably never touched the lions.

The slope in front of the building is called Løvebakken, “the lion hill”. Journalists use the name for the whole parliament, a little like “Capitol Hill”.

When the lions turned 150, children came and sang them a birthday song.`,
      source: 'https://stortinget.no/no/Stortinget-og-demokratiet/Historikk/stortingsbygningen/om-stortingsbygningen/stortingslovene/',
    },
    polse: {
      name: 'A sausage in a blanket',
      icon: '🌭',
      difficulty: 'easy',
      clue: 'Follow your nose to the kiosk. Lunch is lying on the roof.',
      fact: 'Norwegians are said to eat around 100 hot dogs each per year. You can have yours in a bun, but the local way is “pølse i lompe”: the sausage, a pølse, rolled up in a soft little potato flatbread.',
      more: `Hot dogs are sold in kiosks and at petrol stations, and eaten standing up. They also belong to children’s birthdays and to [Constitution Day](may17), when nobody counts how many a child has had.

A [lompe](lompe) is thinner than a bun and does not fall apart in the rain, which in Norway counts for a lot. On top go ketchup, mustard and onions, raw or fried crisp. The bold add shrimp salad.`,
      source: 'https://www.lifeinnorway.net/norwegian-polse/',
    },
    soup: {
      name: 'Soup on a nail',
      icon: '🥣',
      difficulty: 'medium',
      clue: 'By the ice stand an empty pot and a very large nail. That is a recipe.',
      fact: 'The ice rink is called Spikersuppa, “the nail soup”. A nail factory helped pay for the pool here in 1956, and people thought of the old tale about a tramp who cooks soup from a nail, plus whatever his hosts can be talked into adding.',
      more: `In the tale a hungry traveller knocks on a door and is told there is no food. Never mind, he says, he has a nail that makes wonderful soup. He only needs water. It would be even better with a little flour, of course. And perhaps some meat? In the end there is a feast, and the host is amazed at what you can get out of a nail. Other countries tell it with a stone or an axe.

In summer Spikersuppa is a shallow pool with fountains. In winter it is frozen, and anybody may skate for free.`,
      source: 'https://www.oslo.kommune.no/natur-kultur-og-fritid/idrett/idrettsanlegg/spikersuppa/',
    },
    russ: {
      name: 'It is May in that van',
      icon: '🎓',
      difficulty: 'medium',
      clue: 'A red van is waiting under the snow for spring, and for the end of school.',
      fact: 'In spring, pupils in their last year of school become “russ”. They wear red or blue overalls for weeks, party until Constitution Day on [17 May](may17), and carry joke visiting cards. Small children chase them down the street to collect the cards.',
      more: `Red is the most common colour, and blue is traditionally for business studies. Some groups buy an old van or even a bus together, paint it and fill it with loudspeakers.

There is a list of dares. Each one you manage earns a small thing tied to the string of your cap. Eat breakfast in the middle of a roundabout, and you may hang up a plastic fork. Another classic is barking at people in the supermarket.

Not everybody is charmed. The celebrations are loud, the buses are expensive, and the final exams come right after the party. That timing is debated every single year.`,
      source: 'https://www.lifeinnorway.net/norwegian-russ',
    },
    neon: {
      name: 'The first light',
      icon: '🕰️',
      difficulty: 'medium',
      clue: 'High above the main street hangs a clock that also sells chocolate. It looks best after dark.',
      fact: 'The Freia sign has shone over Karl Johans gate since 1909, and was Oslo’s first illuminated advertisement. Freia makes chocolate, and generations of friends have agreed to “meet under the clock”.',
      more: `In 1909 electric light was still something of a show in itself, so a glowing sign above the main street was hard to miss. The sign has been rebuilt over the years, but it still hangs in the same place.

The square below is Egertorget, a little rise in the middle of the street. From here you can look down towards the station one way and along to the palace the other.`,
      source: 'https://lokalhistoriewiki.no/wiki/Egertorget',
    },
    heist: {
      name: 'Thanks for the poor security',
      icon: '🪜',
      difficulty: 'hidden',
      clue: 'Someone left a ladder outside the old National Gallery. Come back when the street is asleep.',
      fact: 'On 12 February 1994, the morning the Winter Olympics opened, two men climbed a ladder to a window here and stole [Edvard Munch](munch)’s The Scream. It took about 50 seconds. They left a postcard: “Thanks for the poor security.”',
      more: `The eyes of the world were on Lillehammer, two hours to the north. The gallery’s own cameras filmed everything: two men, a ladder, a broken window.

The thieves had stolen one of the most famous pictures on Earth, and that was the problem. Nobody could buy it. The gallery refused to pay a ransom, and in May the police found the painting, undamaged, in a hotel in Åsgårdstrand, a seaside village where Munch himself used to spend his summers.

This version of The Scream now hangs in the new National Museum by the harbour. The windows there are harder to reach.`,
      source: 'https://www.history.com/this-day-in-history/the-scream-recovered',
    },
    mural: {
      name: 'The regulars',
      icon: '🖼️',
      difficulty: 'hidden',
      clue: 'Look into the café windows of the Grand Hotel. Some of the guests have a gold frame.',
      fact: 'On a wall in the Grand Café hangs a huge painting of the café itself, full of guests from the 1800s. Per Krohg painted it in the late 1920s. His parents, both artists, belonged to the crowd that sat here: the [Kristiania bohemians](bohemians).',
      more: `The café opened in 1874, and in the late 1800s it was where painters and writers came to argue, borrow money and be seen. [Edvard Munch](munch) was one of them, and he is in the picture.

Per Krohg later painted a far bigger room. The mural behind the horseshoe table in the United Nations Security Council in New York is also his.`,
      source: 'https://www.inkl.com/news/grand-cafe-favoured-haunt-of-oslo-artists-to-close-after-140-years',
    },
  },
  sights: {
    cityhall: {
      name: 'The City Hall',
      icon: '🧱',
      fact: 'Look closely at the two brick towers. They seem to be twins, but the eastern one is two or three metres taller, depending on who measures. It also has the big clock, more than eight metres across, so ships in the harbour have no excuse for being late.',
      more: `Building began in 1931, was held up by the war and ended in 1950, in time for the city’s 900th birthday. The bricks are larger than normal ones and were made for this building.

There used to be a poor and crowded quarter here, Pipervika. It was torn down to make space.

On the other side, facing the street, there is a courtyard and a clock that also shows the stars. Inside is a hall with enormous paintings. It is free to go in.`,
      source: 'https://snl.no/Oslo_r%C3%A5dhus',
      at: [-8.3, 12.1, 3.7],
      size: [3.5, 2.9],
    },
    cathedral: {
      name: 'Oslo Cathedral',
      icon: '💒',
      fact: '[Crown Prince Harald](harald5) and Sonja Haraldsen, a clothing merchant’s daughter, had to wait nine years. A future queen was not supposed to be a commoner. He told his father it was her or nobody, and they were married here in 1968.',
      more: `Harald became king in 1991, with Sonja as queen, and they were together for the rest of his life. When he died in August 2026, aged 89, the funeral was held in this church. Their son, now King Haakon VIII, was married here too, in 2001, also to a commoner.

The church was finished in 1697, after a fire had destroyed the one before it.

In July 2011, after the terror attacks on 22 July, the square in front filled with flowers until the paving stones could not be seen. A memorial of iron roses, made by smiths from many countries and by people who were affected, now stands beside the church.`,
      source: 'https://en.wikipedia.org/wiki/Harald_V',
      at: [16.4, -2.2, 3.4],
      size: [2.5, 1.5],
    },
    storting: {
      name: 'Stortinget, the parliament',
      icon: '🏛️',
      fact: 'The round front holds the hall where Norway’s 169 members of parliament meet. They sit in a fan, grouped by the part of the country they come from and not by party. So your neighbour may be your fiercest opponent.',
      more: `The architect, the Swede Emil Victor Langlet, was only in his thirties when he won the job, after the winner of an earlier competition had been turned down for looking too much like a church. His building has nine arched doors at the front, meant to invite people in from all sides. It opened in 1866.

It faces the Royal Palace at the other end of the street. King and parliament have looked each other in the eye ever since.

The name means “the great assembly”. A “ting” was a Viking meeting where free men settled laws and quarrels.`,
      source: 'https://en.wikipedia.org/wiki/Storting_building',
      at: [6.3, 4.7, 2.6],
      size: [3, 4.6],
    },
    grand: {
      name: 'The Grand Hotel',
      icon: '🕊️',
      fact: 'Every year on 10 December the winner of the [Nobel Peace Prize](nobel) stays here. In the evening people walk up the street with torches, stop below the balcony, and the winner comes out to wave.',
      more: `The prize is given in the City Hall earlier the same day, the date Alfred Nobel died in 1896. Anybody may join the procession: you buy a torch and walk.

The hotel opened in 1874. Barack Obama waved from the balcony in 2009. The winner in 2026 was the judge Navi Pillay of South Africa.`,
      source: 'https://www.visitnorway.com/typically-norwegian/peace/',
      at: [1.4, -0.8, 3.5],
      size: [3.9, 2],
    },
    aula: {
      name: 'The old university and its sun',
      icon: '🌞',
      fact: 'Behind these columns is the Aula, the university’s great hall. [Edvard Munch](munch) covered its walls with eleven paintings, and the biggest shows a sun rising over the sea, with light pouring out in every colour.',
      more: `Munch, famous for fear and gloom, wanted this room to be about light. The paintings were finished in 1916, after years of quarrels about whether the university should accept them at all. They are his only large works that still hang in the room they were made for.

When Germany attacked in 1940, the canvases were hurriedly taken down and hidden in safe places until [the war](war) was over.

From 1947 to 1989 the [Nobel Peace Prize](nobel) was handed out right in front of the sun. Martin Luther King received his here.`,
      source: 'https://www.uio.no/english/about/culture/art/aula/munch-and-the-aula-paintings.html',
      at: [-13.4, -3.4, 2.5],
      size: [4.8, 2],
    },
    theatre: {
      name: 'The National Theatre',
      icon: '🎭',
      fact: 'Norway’s main stage since 1899. In the autumn of 1980 a fire destroyed the stage. The actors carried on in the foyer, in the rehearsal rooms, and in a circus tent outside.',
      more: `The theatre opened with a party that took three evenings, one for each great name: Ludvig Holberg, [Henrik Ibsen](ibsen) and [Bjørnstjerne Bjørnson](bjornson). The first director was called Bjørn Bjørnson. Yes, the son.

After the fire it took five years before the big stage was ready again. It reopened in 1985 with Ibsen’s [Peer Gynt](peergynt), the story of a man who runs away from everything and takes a whole life to come home.`,
      source: 'https://snl.no/Nationaltheatret',
      at: [-13.3, 5.7, 2.8],
      size: [3.2, 2.9],
    },
    market: {
      name: 'The Christmas market',
      icon: '🎡',
      fact: 'From November until New Year the park fills with wooden stalls and a Ferris wheel. People warm their hands on [gløgg](glogg) and eat “smultringer”, small doughnuts fried in lard while you wait.',
      more: `The market is called Jul i Vinterland, “Christmas in Winterland”. In December the sun over Oslo rises after nine and sets soon after three, so people light everything they can: candles in the windows, lamps in the trees, a wheel full of bulbs.

“Jul”, the Norwegian word for Christmas, is older than Christianity in the north. It was the name of a midwinter feast, and English has the same word: Yule.`,
      source: 'https://www.visitoslo.com/event/jul-i-vinterland-christmas-market-in-spikersuppa',
      at: [1.4, 5, 2.9],
      size: [2.4, 2.8],
    },
  },
  topics: {
    bohemians: {
      name: 'The Kristiania bohemians',
      when: 'Artists and troublemakers, 1880s',
      text: 'Oslo was called Kristiania (or Christiania) then. A circle of young artists and writers met in its cafés and declared war on good manners, marriage and the church. Their leaders were the writer Hans Jæger, who was sent to prison for a novel, and the painter Christian Krohg. Edvard Munch was among the younger ones.',
      source: 'https://en.wikipedia.org/wiki/Kristiania_Bohemians',
    },
    lompe: {
      name: 'Lompe',
      when: 'Soft potato flatbread',
      text: 'Boiled potatoes, a little flour and salt, rolled out to the size of a small plate and baked on a dry griddle. It is good with butter and sugar, and it is the favourite wrapping for a hot dog. Its bigger relative, lefse, is eaten at weddings and Christmas.',
      source: 'https://northwildkitchen.com/lomper-soft-potato-flatbreads/',
    },
    glogg: {
      name: 'Gløgg',
      when: 'Hot and spiced, in December',
      text: 'The Nordic mulled drink: red wine or juice heated with cinnamon, cloves, cardamom and orange peel. You drop almonds and raisins in the cup and fish them out with a spoon. Children get it without the wine.',
      source: 'https://en.wikipedia.org/wiki/Gl%C3%B6gg',
    },
  },
})

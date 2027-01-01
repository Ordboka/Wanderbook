import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Grønland',
  kind: 'area',
  tagline: 'Fresh coriander, old beer halls and every language in the city.',
  coords: [59.9126, 10.7619],
  pin: [6.6, 0.2, 0.35],
  secrets: {
    fruit: {
      name: 'Best vegetables in town',
      icon: '🍉',
      difficulty: 'easy',
      clue: 'Someone has stacked the watermelons a little too bravely.',
      fact: 'People cross the city to shop at Grønland’s greengrocers. The herbs come in armfuls, and the mangoes come by the crate. Not long ago an ordinary Norwegian shop had potatoes, carrots and cabbage, and that was that.',
      more: `The change came with people. From the late 1960s young men from Pakistan, Turkey and Morocco came to work in Norwegian factories, and later their families followed. Rents were low around here, so this is where many of them opened shops.

Today about a third of the people in Oslo were born abroad or have parents who were.`,
      source: 'https://en.wikipedia.org/wiki/Gr%C3%B8nland,_Oslo',
    },
    egon: {
      name: 'I have a plan!',
      icon: '💼',
      difficulty: 'medium',
      clue: 'The old prison gate opens, a man in a bowler hat steps out. Again.',
      fact: 'Egon is the boss of the [Olsen Gang](olsen), film comedy heroes that every Norwegian knows. He always ends up in this prison, Botsfengselet, and walks out with a brilliant new plan. In 2017 the avenue up to the gate was named Egon Olsens allé.',
      source: 'https://lokalhistoriewiki.no/wiki/Botsfengselet',
    },
    lost: {
      name: 'Wrong Grønland',
      icon: '🗺️',
      difficulty: 'hidden',
      clue: 'A large white tourist is standing behind the tallest building, holding the map upside down.',
      fact: 'In Norwegian this neighbourhood and the world’s largest island have the same name: Grønland, “green land”. This one is a few million times smaller, but it does have a metro station.',
      more: `The big Greenland got its name from Erik the Red, a Norse outlaw who settled there around 985. The story goes that he chose a pleasant name to make people want to come. This one was probably just green: grassy flats by the water, near the mouth of the river.

The big one was once under the Norwegian crown. When [Norway and Denmark](union) parted in 1814, Denmark kept it.`,
      source: 'https://en.wikipedia.org/wiki/Gr%C3%B8nland,_Oslo',
    },
    cows: {
      name: 'Kutørjet',
      icon: '🐄',
      difficulty: 'easy',
      clue: 'There is a proper queue at the bus stop. Not everybody in it has a ticket.',
      fact: 'Grønlands torg was laid out in the 1860s as Oslo’s cattle market, and locals called it Kutørjet, “the cow square”. The meat trade ended in 1974. Then the buses moved in, and passengers waited where the cows used to.',
      more: `Sixty property owners asked the city for the square, because the crowded trade by the bridge needed some order. Farmers walked their animals to town and sold them here. The market was at its busiest in the 1890s.

The city’s big bus terminal is still next door. Almost nothing is left of the old square itself.`,
      source: 'https://lokalhistoriewiki.no/wiki/Gr%C3%B8nlands_torg',
    },
    iftar: {
      name: 'Dinner at a quarter to eleven',
      icon: '🌙',
      difficulty: 'medium',
      clue: 'The table in the park is laid, but nobody has touched the dates. They are waiting for somebody very slow.',
      fact: 'In the month of Ramadan, many Muslims eat and drink nothing from dawn to sunset. When it falls in June, the Oslo sun takes its time: it goes down around a quarter to eleven at night. Then comes iftar, the evening meal.',
      more: `Many begin with a date and a glass of water, as the Prophet Muhammad is said to have done. After that comes everything else, and it tastes best with family, friends and neighbours. The month ends with the feast of Eid.

Ramadan follows the moon, so it moves about eleven days earlier each year. In 2016 it fell in June. When it comes round to late December, the Oslo sun sets soon after three in the afternoon, and dinner is early.

North of the [Arctic Circle](arcticcircle) the summer sun does not set at all. Some there follow the clock in Mecca instead.`,
      source: 'https://www.arabnews.com/node/1492966/world',
    },
    teddys: {
      name: 'A small piece of America',
      icon: '🥤',
      difficulty: 'medium',
      clue: 'West of the river there is a bar with a red sign. It has been 1958 in there for quite a while.',
      fact: 'Teddy’s Softbar opened in 1958, when a sailor came home from the USA with an idea. No alcohol, but milkshakes, soft ice cream and hot dogs, and from the next year a jukebox. Nobody has seen a reason to change the furniture since.',
      more: `The sailor was Bjørn Elvebredd. In the Norway of the 1950s a bar for young people, with high stools and rock’n’roll, was something brand new.

The counter, the sofas and the brass lamps are still there, and so is a jukebox from 1960. One thing did change: since 1985 you can have a beer with your hot dog.`,
      source: 'https://lokalhistoriewiki.no/wiki/Teddy%27s_softbar',
    },
  },
  sights: {
    asylet: {
      name: 'Asylet',
      icon: '🧸',
      fact: 'The name means “the asylum”, but the inmates were very small. From 1839 this old merchant’s house was a “barneasyl”, a day nursery for poor children while their parents were at work. Now it is a pub.',
      more: `The house is from around 1740, built of logs and timber frames, and it has been protected since 1967. Around it the city has been torn down and rebuilt more than once.

The first such nursery in Norway opened in Trondheim in 1837. The idea was to let mothers earn a wage, and to keep the little ones off the streets.

Today nearly all Norwegian children go to nursery, called “barnehage”, from the age of one or two. They are outdoors in all weathers, and nobody uses the word asylum.`,
      source: 'https://lokalhistoriewiki.no/wiki/Gr%C3%B8nland_28',
    },
    mosaic: {
      name: 'Oslo Spektrum',
      icon: '🧱',
      fact: 'The arena Oslo Spektrum wears a picture. Nearly 400,000 glazed bricks and tiles form a mosaic around the walls, built from fragments of prints by the artist [Rolf Nesch](nesch).',
      more: `The hall opened in December 1990 with an ice hockey match, and had its first concert a week later. Room for about 9,700 seated fans made it the place for the big names.

In 1996 the whole Eurovision Song Contest moved in, with Morten Harket, the singer of a-ha, as one of the hosts. Ireland won, for the seventh time.

As of 2026 the arena is being rebuilt and made bigger. The work began in 2025, and should be finished in 2028.`,
      source: 'https://oslobyleksikon.no/side/Oslo_Spektrum',
    },
    mosque: {
      name: 'Central Jam-e-Mosque',
      icon: '🕌',
      fact: 'The Central Jam-e-Mosque opened in 1995 as the first purpose-built mosque in Norway. Its walls are covered in tiles from Iran and Spain.',
      more: `It was built by a congregation started by immigrants from Pakistan. The inside is covered with patterns and writing instead of pictures, because Islamic art avoids showing God or the prophets.

Islam is the second largest religion in Norway after Christianity, and visitors are welcome outside prayer times.`,
      source: 'https://www.visitoslo.com/attraction/central-jam-e-mosque',
    },
    lompa: {
      name: 'Olympen, known as Lompa',
      icon: '🌭',
      fact: 'The beer hall Olympen, open since the 1890s, is known to everyone as Lompa. A “lompe” is a soft potato flatbread, and the proper coat for a Norwegian hot dog.',
      more: `The food halls and beer halls here were for the workers and the farmers who came to sell their goods at the market. Olympen, “the Olympus”, was the grandest, with big paintings of the city on the walls. A fine name asks for a nickname, and “Lompa” stuck.

To make lompe, mash cold boiled potatoes with a little flour and salt, roll it thin and bake it on a dry pan.`,
      source: 'https://lokalhistoriewiki.no/wiki/Olympen_restaurant',
    },
    plaza: {
      name: 'The Plaza',
      icon: '🏨',
      fact: 'At 117 metres this hotel has towered over Oslo since 1990. Norwegians are not used to tall buildings: many felt it was far too much.',
      more: `As of 2026 it is still the tallest building in Oslo. Before it came, this area, Vaterland, was a crowded quarter of small wooden houses, workshops and bars. Nearly all of it was torn down for roads and offices.

A glass lift runs up the outside to the bar on the 34th floor, with a view over the city, the fjord and the forest. The sauna is up there too, and the swimming pool is one floor higher. [King Olav V](olav5) opened it all in March 1990.`,
      source: 'https://en.wikipedia.org/wiki/Radisson_Blu_Plaza_Hotel,_Oslo',
      at: [-10.4, -2.4, 6],
      size: [2, 1.8],
    },
    prison: {
      name: 'Botsfengselet',
      icon: '🔒',
      fact: 'A prison from 1851 to 2017. “Bot” means penance: prisoners were meant to sit alone, think, and become better people. They knocked on the walls for company.',
      more: `The idea came from Philadelphia. Every prisoner had a cell to himself, and was not allowed to speak to or even see the others. It was meant as a humane reform, but being alone for years made many of them ill.

Some knocked messages through the walls. So the guards wore soft socks, to creep up without a sound and catch them at it. After a strict director left in 1892, the prisoners were little by little allowed to work and spend time together.

Norway later went the other way. The maximum sentence is normally 21 years, and prisons try to be as much like ordinary life as possible, since nearly everybody will one day be somebody’s neighbour.`,
      source: 'https://snl.no/Botsfengselet',
      at: [9.75, 4.95, 2.2],
      size: [2.2, 4],
    },
    arrival: {
      name: 'A place to arrive',
      icon: '🧳',
      fact: 'Grønland has always been where newcomers start: first farmers from the valleys, then Swedes looking for work, and since the 1970s people from all over the world.',
      more: `It lay just outside the old city, on the road to the east, where rooms were cheap and nobody asked too many questions.

Many of the first from Pakistan came from around the town of Kharian. It lies on the old main road between Lahore and Islamabad.

Along the street you can now have Somali, Pakistani, Turkish and Kurdish food within a hundred metres.

The area is also changing. New flats are expensive, and some worry that there will soon be no room for the next to arrive.`,
      source: 'https://en.wikipedia.org/wiki/Gr%C3%B8nland,_Oslo',
      at: [-5.7, -3.4, 1.4],
      size: [3.3, 1.4],
    },
  },
  topics: {
    nesch: {
      name: 'Rolf Nesch',
      when: 'Artist, 1893–1975',
      text: 'A German printmaker who left for Norway when the Nazis took power in 1933, and stayed for the rest of his life. He soldered and laid bits of metal and wire onto his printing plates, so that the pictures came out with real bumps in the paper. Another newcomer who left his mark on the city.',
      source: 'https://en.wikipedia.org/wiki/Rolf_Nesch',
    },
    olsen: {
      name: 'The Olsen Gang',
      when: 'Film comedies, 1969–1999',
      text: 'Three hopeless thieves: Egon, who has the plans, Benny, who drives, and Kjell, who is nervous. The films began in Denmark, and Norway made 14 of its own. Nearly every one begins with Egon leaving prison and ends with him going back, and in between everything goes wrong by the second.',
      source: 'https://en.wikipedia.org/wiki/Olsenbanden',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Stockholm',
  kind: 'city',
  tagline: 'Fourteen islands between a lake and the sea, one June evening when it will not get dark. A warship went out from here once. It came back 333 years later.',
  coords: [59.326, 18.07],
  sights: {
    vasa: {
      name: 'The ship that came back',
      at: [9.35, -2.55, 1.75],
      icon: '⛵',
      fact: 'The Vasa was a warship, built to be the finest in the [Baltic](baltic). On her first day out, 10 August 1628, a breath of wind tipped her over. She had sailed 1,300 metres. She stood on the bottom for 333 years, and now has a museum. Some 98 per cent of her is the real thing.',
      more: `She was 69 metres long, with 64 guns and hundreds of painted figures, and far too heavy at the top. This was known. While she lay by the palace, thirty sailors were told to run from one side of the deck to the other, all together. After three times the ship swung so badly that the admiral stopped them. The king was away at war, and wanted her at sea. Nobody cared to write and tell him.

She let the first gust go by, and leaned over at the second. Water came in through the gun ports, which were open for a salute, and she went down close to the shore with the whole town watching. About thirty people died. An inquiry was held, and found that it was nobody’s fault.

The Baltic is cold and only a little salt, and the worm that eats old ships does not like it here. So when a man called Anders Fransén went looking for her in the 1950s, she was still standing there. Divers dug tunnels under her for the cables, and on 24 April 1961 she came up into the light.`,
      source: 'https://en.wikipedia.org/wiki/Vasa_(ship)',
    },
    cityhall: {
      name: 'The Blue Hall is red',
      icon: '👑',
      fact: 'This is the City Hall, with the three crowns of Sweden on top. Every December 1,300 people have the Nobel dinner in its Blue Hall. It is red. It was to be painted blue, until the architect saw the bricks and could not bring himself to do it. The name stayed.',
      more: `The architect was called Ragnar Östberg, and changing his mind was how he worked. The house was finished in 1923, after twelve years, with about eight million bricks. The tower is 106 metres high, and an organ with more than 10,000 pipes sits up in the walls of the hall.

The first Nobel dinner, in 1901, was a small affair in a hotel: 113 guests, all of them men. Now there are some 1,300, and about 210 waiters. From 1976 until the late 1990s the pudding was always ice cream, carried in on a grand parade. All of Sweden watched it on television, with something from the freezer.

After dinner they dance upstairs in the Golden Hall. That one really is gold.`,
      source: 'https://en.wikipedia.org/wiki/Stockholm_City_Hall',
    },
    palace: {
      name: 'You are the dancing king',
      icon: '💂',
      fact: 'The guard has stood outside the Royal Palace since 1523, and a new one marches in every day, with music. When King Carl XVI Gustaf turned 70 in 2016, the army band stood in front of him in perfect lines and played “Dancing Queen”.',
      more: `It was the right song. ABBA sang it at the Royal Opera, just across the water, on 18 June 1976, at a big show in front of the king and Silvia Sommerlath. They were getting married the next day. It was the first time the song was heard live in Sweden, and she became a queen in the morning.

The palace has 1,430 rooms, and only 660 of them have a window. The old castle, called Three Crowns, burnt down in 1697, and it took until 1754 before a king and queen could move into the new one.

The guards may not talk to you, and they may not laugh. Whether they may tap a foot is not written down anywhere, as far as we know.`,
      source: 'https://en.wikipedia.org/wiki/Royal_Guards_(Sweden)',
    },
    metro: {
      name: 'The longest art gallery in the world',
      icon: '🚇',
      fact: 'Under Sergels torg is a cave where all the metro lines meet. In 1975 the artist Per Olof Ultvedt painted it white and blue: big calm leaves, for people in a hurry. The figures on the walls are the workers who built it.',
      more: `He put them there so that somebody would remember them. They are still at it, with their ladders and drills, while half the town runs past below to catch the red line.

Art should be where people are, and not only where it is quiet. By now more than 90 of the 100 stations have some, by more than 150 artists, and it is often called the longest art gallery in the world. In the deep stations the rock was left as it was and painted, so you wait for your train in a cave: a red one with a forest at Solna centrum, one with a rainbow at Stadion.

The ticket to the gallery is a metro ticket. It is over a hundred kilometres long, and the seats move.`,
      source: 'https://sv.wikipedia.org/wiki/T-Centralen',
    },
    globen: {
      name: 'The sun is a sports hall',
      icon: '☀️',
      fact: 'Globen is an arena for ice hockey and concerts, and one of the biggest round buildings on Earth. It is also the Sun. All the planets are out there too, in the right size and at the right distance: the Earth is 65 centimetres across, and 7.6 kilometres away.',
      more: `This is the Sweden Solar System, the biggest model of its kind in the world, on a scale of one to twenty million. Two professors in Stockholm began it, and it is still growing.

Mercury is by the City Museum, 25 centimetres across. Mars is in a shopping centre. Jupiter, more than seven metres of it, belongs to a hotel at Arlanda airport. Neptune shines blue by a river in Söderhamn. Then comes a long stretch of nothing much, as there should be, and in Delsbo, 300 kilometres from here, stands Pluto. It is twelve centimetres wide. Whether it is a planet is somebody else’s problem.

The edge of it all, where the wind from the Sun slows down, is in Kiruna, north of the Arctic Circle and 950 kilometres from here. Bring a sandwich.`,
      source: 'https://en.wikipedia.org/wiki/Sweden_Solar_System',
    },
    skansen: {
      name: 'A country in 150 pieces',
      icon: '🐻',
      fact: 'Skansen is Sweden on one hill: about 150 old houses, taken apart in every corner of the country and put up again here. Artur Hazelius opened it in 1891, as one of the first open-air museums in the world. Then he added bears.',
      more: `Hazelius was a teacher who loved to walk in the country. In the summer of 1872, on a journey through Dalarna, he saw that it was changing: factories came, the old clothes and tools went. He began to collect what was left, and did not stop until he had whole farms. The wooden church from Seglora came in 1918.

He had no money, but he was very good at asking for it. The houses were bought all over the country and shipped here piece by piece, and one came from Norway. Many open-air museums since then are called a “skansen”, also in countries where nobody knows what the word means. It is a small fort, and there was one on this hill.

The bears, wolves and elk are Nordic too. They did not have to be put together.`,
      source: 'https://en.wikipedia.org/wiki/Skansen',
    },
    lift: {
      name: 'Five öre up, three öre down',
      icon: '🛗',
      fact: 'Söder stands on a cliff, and the rest of town does not. In 1883 a lift was put up at Slussen, for people who were tired of stairs. It ran on steam. Going up cost five öre and going down three, since going down you can almost manage by yourself.',
      more: `It is called Katarinahissen. It was built by an engineer called Knut Lindmark. In the first month some 1,500 people used it every day, and they probably said the same as people say in lifts now. In 1915 it went over to electricity.

The one you see is from 1936, when the whole square was built again to make room for cars. The black tower is new, and the idea is the same: up, and over a footbridge to the top of the cliff. The view has always been the real reason to pay.

Slussen means “the lock”. This is where the lake becomes the sea. The lake is usually the higher one, by less than a metre, so nobody has suggested a lift.`,
      source: 'https://en.wikipedia.org/wiki/Katarina_Elevator',
    },
  },
  secrets: {
    salmon: {
      name: 'Back at my desk by one',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'By the bridge to the palace somebody is having a lunch break. There is a rod next to the briefcase.',
      fact: 'The water between the palace and the Opera is called Norrström. It is a proper salmon river, in the middle of a capital, and anybody may try, for nothing. In the year 2000 somebody pulled out one of nearly 22 kilos.',
      more: `All the water of [Lake Mälaren](malaren) goes out to the sea here, in a hurry. About thirty kinds of fish have been seen in it. Hundreds of salmon and sea trout are caught every year, mostly by people with their backs to the government, whose windows look out on the same water.

It was not always like that. When the town grew and all its dirt went into the water, the fish had enough and left. Then the sewage works came, and since the 1970s young salmon have been let out here every year. They swim off to the [Baltic](baltic), grow large, and come home to the only river they know. It has traffic lights.

It is clean enough for people as well. A few minutes from here they jump in by the City Hall.`,
      source: 'https://sv.wikipedia.org/wiki/Norrstr%C3%B6m',
    },
    jarnpojken: {
      name: 'The boy who looks at the moon',
      icon: '🌙',
      difficulty: 'hidden',
      clue: 'In a yard behind a church in the old town sits a boy who is not as tall as your hand is long. Somebody has been knitting.',
      fact: 'Järnpojken, “the iron boy”, is 15 centimetres tall and the smallest public monument in Sweden. He sits behind the Finnish Church with his arms round his knees, and looks at the moon. In winter somebody always knits him a hat and a scarf.',
      more: `Nobody seems to know who. The hats come and go, and he is never cold for long.

The sculptor was Liss Eriksson, and the boy has sat here since 1967. His real name is “Boy looking at the moon”. The city is light all June and grey for much of November, so he has to be patient.

People give him coins, sweets, and small things from other countries. It is said to bring luck to pat him on the head, and after all these years his head is quite shiny. Most visitors walk past the gate to look at the palace, which is on the other side of the street, and has 1,430 rooms. He has a small yard and the sky. He does not seem to mind.`,
      source: 'https://sv.wikipedia.org/wiki/J%C3%A4rnpojke',
    },
    telephone: {
      name: 'Please hold the line. All 5,500 of them',
      icon: '☎️',
      difficulty: 'medium',
      clue: 'Between the station and the King’s Garden there is something on a roof that is not on any map of today. The birds remember it.',
      fact: 'When Stockholm got telephones, every one of them had a wire of its own through the air. In 1887 they all met in an iron tower on the roof of the exchange here: 5,500 lines, 5,000 kilometres of wire. There was some talk about the view.',
      more: `People and newspapers found the tower ugly. One could now say so on the telephone. The company held a competition to make it prettier, and it was won by somebody who worked at the company. The tower got four turrets on its corners, with flags.

It did not have long. The wires were moved into cables under the ground, and by about 1913 the tower had nothing left to do. By then people had got used to it, and it stayed for another forty years. In 1939 a department store, NK, hung a turning clock in it, more than seven metres across.

In 1952 there was a fire in the house below, and the next year the tower was taken down. The clock is still going round. It moved to the roof of NK, a few streets from here: green on one side and red on the other.`,
      source: 'https://sv.wikipedia.org/wiki/Telefontornet',
    },
  },
})

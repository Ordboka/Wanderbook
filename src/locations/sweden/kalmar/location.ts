import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Kalmar',
  kind: 'area',
  tagline: 'Forest, a sound, and then Öland: a long flat island with hundreds of windmills. It is the first week of October, and the pumpkins are out.',
  coords: [57.2, 16.0],
  sights: {
    castle: {
      name: 'Kalmar Castle, and one king for three',
      icon: '🏰',
      fact: 'In June 1397 a boy of about 15 was crowned here as king of Denmark, Norway and Sweden, all at once. His great-aunt [Margareta](margareta) had arranged it. The agreement was to carry 17 seals. Ten were put on, and nobody is quite sure whether it ever counted.',
      more: `The castle grew around a round watchtower from the 1100s. Kalmar was close to the Danish border then, so whoever held this place held the way into Sweden. The towers and the domes got their looks in the 1500s, when kings wanted something more elegant.

The boy was Erik, from [Pomerania](pomerania) on the other side of the Baltic. He got the crown, and his great-aunt kept the power until she died in 1412.

The paper from that summer is still here to argue about. Important treaties were written on parchment, and this one is on ordinary paper, with spelling mistakes in it. Was it a draft? A copy to take home? Historians have not agreed. The union itself did not wait for them: on and off, it lasted until 1523.`,
      source: 'https://snl.no/Kalmarunionen',
    },
    mills: {
      name: 'The mills of Öland',
      icon: '🌾',
      fact: 'When the wind changes on Öland, you turn the mill. The whole house sits on one thick post, and the farmer walks it round by a long beam at the back. Around 1850 the island had some 2,000 of them. A priest wrote that every farmer had two: one for wheat, one for rye.',
      more: `These are post mills, a very old model. Sweden has had them since around 1300. There was hardly any running water on the island to drive a wheel, but there was always wind.

In the parish of Vickleby alone there were 77. Another priest said the oak forest there had been used up to build them, so that you now saw mills in a row instead of trees.

Bigger mills took over around 1900, then steam, and then the farmer’s own tractor. When the island’s mill society counted a while ago, 351 were left. Most stand in rows beside the road, as they do here at Lerkaka.`,
      source: 'https://alltpaoland.se/en/articles/vaderkvarnar/',
    },
    birds: {
      name: 'Långe Jan, and the millionth bird',
      icon: '🐦',
      fact: 'Tall John is Sweden’s highest lighthouse, 42 metres, on the last bit of Öland. Birds going south gather here before they cross the sea, and get a numbered ring on the leg. At 14.40 on 28 September 2007 it was a robin’s turn. It was number one million.',
      more: `The bird station has been in the old lighthouse garden since 1946. The birds fly into soft nets, somebody notes how old they are and in what shape, and a moment later they are on their way again. Around 25,000 a year get a ring.

Each ring has a number of its own. When somebody else catches the bird, or finds it, the number tells where it has been. More than 14,000 have been reported, and that is how people know where the birds of Scandinavia spend the winter.

The lighthouse was first lit on 1 November 1785, with an open fire on top. It was built with stone from an old chapel, probably by Russian prisoners of war.`,
      source: 'https://sv.wikipedia.org/wiki/Ottenby_f%C3%A5gelstation',
    },
  },
  secrets: {
    stone: {
      name: 'Sorry about the stone',
      icon: '🪨',
      difficulty: 'easy',
      clue: 'A bare round island, alone in the sound. Leave it as you found it.',
      fact: 'Take a stone from the island of Blå Jungfrun and bad luck follows you until it is back. So they say, and every year the town of Oskarshamn gets stones in return from visitors who would rather not risk it. The town makes sure they go home.',
      more: `The name means the Blue Maiden. It is a dome of granite 86 metres high, with caves, trees that are hundreds of years old, and a labyrinth laid out in stones. Since 1926 it has been a national park, so taking stones is not a good idea in any case.

Sailors kept away, and did not like to say what the place was really called. According to an old belief, all the witches fly here on the Thursday before Easter for a party. In 1741 the botanist [Carl Linnaeus](linnaeus) came to look. He met no witches, but he thought it one of the most dreadful places in the world.

At Easter, Swedish children still dress up as witches and go from door to door for sweets.`,
      source: 'https://www.visitsmaland.se/en/discover/bla-jungfrun/',
    },
    thermo: {
      name: 'A village that is proud of its weather',
      icon: '🌡️',
      difficulty: 'easy',
      clue: 'There is a roundabout in the forest where you never have to ask how warm it is.',
      fact: 'Målilla has 1,400 people and a thermometer 15 metres high. On 29 June 1947 it was 38 °C here, which is still a Swedish record. It has also been −33.8. Soon after the thermometer was put up in 2000, somebody drove into it and it needed a new bulb.',
      more: `Målilla shares the record with Ultuna near Uppsala, which had 38 °C in 1933. Nowhere in Sweden has been warmer since, although Målilla itself came close in July 2022, with 37.2.

It is the cold nights that go with the hot days that make the place special, and it is known as the temperature capital of Sweden.`,
      source: 'https://en.wikipedia.org/wiki/M%C3%A5lilla',
    },
    carver: {
      name: 'The man in galoshes',
      icon: '🪵',
      difficulty: 'medium',
      clue: 'Outside a shed in Oskarshamn somebody is whittling. His neighbours would like to know what is so funny.',
      fact: 'Axel Petersson carved the farmers around him in rough, crooked wood, and sold them for 25 öre each. He always wore galoshes, rubber overshoes, because he was sure they would save him from lightning. At 40 he was suddenly famous, from Stockholm to New York.',
      more: `He is known as Döderhultarn, the man from Döderhult, which is the parish where he was born in 1868. School went badly. His mother tried to send him to America, but he got no further than Malmö, where he gambled the ticket money away.

He used alder wood, because he thought it had the right colour for a farmer. A few cuts were enough for a sore back, a new hat or somebody being pleased with himself. “My old men were no good unless I cut them roughly,” he said.

In 1909 a magazine editor in Stockholm bought two boxes of figures and showed them. Two years later there was a museum in Oskarshamn, and it is still there.`,
      source: 'https://sv.wikipedia.org/wiki/D%C3%B6derhultarn',
    },
  },
  topics: {
    margareta: {
      name: 'Margareta',
      when: 'Queen, 1353–1412',
      text: 'A Danish princess who married the king of Norway, and ended up ruling Denmark, Norway and Sweden. Her only son died young. So she adopted her sister’s grandson, had him made king of all three countries, and went on ruling them herself.',
      source: 'https://en.wikipedia.org/wiki/Margaret_I_of_Denmark',
    },
    pomerania: {
      name: 'Pomerania',
      text: 'The land along the south coast of the Baltic Sea. Today most of it is in Poland, and a part is in Germany.',
      source: 'https://en.wikipedia.org/wiki/Pomerania',
    },
    linnaeus: {
      name: 'Carl Linnaeus',
      when: 'Botanist, 1707–1778',
      text: 'The Swede who gave plants and animals the two-part Latin names that everybody still uses. He travelled through Sweden on horseback and wrote down whatever he saw, and he did not hide what he thought of it.',
      source: 'https://en.wikipedia.org/wiki/Carl_Linnaeus',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Nordfjord',
  kind: 'area',
  tagline: 'Surf at one end, a glacier at the other, and about 110 kilometres of fjord, horses and weather in between.',
  coords: [61.87, 6.6],
  secrets: {
    horse: {
      name: 'A trim for spring',
      icon: '🐴',
      difficulty: 'easy',
      clue: 'In a ring by the town at the middle of the fjord somebody small and cream-coloured has an appointment with a pair of scissors.',
      fact: 'The mane of a fjord horse is pale on the outside and dark in the middle. People cut it short, so that it stands straight up, and then trim the pale hair a little lower. That way the dark stripe shows.',
      more: `Left alone, the mane grows long and flops over like any other. Cut in a curve it is easier to comb, and shows off a strong neck. The stripe itself is no fashion. It runs on along the back and all the way down the tail, as it does on wild horses in Mongolia.

Fjord horses are small, strong and hard to upset. They pulled ploughs, hay and guests around western Norway for centuries, on slopes where a tractor would think twice.

Nordfjordeid is their capital. Horse shows have been held here since 1886, and on the first weekend of May people come from many countries to see the stallions judged. Nearly every fjord horse alive descends from one of them: [Njål](njal).`,
      source: 'https://en.wikipedia.org/wiki/Fjord_horse',
    },
    bridge: {
      name: 'The bridge that sings',
      icon: '🎵',
      difficulty: 'medium',
      clue: 'A long bridge on tall legs leads to a fishing town by the sea. On a windy day, stop and listen. A choir would kill for it.',
      fact: 'When the wind comes from one particular direction, the bridge to Måløy sings. The note is a C, people say, the one in the middle of a piano. At other times it is just a very good bridge.',
      more: `It is 1,224 metres long, runs in 34 spans, and was the great event of 1973, when the island got a road to the rest of the country. King Olav was to open it officially in July 1974. He came a day late, because the royal yacht had met bad weather outside.

It is built for a wind of 75 metres per second, which is far more than a hurricane needs. Cars are not. Boards at both ends show how hard it blows, and in the worst storms the bridge is closed and Måløy is an island again.`,
      source: 'https://no.wikipedia.org/wiki/M%C3%A5l%C3%B8ybrua',
    },
    mushroom: {
      name: 'Slow sculpture',
      icon: '🍄',
      difficulty: 'medium',
      clue: 'On the outermost shore stands a mushroom that nobody should try to eat. The artist is still working on it.',
      fact: 'Kannesteinen is a rock about three metres high with a very thin foot. No one carved it. For thousands of years the sea has thrown sand and pebbles at it from all sides, and it wears away most where the waves reach.',
      more: `For generations it was a thing children climbed on and everybody else walked past. Then came the cameras. Now people drive a long way to see it, and it is protected by law.

The sea has not signed the agreement. One day, probably long after us, the foot will be too thin. Best to look now, and to leave the climbing to the gulls.`,
      source: 'https://www.fjords.com/en/western-norwegian-fjords/fjord-guide/nordfjord/kannesteinen',
    },
    deep: {
      name: 'Room for a tower',
      icon: '🎣',
      difficulty: 'medium',
      clue: 'A man in a small boat has been letting out line since breakfast. It is a big lake, but how deep can it be?',
      fact: 'Hornindalsvatnet is 514 metres deep, the deepest lake in Europe. You could sink the Eiffel Tower in it, and still have more than 180 metres of water above the tip. Paris has not been asked.',
      more: `The surface lies 53 metres above the sea, so the bottom is about 460 metres below it. A glacier dug the hole, just as it dug the fjord. The only difference is that here the ice left a doorstep of gravel and rock, and the sea never came in.

In 2006 people sent a small robot down to have a look. At the bottom it met a little white fish, which may be a kind of [char](char) that nobody had described before. It did not seem impressed.`,
      source: 'https://en.wikipedia.org/wiki/Hornindalsvatnet',
    },
    light: {
      name: 'A light over the island',
      icon: '✨',
      difficulty: 'hidden',
      clue: 'On a small green island off Selje there is a tower with no church. Two farmers rowed past late one evening, and stopped.',
      fact: 'About a thousand years ago, they say, two farmers saw a strange light above the island of Selja. The king had people dig there, and they found [Sunniva](sunniva), an Irish princess. She became the saint of western Norway.',
      more: `Monks came around the year 1100 and built a monastery below the cave. For a while Selja was one of the holiest places in the country. In 1170 Sunniva was moved to the new cathedral in Bergen, and many of the pilgrims followed her.

The tower still stands, and you can climb it. The boat from Selje takes about 15 minutes. Old steps lead up to the cave, past a spring that people used to drink from to get well.`,
      source: 'https://en.wikipedia.org/wiki/Sunniva',
    },
    lodalen: {
      name: 'The boat in the wood',
      icon: '🕯️',
      difficulty: 'hidden',
      clue: 'High above the shore of the green lake, among birches, lies something made of iron. It did not sail there.',
      fact: 'In January 1905 a piece of the mountain fell into Lovatnet, and the wave took two villages. It carried the tourist boat Lodalen about 300 metres inland. In 1936 it happened again, and the wreck was moved further still.',
      more: `61 people died the first time and 74 the second. The wave of 1936 reached more than 70 metres up the hillsides. Nobody had imagined that a calm lake could do such a thing, least of all twice.

After 1905 those who were left had built their houses again, a little higher. After 1936 most moved away for good.

Norway has learnt from it. Today mountains like this are watched day and night with radar and instruments. By the lake there are memorial stones with the names, and in summer the boat to the end of the lake goes quietly past.`,
      source: 'https://en.wikipedia.org/wiki/Lovatnet',
    },
  },
  sights: {
    skylift: {
      name: 'Loen Skylift',
      icon: '🚡',
      fact: 'A cable car from the edge of the fjord to the top of Hoven, 1,011 metres up, in about five minutes. At its steepest the wire climbs at 60 degrees. [Queen Sonja](sonja), who likes a mountain, opened it in May 2017.',
      more: `At one point the car hangs 170 metres above the ground, which is when people stop talking. At the top there are paths, a restaurant, and a view of fjord, glacier and three valleys.

You can also climb up. The [via ferrata](ferrata) follows the steep side of the mountain on iron steps, and crosses a gorge on a footbridge 120 metres long and about as wide as a person. Afterwards the cable car down feels like sitting in a sofa.`,
      source: 'https://en.wikipedia.org/wiki/Loen_Skylift',
    },
    briksdal: {
      name: 'Briksdalsbreen',
      icon: '🧊',
      fact: 'In the 1990s glaciers were shrinking nearly everywhere. This one grew. In thirty years it had moved 465 metres forward and covered its own lake. Then it turned round, and by 2007 it stood on dry land behind the water.',
      more: `It is an arm of Jostedalsbreen, the biggest glacier on the European mainland. The reason for the show was snow: mild, wet winters by the sea piled up more of it than the summers could melt, and all that weight pushed the ice down the valley. It got warmer, and the pushing stopped.

You see less ice than your parents did, but the walk is still a fine one, past a waterfall that showers everybody equally. For about a hundred years local farmers drove visitors up with horse and cart. Since 2004 they have used small open vehicles, known as troll cars.`,
      source: 'https://en.wikipedia.org/wiki/Briksdalsbreen',
    },
    lovatnet: {
      name: 'Lovatnet, the green lake',
      icon: '🟢',
      fact: 'Nobody has added anything to this water, except the glacier. The ice grinds rock into dust as fine as flour, and the streams carry it down. It floats in the lake and scatters the light, and so the lake turns green in summer.',
      more: `The colour is strongest in warm weather, when the ice melts fastest, and fades in winter, when the mill is closed.

The lake is 11 kilometres long, with mountains of well over 1,500 metres straight up from the shore. A small boat takes passengers to the far end, where an arm of the glacier called Kjenndalsbreen looks down.

It has a hard story as well. Twice in the last century a part of the mountain came down here. A trace of it lies in the wood above the shore.`,
      source: 'https://en.wikipedia.org/wiki/Rock_flour',
    },
    krakenes: {
      name: 'Kråkenes lighthouse',
      icon: '🌬️',
      fact: 'In January 2016 the wind at Kråkenes blew at 48.9 metres per second, on average, for ten minutes. That was a Norwegian record at the time. It is 176 kilometres an hour, and you can rent a bed here.',
      more: `The lighthouse has stood on this cliff since 1906. The light looks after itself now, so the rooms are let to guests, and one of them is called the storm suite. Some people book it in summer and hope for sun. Others watch the forecast all winter, and are delighted when it is terrible.

A hurricane begins at 32.7 metres per second. The record was beaten in 2024, on a mountain further north, during a storm called Ingunn. The name Kråkenes means “crow headland”. The crows walk.`,
      source: 'https://www.smhi.se/blogg/blogg/2024-02-08-ingunn-gav-nytt-svenskt-och-norskt-vindrekord',
    },
    hoddevik: {
      name: 'Hoddevik, surf village',
      icon: '🏄',
      fact: 'Hoddevik has about 14 inhabitants, a white beach between two mountains, and waves straight from the open Atlantic. On a good day there are more people in the water than in the village.',
      more: `It lies at the end of a narrow road on Stadlandet, the headland where the [North Sea](northsea) meets the [Norwegian Sea](norwegiansea). That makes it one of the roughest corners of the coast, which is bad news for ships and very good news for surfers.

They come all year, from many countries, in thick rubber suits with gloves and hood. The water is six or seven degrees in winter. The mountains on both sides keep the wind out, so the waves arrive smooth. There is a surf hostel now, and lessons for those who have never tried. The sheep on the slopes have the best view of both.`,
      source: 'https://en.wikipedia.org/wiki/Hoddevika',
    },
    sagastad: {
      name: 'Sagastad and the burnt ship',
      icon: '🔥',
      fact: 'Around the year 870 a king was sent off here with the largest Viking ship ever found in Norway. They set fire to it. In 1874 only ash, 7,000 nails and rivets and 44 shield bosses were left. This is what it looked like.',
      more: `The nails were enough. From their size and number people could work out a ship about 30 metres long and six wide, with 24 pairs of oars. The [Myklebust ship](myklebust) was then built again, by hand, and launched in 2019.

It lives in a hall on the shore, and the hall has a slipway. For special days the doors are opened, a crowd takes hold of the ropes, and the ship slides out into the fjord with people from the town at the oars. They get better every time.`,
      source: 'https://en.wikipedia.org/wiki/Myklebust_Ship',
    },
  },
  topics: {
    njal: {
      name: 'Njål',
      when: 'Stallion, born 1891',
      text: 'Around 1900 people tried to make the fjord horse bigger by crossing it with a heavier breed from eastern Norway. The result pleased hardly anybody. In 1907 the breeders agreed to stop, and looked for a stallion of the old kind. They found Njål. He is an ancestor of practically all fjord horses today. Some have small brown spots on the head or body, as he did. They are called Njål marks.',
      source: 'https://en.wikipedia.org/wiki/Fjord_horse',
    },
    char: {
      name: 'Char',
      when: 'A fish that likes it cold',
      text: 'A relative of salmon and trout, found further north than any other freshwater fish. It came into Norwegian lakes as the ice melted, and was shut in there. In deep, dark lakes some became small and pale, and never come up. In others they are large, with a bright red belly, and very good fried in butter.',
      source: 'https://en.wikipedia.org/wiki/Arctic_char',
    },
    sunniva: {
      name: 'Saint Sunniva',
      when: 'Patron saint of western Norway',
      text: 'The legend says that she was an Irish king’s daughter who did not want to marry a heathen. She left with her people in ships and came to Selja. When armed men were sent after them, they hid in a cave and prayed, and the rocks closed the way in. Years later she was found there as if asleep. Her day is 8 July, and Sunniva is still a common name for girls in Norway.',
      source: 'https://en.wikipedia.org/wiki/Sunniva',
    },
    ferrata: {
      name: 'Via ferrata',
      when: '“Iron road”, from Italian',
      text: 'A climbing route with iron steps and a steel wire bolted to the rock. You wear a harness with two short ropes and clip them to the wire, one after the other, so that you are always attached. It lets people with ordinary arms go where only climbers used to go. The idea spread after the First World War, when soldiers had fitted out routes like this in the Alps.',
      source: 'https://en.wikipedia.org/wiki/Via_ferrata',
    },
    myklebust: {
      name: 'The Myklebust ship',
      when: 'Built, sailed and burnt in the 800s',
      text: 'It was found on the farm Myklebust in 1874. The dead man was probably a king of the Fjords, perhaps Audbjørn, whom the sagas mention. The two famous ships in Oslo, Gokstad and Oseberg, were found a few years later. They were whole, and the pile of nails in Nordfjord was forgotten. The Myklebust ship was bigger than both.',
      source: 'https://sagastad.no/en/the-myklebust-ship/',
    },
  },
})

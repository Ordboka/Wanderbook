import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Innlandet',
  kind: 'area',
  tagline: 'The only county in Norway without a coast. It makes do with the biggest lake, the highest mountains and more elk than anybody else.',
  coords: [61.263, 9.711],
  secrets: {
    racer: {
      name: 'Ready for the Grand Prix',
      icon: '🏎️',
      difficulty: 'easy',
      clue: 'In a quiet valley in the north somebody is warming up an engine. It has more pipes than it needs.',
      fact: 'This is Il Tempo Gigante, the racing car from a puppet film of 1975, The Pinchcliffe Grand Prix. It has sold about 5.5 million cinema tickets in Norway. There were only four million Norwegians when it opened.',
      more: `A bicycle repairman and inventor builds a racing car, together with a bird who fears nothing and a hedgehog who fears everything. His old assistant has stolen his best idea and got rich on it. They settle the matter on the track.

The figures come from Kjell Aukrust, who drew and wrote about the people of a village that does not exist. He grew up here in Alvdal, where a museum now shows his drawings. Ivo Caprino made the film, with puppets moved a tiny bit at a time.

Many Norwegians see it every Christmas, and can speak the lines before the puppets do.`,
      source: 'https://snl.no/Flåklypa_Grand_Prix',
    },
    firstcry: {
      name: 'The very first scream',
      icon: '👶',
      difficulty: 'medium',
      clue: 'East of the big lake a baby on a farm is not pleased with the world. He will find a use for that.',
      fact: '[Edvard Munch](munch), who painted The Scream, was born on a farm in Løten in December 1863. He was such a weak baby that he was baptised at home, in a hurry. He lived to be 80.',
      more: `His father was a doctor in the army. The family lived on the farm Engelaug, and moved to the capital the year after, when Edvard was still a baby. In spring he was baptised a second time, in the church, just to be sure.

Løten is proud of him all the same, and has a Munch centre. Most of what he painted he saw elsewhere.

Opinions differ on what the baby is screaming about here. It may be the weather.`,
      source: 'https://lokalhistoriewiki.no/wiki/Edvard_Munch',
    },
    crisps: {
      name: 'Gold from a potato field',
      icon: '🥔',
      difficulty: 'medium',
      clue: 'In the south a farmer is digging up potatoes, and has had an idea about them. Listen for the crunch.',
      fact: 'Norwegians call potato crisps “potetgull”: potato gold. It began as a brand. Thomas Stang, who ran the farm Maarud here at Disenå, had been to the United States. In 1936 he began to slice his potatoes very thin, and fry them.',
      more: `The factory still lies next to the farm, and has made crisps ever since.

Potatoes came late to Norway, in the 1700s, and many people were suspicious of them. Some priests spoke so warmly about potatoes from the pulpit that they were called potato priests. The soil and the summers here in the inland turned out to be just right.

Later the potato became food, flour and strong drink. There is a saying that somebody who can do a bit of everything is “like a potato”. It is meant as a compliment.`,
      source: 'https://en.wikipedia.org/wiki/Maarud',
    },
    morokulien: {
      name: 'A country called Fun',
      icon: '🤝',
      difficulty: 'medium',
      clue: 'In the far south-east corner two people are shaking hands across a line. Neither wants to let go first.',
      fact: 'On the border stands a monument from 1914 to a hundred years of peace between Norway and Sweden. In 1959 two radio hosts declared this spot a country of its own, Morokulien. “Moro” is Norwegian for fun, and “kul” is Swedish for the same.',
      more: `The country is six hectares large, half in each kingdom. In the information centre the border runs across the floor, and it took special permission from both governments to build the house on top of it. It has two postcodes.

In the cottage next door radio amateurs talk to the whole world. They have one call sign for Norway and one for Sweden, and have made more than two million contacts.

During the [Second World War](war) Norway was occupied and Sweden was not. Then this was one of the few places where a couple from either side could meet and marry.`,
      source: 'https://en.wikipedia.org/wiki/Morokulien',
    },
    idol: {
      name: 'What was inside the god',
      icon: '🐭',
      difficulty: 'hidden',
      clue: 'At Hundorp, in the long valley, there is a meeting about religion. One of those present is made of wood, and very well fed.',
      fact: 'In 1021 King [Olav](olav) came here to make people Christian. The farmers brought a big statue of Thor. “Look, there comes my god!” said the king, and pointed at the rising sun. Everybody turned. One of his men hit the statue, and out ran fat mice and snakes.',
      more: `The farmers had given Thor bread and meat every day. Now they saw who had been eating it. Gudbrand, the chief of the valley, is said to have thought it over and remarked that this god had not been much help to them. Then they were baptised.

So says the saga, which was written down two hundred years later by people on the king’s side. Historians do not know whether any of it happened, and similar stories are told in other countries.

But somebody important did live here. There are large burial mounds at Hundorp, and the valley is still called [Gudbrandsdalen](gudbrandsdalen), the valley of Gudbrand.`,
      source: 'https://en.wikipedia.org/wiki/Dale-Gudbrand',
    },
    dry: {
      name: 'It rains next door',
      icon: '☔',
      difficulty: 'medium',
      clue: 'In the far north-west a farmer is looking hopefully at a cloud. The cloud has other plans.',
      fact: 'Skjåk gets about 300 millimetres of rain a year, less than Madrid. The mountains in the west have caught it all: only 90 minutes away it rains six times as much. So farmers led meltwater down from the mountains, in ditches and wooden gutters.',
      more: `Wet air comes in from the Atlantic, has to climb over the mountains, and drops its rain on the way up. On this side the clouds are empty.

The ditches are hundreds of years old. In Skjåk alone some 300 kilometres of them are known, and some of the water travelled a very long way before it met a carrot. Everybody had a right to it at certain hours, day or night, and it was worth getting up for.

Today the fields have sprinklers. If you want to be fairly sure of sunshine in Norway, this is not a bad place to look for it.`,
      source: 'https://en.wikipedia.org/wiki/Climate_of_Norway',
    },
  },
  sights: {
    jutulhogget: {
      name: 'Jutulhogget',
      icon: '🪓',
      fact: 'A dry gorge, 2.4 kilometres long, with walls up to 240 metres high. The story says that a giant hacked it out with his axe, to steal the river from the next valley. Geologists say it was a flood, and that it took only a few days.',
      more: `The giant in Rendalen wanted the [Glomma](glomma), the longest river in Norway, for his own valley. He chopped at night, so that nobody should notice. The giant on the other side did notice, and stopped him just before he got through. That is why the river still runs where it does.

The other story is no calmer. At the end of the last ice age, about 10,400 years ago, melting ice had dammed up a lake here, four times the size of Mjøsa. When the ice gave way, more than a thousand times as much water as there is in the Glomma today came down the valley.

You can walk along the edge. Mind the last step.`,
      source: 'https://sciencenorway.no/geology/the-famous-jutulhogget-canyon-was-creted-by-a-megaflood/1864156',
    },
    bigelk: {
      name: 'The big elk',
      icon: '🫎',
      fact: 'Ten metres of polished steel, put up in 2015 to make tired drivers stop for a rest and think about real elk. It was the tallest in the world, until 2019. Then a town in Canada gave its own statue bigger antlers, and took the title back.',
      more: `The animal is called elg in Norwegian, elk in Britain and moose in North America. It is the same one, and it is just as surprised to see you.

The Canadian is called Mac and stands in a town with the fitting name of Moose Jaw. When the Norwegian one turned out to be about half a metre taller, two comedians started to collect money for new antlers. The two towns ended the quarrel with a treaty, known as the Moosarandum of Understanding.

Linda Bakke made the Norwegian elk. It was built in Beijing. Forest and sky are reflected in it, so from some angles the biggest elk in Europe is quite hard to see.`,
      source: 'https://en.wikipedia.org/wiki/The_Big_Elk',
    },
    rorosline: {
      name: 'The Røros railway',
      icon: '🚂',
      fact: 'The first railway between the capital and Trondheim was finished in 1877, and ran up this long, quiet valley. There are still no electric wires above it, so the trains run on diesel. Elk seem to regard the track as theirs.',
      more: `To save money the rails were laid closer together than usual, and the trains were small and slow. The line was made wider bit by bit, and that took until 1941.

By then the hurry was elsewhere. Since 1921 there has been another railway to Trondheim, over the mountain Dovrefjell, and most people take that one. This one still stops at small stations in the forest.

Trains and elk do meet, mostly in winter, when deep snow sends the elk down from the hills, and a cleared track is so much easier to walk on. The one here has time to finish its thought.`,
      source: 'https://en.wikipedia.org/wiki/R%C3%B8ros_Line',
    },
    sisterchurch: {
      name: 'The Sister Churches',
      icon: '🔔',
      fact: 'Two stone churches from the 1100s, side by side on a hill. Why two? The story says that they were built by two sisters who had fallen out, and would not sit in the same church. Historians have other ideas, but cannot prove them.',
      more: `The bigger one is St Nicholas’ Church, the smaller one St Mary’s. Perhaps the big one was for the whole district of [Hadeland](hadeland) and the small one for the parish. Perhaps there was a monastery.

The place is called Granavollen, and in the Middle Ages the road to the north passed right by. Pilgrims on their way to the grave of [Saint Olav](olav) walk past again today.

Both churches are still in use, and they are on the coat of arms of the municipality. The sisters, if they existed, would have had to share that.`,
      source: 'https://en.wikipedia.org/wiki/Sister_Churches,_Norway',
    },
    kongsvinger: {
      name: 'Kongsvinger Fortress',
      icon: '🏰',
      fact: 'Built in the 1680s, on a hill above the river crossing, to stop the Swedes on their way to the capital. There were soldiers here for more than 300 years, until 2005. In all that time nobody attacked it. You could say that it worked.',
      more: `Norway and Sweden were at war again and again in the 1600s and 1700s. This is the easiest way in: no mountains, a wide valley, and a ferry across the [Glomma](glomma). So up went walls with corners like arrowheads, where no attacker could find a place to hide from the guns.

A town grew up below. It has had more peaceful visitors ever since, and quite a few of them are Swedish.

You can walk on the walls, and the view is as good as it has always been. There is just nobody to look out for.`,
      source: 'https://www.forsvarsbygg.no/en/festningene/kongsvinger-fortress',
    },
    trysil: {
      name: 'Trysil',
      icon: '⛷️',
      fact: 'In January 1862 people in Trysil held a ski race, one of the first in the world that we know of. Their ski club, from the year before, may well be the oldest there is. Today this is the largest ski resort in Norway.',
      more: `Here skis were not a sport. They were how you got to the neighbour, to the forest and to your dinner, if it was an elk. People used one long pole, which was both brake and rudder, and some leaned on it all the way down.

Only one club claims to be just as old: the one in Kiandra, in the mountains of Australia. There was a gold rush there, and it is said to have been started by three Norwegians.

The mountain has slopes on nearly all sides. When one has too much wind, you move around the corner.`,
      source: 'https://en.wikipedia.org/wiki/Trysil_Municipality',
    },
  },
  topics: {
    hadeland: {
      name: 'Hadeland',
      text: 'The farmland around the south end of the lake Randsfjorden, just north of the forests of Oslo. The soil beside the lake is among the best in Norway.',
      source: 'https://en.wikipedia.org/wiki/Hadeland',
      coords: [60.35, 10.5],
      across: 190,
      area: true,
    },
    osterdalen: {
      name: 'Østerdalen',
      text: '“The eastern valley”: the long valley of the river Glomma, with its side valleys, near the border with Sweden. The south is deep forest, the north is mountains.',
      source: 'https://en.wikipedia.org/wiki/%C3%98sterdalen',
      coords: [61.5, 11.2],
      across: 380,
      area: true,
    },
    finnskogen: {
      name: 'Finnskogen',
      text: '“The forest of the Finns”, a wide belt of forest along the border with Sweden. People from Finland came here in the 1600s and cleared it. There is as much of it on the Swedish side.',
      source: 'https://en.wikipedia.org/wiki/Finnskogen',
      coords: [60.667, 12.417],
      across: 260,
      area: true,
    },
    rondane: {
      name: 'Rondane',
      text: 'Round, bare mountains east of Gudbrandsdalen. Ten of them are more than 2,000 metres high. In 1962 this became the first national park in Norway. The wild reindeer were here before that.',
      source: 'https://en.wikipedia.org/wiki/Rondane_National_Park',
      coords: [61.9, 9.8],
      across: 240,
      area: true,
    },
  },
})

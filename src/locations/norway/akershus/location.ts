import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Akershus',
  kind: 'area',
  tagline: 'The county around the capital: fields, forest, one big airport, and the house where Norway was written down.',
  coords: [60.237, 11.863],
  sights: {
    eidsvoll: {
      name: 'Eidsvoll House',
      icon: '📜',
      fact: 'In the spring of 1814, 112 men squeezed into this private house and wrote Norway a constitution in six weeks. The youngest was a naval cadet of 17, eight years too young by the rules. He outlived all the others.',
      more: `The house belonged to Carsten Anker, who ran the ironworks next door. It is large for a home and small for a parliament, so the men slept on farms round about. Some shared a bed, some had straw, and at least one complained about the smell of feet. Dinner was cooked in the cellar for 150, and was much the same every day.

The result was modern for its time: power to an elected parliament, and rights that nobody could take away. It was not for everybody. Women had no vote, and neither did most men without land or a good position.

Anker went bankrupt in 1822. Later, people all over the country gave money to save the house. The paper itself is kept in parliament in Oslo, and it still applies, with a good many corrections.

The cadet was Thomas Konow. He died in 1881, on his 85th birthday.`,
      source: 'https://lokalhistoriewiki.no/wiki/Thomas_Konow',
    },
    gardermoen: {
      name: 'Oslo Airport',
      icon: '🛬',
      fact: 'In winter the airport puts clean snow in a big basin and tucks it in under a blanket of sawdust. In summer the meltwater helps to keep the terminal cool. Most airports pay to get rid of snow. This one saves it.',
      more: `Everybody calls it Gardermoen, after the plain it lies on. It took over in October 1998, when the old airport at Fornebu, down by the fjord, was closed. The roof of the terminal rests on enormous beams of glued wood.

Norway is long, and there are mountains and fjords in the way of nearly everything, so people here fly the way others take the bus. Many of those in the queue are only going to work.

If you arrive from abroad, follow the locals. Before they fetch their suitcases, they stop at the tax-free shop. Wine and beer are heavily taxed in Norway, and this is seen less as shopping than as a duty.`,
      source: 'https://www.avinor.no/en/airport/oslo/about-oslo-airport/environment-oslo-airport/energy/',
    },
    firsttrain: {
      name: 'The first railway',
      icon: '🚂',
      fact: 'Norway’s first main railway opened in 1854, from the capital to [Eidsvoll](eidsvoll), 68 kilometres. It was built for timber. Until then the logs had floated down the river to the sawmills in the south, and the capital wanted them too.',
      more: `British money paid for a part of it, and the engineer was Robert Stephenson. His father, George, is the one remembered as “the father of the railways”.

At Eidsvoll the line met the paddle steamers on Mjøsa, the country’s biggest lake, so suddenly a farmer far inland could reach the capital in a day.

The same stretch is still used by commuters. The fast trains to the airport run beside it, mostly in a tunnel at first, and take about twenty minutes from Oslo. There is no timber on those.`,
      source: 'https://snl.no/Hovedbanen',
      coords: [60.253, 11.266],
      size: [0.7, 1.6],
    },
    delta: {
      name: 'The bird delta',
      icon: '🦢',
      fact: 'Three rivers run into the lake [Øyeren](oyeren) and drop their sand here. It is called the largest inland delta in Northern Europe. For travelling birds it is a motorway café: they come in thousands, eat in the mud and fly on.',
      more: `The birds like it best when the water is low, because the food is in the mud: mussels, worms and roots. When the lake is high, the table is under water and the guests leave.

Most of them are on their way between Africa or Western Europe and the far north, in April and May and again in autumn. Curlews, teal and geese stop here. The whooper swans, the ones with the yellow beaks, stay all winter if there is open water.

In the delta itself you need a boat. At Fetsund there is a path along the shore, and people with very large binoculars.`,
      source: 'https://rsis.ramsar.org/ris/307',
    },
    henie: {
      name: 'Henie Onstad Art Centre',
      icon: '⛸️',
      fact: '[Sonja Henie](henie) won Olympic gold for figure skating three times running, and then became a film star in Hollywood. With her husband she bought modern art, and gave it all away together with this house to keep it in. It opened in 1968.',
      more: `She was eleven at her first Olympic Games, in 1924, and finished last. After that she won in 1928, 1932 and 1936, and ten world championships in a row. She was one of the first to skate in a short skirt and white boots, and to turn a programme into a dance.

Niels Onstad was a shipowner who liked the newest art best. The house they built on the point at Høvikodden has rooms spread out like a hand of cards. Her cups and medals have a room of their own.

They are both buried on the hill above it, with a view of the fjord. In cold winters it freezes, and people skate there.`,
      source: 'https://www.hok.no/en/sonja-henie-and-niels-onstad',
    },
    tusenfryd: {
      name: 'TusenFryd',
      icon: '🎢',
      fact: 'The way into this amusement park is up a long escalator, and somebody has tied a roller coaster round it. The knot is called a Norwegian loop and was the first in the world. You are upside down twice before the others have found their tickets.',
      more: `The coaster is called SpeedMonster and opened in 2006. It goes from 0 to 90 kilometres an hour in 2.2 seconds, which leaves no time to change your mind.

The park itself opened in 1988, about 20 kilometres south of Oslo. The name means “a thousand joys”, and is also an old word for the daisy. There is room for half a million visitors a year, and in winter for none. Norwegians then scream on sledging hills instead.`,
      source: 'https://en.wikipedia.org/wiki/SpeedMonster',
    },
  },
  secrets: {
    maud: {
      name: 'Home, a little late',
      icon: '⚓',
      difficulty: 'easy',
      clue: 'On the fjord in the west a very old hull is being towed home. She is in no hurry any more.',
      fact: '[Roald Amundsen](amundsen) christened this ship Maud with a lump of ice, and told her she was built for it. She took him at his word. She sank in the Canadian Arctic in 1930 and lay there for 86 years, before she came home to Vollen in 2018.',
      more: `She was built here in Asker for an expedition through the ice north of Siberia. It took six years, Amundsen ran out of money, and his creditors had her sold. As a floating store and radio station she froze in at Cambridge Bay, sprang a leak and settled on the bottom.

The cold water kept her oak hull in good shape. In 2016 a small Norwegian team lifted her with balloons on to a barge, and then waited for the ice to let them through. The tow took two summers.

The name is that of the Norwegian queen at the time.`,
      source: 'https://en.wikipedia.org/wiki/Maud_(ship)',
    },
    mound: {
      name: 'Nobody home',
      icon: '⛰️',
      difficulty: 'medium',
      clue: 'A hill near the airport is suspiciously round. Somebody brought a spade.',
      fact: 'Raknehaugen is Scandinavia’s biggest mound from ancient times: 77 metres across, 15 metres high, with about 75,000 logs inside. They say King Rakne lies in it, between two white horses. Archaeologists have dug several times. He does not.',
      more: `The trees were nearly all cut in one winter, around the year 550. A great many people must have worked on it, and yet they left no king, no gold and no ship, only a few wooden spades.

In 2026 a researcher suggested an answer. Close by is the scar of a huge landslide, from about the same time. Many of the trees in the mound were snapped and not cut. Perhaps the hill is not a grave at all, but a way of putting the ground right again after the ground had failed.

The clay under this part of the country does that sometimes. It is the bottom of an old sea.`,
      source: 'https://en.wikipedia.org/wiki/Rakni%27s_Mound',
    },
    wolf: {
      name: 'The new neighbours',
      icon: '🐺',
      difficulty: 'hidden',
      clue: 'Come back after dark, and listen to the forest just east of the city.',
      fact: 'In 2013 a pair of wolves had pups in Østmarka, the forest that begins where eastern Oslo ends. That had not happened since the 1800s. Few capitals can offer both a metro and a wolf pack.',
      more: `He came from the border with Sweden, she from Sweden itself. The newspapers named them Fenris and Frøya, after a monster and a goddess.

You will almost certainly not meet one. They hear you long before that, and leave. What people do find is tracks in the snow across their ski trail.

Not everybody was pleased. Dog owners worry, and so do farmers. In Norway few subjects can spoil a dinner faster.`,
      source: 'https://www.newsinenglish.no/2013/09/09/wolf-family-settles-in-oslo-forest/',
    },
    atom: {
      name: 'A small country with a big idea',
      icon: '⚛️',
      difficulty: 'medium',
      clue: 'By the old airfield near Lillestrøm, two countries are putting something together. One of them brought cheese.',
      fact: 'In 1951 a nuclear reactor started here at Kjeller. Only five countries had one already, all of them great powers. Norway had heavy water and the Netherlands had uranium, so the two built the sixth together.',
      more: `The Dutch had bought ten tons of uranium oxide in 1939, and hid it in a cellar in Delft all through the war. The Germans never found it. The heavy water came from the factory at Rjukan.

The great powers kept nearly everything about reactors secret. The one at Kjeller was open to visitors, and scientists from all over the world came to look and to learn.

It was used for research and for making medicines, not for electricity. Norway gets that from waterfalls. The last reactor in the country was shut down in 2019.`,
      source: 'https://physicstoday.aip.org/features/splitting-atoms-together',
    },
    anna: {
      name: 'The boss at Bærum',
      icon: '🔥',
      difficulty: 'hidden',
      clue: 'There is smoke over the old ironworks west of the city. A lady in black is telling it what to do.',
      fact: 'Anna Krefting was 29 and pregnant when her husband died in 1712. She took over the ironworks here at Bærum and ran it for 54 years, until it was the largest in Norway. When it burned down in 1762 she built it up again. She was 79.',
      more: `The works made cast-iron stoves, among other things. In a country with long winters that is a sound product. Each side of a stove was a picture in iron, with kings, angels or a scene from the Bible, so a farmhouse had something to look at while its feet got warm.

She also ran mines and forests, started a school for the workers’ children, and spent many years in court against a count.

She never married again. None of her heirs wanted the job, and after her death it was all sold at auction. The old works are now shops and cafés by the river.`,
      source: 'https://en.wikipedia.org/wiki/Anna_Krefting',
    },
    booms: {
      name: 'The post office for trees',
      icon: '🪵',
      difficulty: 'medium',
      clue: 'Where the big river reaches the lake, somebody is walking on water. Well, on timber.',
      fact: 'For 124 years, logs from half the forests of eastern Norway came floating down the [Glomma](glomma) to Fetsund. Here up to 300 workers with long hooks stood on the floating walkways and sorted them, log by log. The last ones came in 1985.',
      more: `The river was the cheapest road there was. In winter the trees were cut and dragged to the water on the snow, and in spring the flood took them along. The logs belonged to many different owners, and every sawmill and paper mill wanted its own.

After sorting they were tied in bundles, 500 in each, and towed across the lake in enormous rafts.

Then the lorries took over. The walkways and the little huts are still floating here, and are now a museum. Wet shoes are included.`,
      source: 'https://snl.no/Fetsund_Lenser',
    },
    marie: {
      name: 'The bear in the bush',
      icon: '🐻‍❄️',
      difficulty: 'hidden',
      clue: 'A ladder leans against a white villa by the narrow eastern arm of the fjord, and the window is open. Who are the two in the bush, and who is looking at them?',
      fact: 'The explorer [Roald Amundsen](amundsen) lived in this house, and so did Marie, a stuffed polar bear cub. In 1980 burglars took her. She was found in a bush in Oslo.',
      more: `Amundsen planned his expeditions here at Svartskog. The hut he took to the South Pole was first put up in the garden, to be sure that all the parts were there. He had a pump that brought sea water straight from the fjord to his bathroom, for a proper cold bath in the morning.

In June 1928 he closed the door and flew north to look for a colleague who was lost. He did not come back. The house has been kept as he left it, with the books, the bed and the bathroom.

Marie is back too.`,
      source: 'https://amundsen.mia.no/en/resource/uranienborgs-history/',
    },
  },
  topics: {
    oyeren: {
      name: 'Øyeren',
      text: 'A long, narrow lake east of Oslo. The river Glomma runs through it on its way to the sea.',
      source: 'https://en.wikipedia.org/wiki/%C3%98yeren',
      coords: [59.8, 11.2],
      across: 130,
      area: true,
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Helgeland',
  kind: 'area',
  tagline: 'Thousands of islands, a black glacier, and a family of trolls who stayed out too late.',
  coords: [66.0, 13.0],
  was: ['norway/bodo#torghatten', 'norway/bodo#sisters', 'norway/bodo#svartisen', 'norway/bodo#circle', 'norway/bodo#ducks', 'norway/bodo#cave', 'norway/bodo#vault'],
  secrets: {
    lovund: {
      name: 'The fourteenth of April',
      icon: '🐦',
      difficulty: 'easy',
      clue: 'On a steep island far out, everybody is standing on the shore with their backs to you. They are waiting for somebody.',
      fact: 'On 14 April the puffins come home to the island of Lovund, all at once and on the right day. It has its own name, Lundkommardagen, “the day the puffins come”. People travel out to the island just to stand there and watch them arrive.',
      more: `The birds have spent the winter far out on the Atlantic. In the evening they come in low over the sea and whirl round the mountain in a great black and white wheel, before each finds its own hole among the boulders. An encyclopedia says about 200,000 birds nest here. Other counts are lower, and the birds do not queue up to help.

About 500 people live on Lovund. In the 1970s there were only 220, and it looked as if the last one would soon turn off the light. Then came salmon farming. Now around 20 lorries of fish leave the island every day, and families have moved in from many countries.

On the old Norwegian calendar 14 April was the first day of summer. On Lovund you may still need a woolly hat for it.`,
      source: 'https://arcticnorway.com/discover/activities/birdwatching/lovund-puffin-island/',
    },
    dass: {
      name: 'Higher, Satan!',
      icon: '😈',
      difficulty: 'easy',
      clue: 'A bronze priest sits on a rock in the sea. Look again at what he is sitting on.',
      fact: 'Petter Dass was a priest and a poet here 300 years ago. The story says he had to preach in Copenhagen, far too soon to get there by boat. So he tricked the Devil into carrying him, and shouted “Higher, Satan!” when they flew too low.',
      more: `The real Petter Dass was priest at Alstahaug, below the Seven Sisters, from 1689 until he died in 1707. He also traded in fish and wrote The Trumpet of Nordland, a long, cheerful poem about the weather, the work and the food of the north. It was not printed until 1739, but people knew it by heart.

He wrote so that fishermen could understand him, which priests at the time seldom did. When he died, they say, ships along the coast carried a piece of black cloth in the sail, some of them for a hundred years.

People who are loved like that get stories. In all of them he meets the Devil, and in all of them the Devil loses.

The statue is ten metres tall, by Frode Lillesund. It stands on a rock near the farm where he grew up, and can only be reached by boat. Other ways of travelling are at your own risk.`,
      source: 'https://visithelgeland.com/en/trip/scenic-stop-petter-pa-skjaeret/',
    },
    skier: {
      name: 'The first skier in the picture',
      icon: '⛷️',
      difficulty: 'hidden',
      clue: 'Somebody has been drawn on a rock by the sea. He has waited about 5,000 years for a chance to stretch his legs.',
      fact: 'Around 5,000 years ago somebody drew a person with horns or long ears on a pair of very long skis, on a rock on the island of Tro. It is one of the oldest pictures of a skier in the world. In 1994 it became the model for the signs at the Winter Olympics.',
      more: `At the Olympics in Lillehammer every sport had a little stick figure of its own, and they were all grandchildren of this one. He has also been on stamps and coins.

Some researchers think that he is not skiing at all, but standing in a boat and paddling. He has not commented.

In 2016 two youngsters noticed that the lines were getting faint, and scratched them up with something sharp to help. They meant well. It could not be undone. But in 1936 a German researcher had made a plaster cast of the rock, and it was found in a museum store in Trondheim. So the skier still exists as he was, on a shelf, and three copies have been made for schools and museums.

If you find an old drawing on a rock: look, do not touch.`,
      source: 'https://www.sciencenorway.no/archaeology-history-second-world-war/norways-most-famous-rock-carving-may-have-been-preserved-by-a-nazi-researcher-looking-for-the-origins-of-the-germanic-people/2373865',
    },
    registers: {
      name: 'The town that knows about your car',
      icon: '🗂️',
      difficulty: 'medium',
      clue: 'In a small town in the south there is an office with a great many drawers. Somebody wants to buy a used car, and would like to look in one.',
      fact: 'Is there still a loan on that used car? In Norway the answer is kept in Brønnøysund, a small town on the coast. All companies in the country are registered here too, and bankruptcies, and which married couples have agreed to keep their money apart.',
      more: `Until 1980 this was written down by hand, in almost 100 court offices around the country. Then the first national register opened in Brønnøysund, on a computer, with 14 people. The others followed one by one, and now hundreds work here.

So a town with a few streets and a good view of the coastal ferry knows more about Norwegian business than anybody else. If you start a company, however small, you get a number from Brønnøysund.

Anybody can look up a car by its number plate. If the seller says “I am sure it is paid”, that is a good moment to do it.`,
      source: 'https://www.brreg.no/?p=36832',
    },
    ducks: {
      name: 'Houses for wild ducks',
      icon: '🦆',
      difficulty: 'medium',
      clue: 'On some flat islands in the south, somebody has built tiny houses, and is waiting for guests.',
      fact: 'On the [Vega](vega) islands people build little houses for wild eider ducks, and guard them against eagles and otters. The ducks line their nests with their own down. When the chicks have left, the people collect it. It takes around 60 nests to fill one duvet.',
      more: `The duck is wild and can go wherever she likes, so everything is done to please her. In April the houses are cleaned and filled with fresh, dry seaweed. During the nesting season in May and June strangers are kept away, and the keepers move about quietly.

In return the duck plucks the softest feathers from her own breast to keep the eggs warm. She takes the ducklings to sea when they hatch, and leaves the down behind. Cleaning it by hand takes weeks, and a real eiderdown duvet costs thousands of dollars.

This friendship between people and birds is the main reason why the Vega islands have been on [UNESCO’s World Heritage List](worldheritage) since 2004. Both sides think they own the houses.`,
      source: 'https://hakaimagazine.com/features/the-eider-keepers/',
    },
    cave: {
      name: 'A stage with 9,000 years of practice',
      icon: '🎸',
      difficulty: 'hidden',
      clue: 'There is a big, dark cave on an island far out at sea. Once a year, late in the evening, it is not quiet at all.',
      fact: 'Træna is a group of islands far out at sea with fewer than 500 people. Every July thousands come to a music festival, and the best concert is held in a cave as tall as a ten-storey building. People first moved in there some 9,000 years ago.',
      more: `The cave is called Kirkhelleren, “the church cave”. It is 32 metres high, 20 wide and 45 deep, and sounds like a cathedral. You get there by boat, walk for a quarter of an hour, and sit down on the grass.

Archaeologists have found remains of meals and tools from the Stone Age in the floor. It was a good address: dry, with a view, and fish outside the door.

The islands are so far out that the festival has to bring almost everything by ship, including the audience.`,
      source: 'https://framsenteret.no/the-perfect-spot-for-gatherings-for-10000-years/',
    },
    vault: {
      name: 'The mountain that remembers',
      icon: '🗄️',
      difficulty: 'medium',
      clue: 'At the inner end of a long fjord, behind the steelworks, there is a door in a mountain. Somebody with glasses is waiting for the post.',
      fact: 'Everything published in Norway must be handed in to the National Library: books, newspapers, radio, records. Much of it is kept inside a mountain in Mo i Rana. Six robot cranes look after 88,000 steel boxes, and put them wherever there is room.',
      more: `No box has a place of its own. It is called chaos storage, and it works very well as long as the computer remembers. A person would need a long holiday afterwards.

The mountain keeps an even eight degrees all year without much help, and paper likes that. The caves are meant to last for centuries.

Mo i Rana was a steel town. When the state cut down its big steelworks in the late 1980s, many people lost their jobs, and a part of the National Library was placed here to bring new ones. The town still makes steel, from scrap.

In the fjord stands Havmannen, the Man from the Sea, by the British artist Antony Gormley. He is made of granite, weighs 60 tonnes and has been looking out over the water since 1995. He has not been handed in.`,
      source: 'https://www.tu.no/feature/88-000-kaoslagrede-stalkasser-og-seks-robotkraner-holder-orden-pa-nasjonens-felles-hukommelse/545345',
    },
  },
  sights: {
    sisters: {
      name: 'The Seven Sisters',
      icon: '⛰️',
      fact: 'Seven peaks in a row on the island of Alsten, up to 1,072 metres high. You can walk over all of them in one long day. Every top has a book to write your name in, and if you are in all seven, you get a certificate.',
      more: `Most people need 10 to 15 hours. The fastest is said to have done it in 3 hours and 43 minutes, which leaves little time for the view.

In the legend they are [troll](trolls) sisters, daughters of the king of the [Sulitjelma](sulitjelma) mountains, far inland. They were out on the coast when the horseman Hestmannen came riding after Lekamøya, and ran for their lives. Then the sun rose, and there they stood.

Two of the peaks are called the Twins, and share one place in the row. If you count the names on the map you get six. The walkers count again, and get seven.`,
      source: 'https://en.wikipedia.org/wiki/De_syv_s%C3%B8stre',
    },
    torghatten: {
      name: 'Torghatten',
      icon: '🎩',
      fact: 'A mountain with a hole right through it, 160 metres long. The story says it is a troll king’s hat. A horseman shot an arrow at a girl who had run away from him, the king threw his hat in between, and then the sun came up and turned them all to stone.',
      more: `The horseman is Hestmannen, and the girl is Lekamøya, the maiden of Leka. He was in love; she was not, and she ran south along the coast as fast as she could. When he saw that he would never catch her, he shot. The hat saved her.

But they were [trolls](trolls), and trolls must be home before sunrise. So there they stand, spread over some 200 kilometres of coast: the horseman on the [Arctic Circle](arcticcircle), the seven sisters in a row, the hat, and the maiden on the island of Leka. People tell the story in many ways, and each island has its own favourite.

The glacier [Svartisen](svartisen), on the way there, takes no part in the story.

Geologists tell another one. Ice and sea wore away the softer rock when the land lay lower than it does today. Now the hole is more than a hundred metres above the water. You can walk through it in ten minutes, and it is always windy.`,
      source: 'https://visithelgeland.com/en/trolls-and-myths-of-helgeland/',
    },
    svartisen: {
      name: 'Svartisen',
      icon: '🧊',
      fact: 'The second largest glacier on the Norwegian mainland, about 370 square kilometres. Under 200 metres of its ice there is a laboratory. Researchers melt a cave with hot water, and have to hurry: the ice squeezes it to half the size in a day.',
      more: `The name means “the black ice”. Old, tightly pressed ice is so dark blue that it looks nearly black beside new snow.

A glacier is not a still thing. It is a very slow river, and down there you can study the bottom of it, where it slides over the rock. The laboratory was made in 1992, when tunnels were dug for a power station that runs on water from the glacier. In 2011 a science magazine asked around, and it was named the most claustrophobic laboratory in the world.

One arm, Engabreen, comes down almost to the sea. In 2007 it ended 20 metres above it, lower than any other glacier on the mainland of Europe.`,
      source: 'https://partner.sciencenorway.no/forskningno-glacial-geology-glaciers/worlds-most-claustrophobic-lab/1451112',
    },
    circle: {
      name: 'Saltfjellet and the Arctic Circle',
      icon: '🧭',
      fact: 'This bare mountain divides [Salten](salten) from Helgeland, and the Arctic Circle runs across it. North of the line the sun stays up all night at midsummer. But the line will not stand still: it moves about 14.5 metres further north every year.',
      more: `The Earth leans a little as it goes round the Sun, and the lean changes slowly. The circle follows. The pyramid that marks it does not.

The road crosses at about 680 metres above the sea, next to a visitor centre that looks rather like a flying saucer. On [the train](railway) a voice in the loudspeaker tells you when you are passing the line. Everybody looks out of the window. There is nothing to see, and they are all delighted.

The road was closed every winter until 1968, and snowstorms are still common.`,
      source: 'https://en.wikipedia.org/wiki/Saltfjellet',
    },
    mosjoen: {
      name: 'Sjøgata in Mosjøen',
      icon: '🏘️',
      fact: 'The oldest wooden street left in northern Norway, from the 1800s, with boathouses in the river behind it. In 1970 the council planned to pull it down, mostly to make room for cars. Around a hundred people said no. They were right, and everybody now agrees.',
      more: `The name means Sea Street. Merchants lived here with their shops in front and their boats at the back. In 1866 an English company built a big steam sawmill nearby, and for some years the town had something close to a gold rush, only with planks.

A hundred years later the paint was coming off, and new things were in fashion. Most people in town wanted the street gone. But a few kept arguing, architects and colour experts came to help, and in 1975, a European year for old buildings, the whole country heard about it.

So the houses were mended one by one. Today there are cafés and small shops in them, and a hotel that has taken guests for more than 200 years. You can park just around the corner.`,
      source: 'https://www.visitnorway.com/listings/the-historic-sjogata-area-in-mosjoen/171251/',
    },
  },
  topics: {
    railway: {
      name: 'The Nordland railway',
      when: 'Trondheim to Bodø, finished in 1962',
      text: 'Norway’s longest railway, almost 730 kilometres. It took some 80 years to finish. During the war the German occupiers were in a hurry, and forced thousands of prisoners, most of them from the Soviet Union and Yugoslavia, to build it northwards through Helgeland and over this mountain. Very many died of cold, hunger and exhaustion. The view from the train is wonderful, and it is right to know who made it.',
      source: 'https://en.wikipedia.org/wiki/Nordland_Line',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Vestland',
  kind: 'area',
  tagline: 'Ice dug it, rain keeps it green, and people live on the edges.',
  coords: [61.42, 6.1],
  secrets: {
    heath: {
      name: 'No indoor voice, no indoors',
      icon: '🐏',
      difficulty: 'easy',
      clue: 'On a purple island north of Bergen somebody with horns has never seen the inside of a barn.',
      fact: 'The old Norse sheep of the coast stay outside all year. Winters here are mild, and heather is green under what little snow there is. The farmers burn the old, woody heather in early spring, so that the sheep get fresh shoots.',
      more: `The purple heath looks like wilderness, but people made it. They cleared the woods thousands of years ago and kept the trees away with fire, scythes and hungry sheep. Stop for a few decades, and the forest walks back in.

Heaths like this once ran along the coast from Portugal to Lofoten. Nine tenths of Europe’s have gone in the last hundred years. The Heathland Centre on the island of Lygra looks after one of the best pieces that are left.

Its café serves the sheep, too. Nobody has told them.`,
      source: 'https://kringom.no/en/nordhordland/lindas/lygra',
    },
    herring: {
      name: 'Please pass the herring',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'The main street of Florø has been laid for lunch. All of it. The gulls have noticed.',
      fact: 'Florø became a town in 1860 because of the herring, and it has not forgotten. Every June a table about 350 metres long is laid along the main street, with herring in every sort of sauce. Sit down, it is free.',
      more: `Herring came to this coast in shoals so big that whales and birds followed them in. Then, some years, they did not come at all. A whole town on the edge of the sea was built on that gamble.

Florø calls its table the longest herring table in the world. So does Haugesund, further south, about its own. Somebody ought to bring a tape measure.

It is Norway’s westernmost town, and has herring in its coat of arms.`,
      source: 'https://en.wikipedia.org/wiki/Flor%C3%B8',
    },
    astrup: {
      name: 'The boy behind the tree',
      icon: '🎨',
      difficulty: 'medium',
      clue: 'A midsummer fire burns by the lake in Jølster. One child is not dancing. He is looking very hard.',
      fact: 'Nikolai Astrup was the vicar’s son, so the midsummer bonfire was not for him: too heathen. He stood in the dark and watched. When he grew up he painted it again and again, and became one of Norway’s most loved artists.',
      more: `Astrup (1880–1928) could have lived in Paris or Berlin. He came home to Jølster instead, and settled on a steep little farm on the shady side of the lake.

He pruned his trees until they had heads, arms and fingers like [trolls](trolls), and then painted their portraits. You can visit the farm, Astruptunet, and meet some of their descendants.

He is little known abroad, though London and Massachusetts have had big exhibitions. Look for green so wet that you want to dry your hands.`,
      source: 'https://www.nasjonalmuseet.no/en/collection/object/NG.M.03609',
    },
    sweater: {
      name: 'From sheep to ski team',
      icon: '🧶',
      difficulty: 'medium',
      clue: 'A sheep walks into a factory in the village of Dale. What comes out is ready for the Olympics.',
      fact: 'The knitwear factory in the village of Dale has run on local waterfalls since 1879. In 1956 it made the first team sweater for Norway’s skiers at the Winter Olympics, and it has made one for every Winter Games since.',
      more: `The first one had a zip in the neck and a border of patterns across the chest. It is still for sale, and so are most of the others. Every Games got its own pattern, so a sharp eye can tell the year of a sweater from across the street.

Why a factory in a narrow valley halfway between Bergen and Voss? Because water falls down the mountain here, hard, all year, for nothing. All it wanted was something to turn.

A good wool sweater is not washed much. It is hung out in the fog, and passed on to a grandchild.`,
      source: 'https://en.wikipedia.org/wiki/Dale_of_Norway',
    },
    gold: {
      name: 'Eight crowns',
      icon: '⛏️',
      difficulty: 'medium',
      clue: 'On the island of Bømlo in the south, a boy finds something shiny. Soon he is not alone.',
      fact: 'In 1862 a boy on the island of [Bømlo](bomlo) found a lump of pure gold. A mining inspector paid eight crowns for it. Twenty years later the gold rush came: some 500 men dug here at its peak. All that work gave about 137 kilos.',
      more: `The rush began by mistake. Two telegraph operators, a farmer and a teacher were looking for copper. One of them split a stone, and the two halves would not come apart. A thread of gold was holding them together.

A village called Lykling filled up with miners, engineers and people who had plans. Then the gold thinned out, and so did they. The last company gave up in 1989.

You can still walk around among the shafts and heaps of stone. A lump of 450 grams turned up in 1979, so do look where you put your feet.`,
      source: 'https://kringom.no/en/sunnhordland/bomlo/lykling-gold',
    },
    deer: {
      name: 'The herd in the stone',
      icon: '🦌',
      difficulty: 'hidden',
      clue: 'South-east of the great cliff, by a small fjord, lie some flat, grey rocks. Wait for the light to come from the side.',
      fact: 'More than 2,000 pictures are cut into the rocks at Vingen, most of them red deer. The oldest are over 6,000 years old: nobody in Norway had a cow yet. The deer have stayed. Nearly half of all those hunted in Norway are still shot in this county.',
      more: `Most of the figures were pecked out with a sharp stone, dot by dot. Some of the deer lie across each other, as if they were running. There are also people, and patterns that nobody can read.

Why here? Perhaps because the deer passed this way, squeezed between the mountains and the sea. The place may have been for hunting, for ceremonies, or simply where everybody met.

You can only go with a guide, by boat. Bare rock looks strong, but feet wear it down, and these pictures have come a long way.`,
      source: 'https://snl.no/Vingen',
    },
    swords: {
      name: 'One last sharpening',
      icon: '⚔️',
      difficulty: 'hidden',
      clue: 'Far out, past the mouth of the longest fjord, Norway’s westernmost lighthouse has noisy visitors. Schwing.',
      fact: 'In 1066 King Harald gathered a great fleet here to conquer England. On the rocks of Utvær, Norway’s westernmost islands, there are grooves that are said to come from his men sharpening their swords. It did not help.',
      more: `Harald, known as Hardrada, “the hard ruler”, had 200 ships or more. He won the first battle, near York. Five days later the English army turned up at Stamford Bridge, on a warm day when many of his men had left their armour in the ships.

The English won, and marched off to meet the next invader: William of Normandy, who had better luck. Many people count 1066 as the end of the Viking age.

Whether the grooves really are that old is hard to say. They are in the right place, and on a day with north wind it is easy to believe.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/utvaer',
    },
    telavag: {
      name: 'The village that came back',
      icon: '🕯️',
      difficulty: 'medium',
      clue: 'South-west of Bergen, small boats once carried people across the sea by night. Look for the windows.',
      fact: 'In the [war](war) boats sailed from Telavåg to Shetland with refugees, and came back with agents. In April 1942 the Germans took revenge. They burned every house and took everybody away. Those who came home in 1945 built it all again.',
      more: `Two agents from Britain were hiding in a loft when the Gestapo came. There was a fight, and two German officers and one of the agents were killed.

Four days later the village was blown up and burned, house by house. The boats were sunk and the animals taken. The men were sent to the camp Sachsenhausen in Germany, and 31 of them did not live to see the peace. Women, children and old people were locked up in Norway for two years.

Today there is a museum here about the traffic across the [North Sea](northsea), and about the village.`,
      source: 'https://kringom.no/en/midthordland/sund-fra-2020-del-av-nye-oygarden-kommune/taelavag',
    },
  },
  sights: {
    hornelen: {
      name: 'Hornelen',
      icon: '🧗',
      fact: 'A wall of rock that goes 860 metres almost straight up from the fjord. It is called the highest sea cliff in Europe. King Olav Tryggvason is said to have climbed it around the year 1000, because kings had to be best at everything.',
      more: `Sailors have steered by it for as long as there have been sailors. The big ships still pass close under it, and look like toys.

It has other visitors. When the witches of Norway flew to their yearly party on the mountain Bloksberg in Germany, they are said to have stopped here for a rest, both ways. It is a long trip on a broom.

If you have no broom, there is a path up the back that takes about four hours. In front there is now a climbing route with steel cables and steps, named after Olav. He had to do without.`,
      source: 'https://en.wikipedia.org/wiki/Hornelen',
    },
    kinn: {
      name: 'Kinn, a church in the ocean',
      icon: '⛪',
      fact: 'A small stone church from the 1100s stands alone on an island in the open sea, below a mountain with a deep cleft in it. Once a year in June it gets busy: actors, choirs and an orchestra fill the lawn, and the audience comes by boat.',
      more: `The cleft, Kinnaklova, could be seen from far out, and told sailors where they were. The church could tell them that they were home.

Until 1882 this was the main church for a large piece of coast. People rowed here for christenings, weddings and funerals, in what the sea calls normal weather. Then the new town of Florø got its own, and Kinn went quiet.

The play, Kinnaspelet, is about love and betrayal when the king made Norway Protestant in the 1500s. It has been staged since 1985. The roof is the sky, so bring a coat.`,
      source: 'https://en.wikipedia.org/wiki/Kinn_Church',
    },
    gulating: {
      name: 'Gulating, the parliament on the grass',
      icon: '⚖️',
      fact: 'More than a thousand years ago farmers from all over western Norway met here every year, to agree on laws and settle quarrels. In time about 400 of them came. No king was needed to start the meeting, and no roof either.',
      more: `The assembly was at work before the year 930. When people from Norway settled in Iceland, their first law was modelled on the one from here.

It dealt with everything: murder and marriage, stranded whales, who had to look after the roads and who owed whom what. For a long time nobody wrote it down. Somebody had to know it by heart and say it aloud.

The meeting moved to Bergen around 1300. One of Norway’s courts of appeal is still called Gulating.`,
      source: 'https://snl.no/Gulating',
    },
    floating: {
      name: 'The bridge that floats',
      icon: '🌉',
      fact: 'The fjord north of Bergen is 500 metres deep, too deep for pillars. So in 1994 they built a road that floats: more than 1.2 kilometres of it lie on pontoons. It is fastened at the two ends only, and leans on the current like a bow.',
      more: `Normally a floating bridge is held in place with anchors. Here the anchors would have cost too much, so the engineers curved the bridge instead, and let the curve take the push of the sea.

At one end it climbs up and becomes an ordinary, tall bridge, so that ships can get through below.

Western Norway is full of ferries, because it is full of water. The dream is a coastal road without a single one. That will need bridges across fjords that are wider and deeper still, and this one was the rehearsal.`,
      source: 'https://en.wikipedia.org/wiki/Nordhordland_Bridge',
    },
    stord: {
      name: 'The yard at Stord',
      icon: '🏗️',
      fact: 'In 1919 there was a small factory for herring oil here. It mended a few ships when there was no fish. One thing led to another: tankers of 285,000 tonnes, and since the 1970s a good share of the platforms in the [North Sea](northsea).',
      more: `A platform is a factory, a power station, a hotel and an airport, all on legs. The biggest ones were put together here piece by piece, and stood in the fjord for months, taller than anything else in sight.

Then one morning a row of tugboats comes, and the whole thing slowly sails away. People take the day off to watch. For a while afterwards the view looks wrong.

Worn-out platforms come back as well, to be taken apart, and nearly all of the material is used again. Statfjord A, the first one from here, is to end its days in the place where it was built.`,
      source: 'https://no.wikipedia.org/wiki/Aker_Stord',
    },
    finse: {
      name: 'Finse, the ice planet',
      icon: '❄️',
      fact: 'No road goes to Finse, only the train. At 1,222 metres it is Norway’s highest station. In March 1979 a film crew came to shoot the ice planet Hoth for The Empire Strikes Back, and met the worst storm in many years.',
      more: `The snow stopped the trains, and nobody could get out to the glacier. So the director put the camera inside the door of the hotel, and sent Mark Hamill, alias Luke Skywalker, out into the blizzard. He ran, he fell, somebody shouted “Cut!”, and he came in to get warm. It looks as if he is a thousand miles from anywhere. He was a few metres from a cup of tea.

The battle scenes were filmed on the glacier behind, Hardangerjøkulen. The trenches filled up with snow every night and had to be dug again. The mountain rescue team played soldiers.

Fans still come, sometimes in costume. The conductors have stopped asking.`,
      source: 'https://lokalhistoriewiki.no/wiki/Filming_av_The_Empire_Strikes_Back_i_Finse',
    },
  },
  topics: {
    bomlo: {
      name: 'Bømlo',
      text: 'A rough, low island at the mouth of the Hardangerfjord, south of Bergen.',
      source: 'https://en.wikipedia.org/wiki/B%C3%B8mlo_(island)',
      coords: [59.778, 5.235],
      across: 180,
    },
    flam: {
      name: 'Flåm',
      text: 'A village of about 300 people at the end of a long arm of the Sognefjord. A railway climbs from the quay here up to the line between Oslo and Bergen.',
      source: 'https://en.wikipedia.org/wiki/Fl%C3%A5m',
      coords: [60.862, 7.115],
      across: 220,
    },
  },
})

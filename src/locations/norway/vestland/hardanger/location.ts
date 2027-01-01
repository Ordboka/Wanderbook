import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Hardanger',
  kind: 'city',
  tagline: 'Apple blossom at the bottom, snow at the top, and a fiddle somewhere in between.',
  coords: [60.2, 6.75],
  was: ['norway/hardanger'],
  secrets: {
    bride: {
      name: 'Painted from memory',
      icon: '🖼️',
      difficulty: 'easy',
      clue: 'A wedding is crossing the fjord by boat. It would look good in a frame.',
      fact: 'Bridal Procession on the [Hardangerfjord](hardangerfjord) is one of Norway’s best loved paintings. Hans Gude, in his early twenties, painted the fjord, and [Adolph Tidemand](tidemand) the wedding. They did it one winter in Düsseldorf, in Germany.',
      more: `Both had travelled in Hardanger and brought home sketches. They were far from alone: young Norwegian artists went to Germany to study, and there they painted fjords, farms and mountains for people who missed them, or had never seen any.

Norway was a young nation, joined in a [union with Sweden](union), and was looking for pictures of itself. This one from 1848 was just right. In March 1849 it was even brought to life on a theatre stage in the capital: a boat full of people in folk costume, with a choir singing. The star violinist Ole Bull played the same evening.

The real weddings did go by boat. The water was the road here, and the fiddler led the way to church. The bride wears her [bunad](bunad) and a crown.`,
      source: 'https://snl.no/Brudeferd_i_Hardanger',
    },
    fiddle: {
      name: 'The strings nobody touches',
      icon: '🎻',
      difficulty: 'easy',
      clue: 'It has a lion’s head, flowers on its belly, and too many strings.',
      fact: 'The Hardanger fiddle has four strings for the bow, and four or five more hidden underneath. Nobody plays those. They start to tremble by themselves when the right note sounds above them, so one fiddle hums like several.',
      more: `This is called sympathetic vibration. Every string has a note it likes. When that note is in the air, the string joins in, much as a wine glass can ring when somebody sings.

The oldest one we know of is dated 1651 and was made by Ole Jonsen Jaastad, here in Hardanger. A good fiddle is dressed for a party too: ink flowers on the wood, mother-of-pearl along the neck, and at the top a carved lion or dragon, or sometimes a lady.

In the 1800s some religious leaders called it the devil’s instrument. It was always there when people drank, danced and forgot the time. For who taught the fiddlers, ask at the small waterfall after dark.`,
      source: 'https://en.wikipedia.org/wiki/Hardanger_fiddle',
    },
    reindeer: {
      name: 'Behind you',
      icon: '🦌',
      difficulty: 'medium',
      clue: 'Someone with binoculars is looking for reindeer up on the snow. Give them time.',
      fact: 'The [Hardangervidda](hardangervidda) plateau is home to Europe’s largest herd of wild reindeer, some 10,000 animals in a good year. Nobody owns them, and they are very shy. Most hikers never see one.',
      more: `The reindeer further north are herded and have owners. These do not. They wander over a treeless plateau, most of it more than 1,000 metres above the sea, and follow the wind, the lichen and their own noses.

People have followed them for some 8,000 years. At a narrow place by the lake Finnsbergvatnet they frightened the herds into the water, where other hunters were waiting in boats. It was at its busiest in the 1200s.

The herd keeps close together in bad weather. In August 2016 that ended sadly, when a thunderstorm killed 323 of them in one spot.`,
      source: 'https://www.npr.org/sections/thetwo-way/2016/08/29/491818444/323-reindeer-killed-in-lightning-storm-in-norway',
    },
    hansteen: {
      name: 'The professor drops a stone',
      icon: '⏱️',
      difficulty: 'medium',
      clue: 'A gentleman in a tall hat stands by the big waterfall with a pocket watch. He is about to be wrong.',
      fact: 'In 1821 Professor Christopher Hansteen measured the Vøringsfossen waterfall by dropping stones over the edge and timing them with his watch. He got about 280 metres. The real answer is 182.',
      more: `Hansteen was on his way across the mountains to study the stars. Until then hardly anyone but the locals knew about the waterfall. He told the world, and the world came to look.

The method is a good one. A falling stone speeds up in a way you can calculate, so the time tells you the height. But a second too much on the watch makes the cliff grow by a great deal.

Later somebody let down a piece of string instead, and got 163 metres. That is not 182 either, but it is about the height of the longest single drop. The string deserves an apology.`,
      source: 'https://kringom.no/en/hardanger-og-voss/eidfjord/voringsfossen',
    },
    krote: {
      name: 'Bread with a pattern',
      icon: '🫓',
      difficulty: 'medium',
      clue: 'Between the old brown houses somebody is rolling dough. It is getting out of hand.',
      fact: 'Krotekake is Hardanger’s own flatbread. It is rolled out as thin as cloth with a grooved rolling pin, which prints a pattern of little squares, and is baked over an open fire. Dry it keeps for months. Softened, it wants butter and sugar.',
      more: `Baking day was a big day. Many farms had a small house just for the oven, partly so that a fire would not take everything else with it. The women baked stacks as tall as a child, enough to last for a long while.

You can still watch it being done at the museums here, for instance at [Agatunet](agatunet), the cluster of old houses you are looking at.`,
      source: 'https://en.wikipedia.org/wiki/Krotekake',
    },
    monk: {
      name: 'The monk with a stick',
      icon: '🍎',
      difficulty: 'hidden',
      clue: 'Among the blossoms on the east shore, one figure is dressed for the Middle Ages.',
      fact: 'Monks are said to have brought fruit growing to Hardanger in the 1200s. Their abbey near Bergen was founded by Englishmen from Yorkshire, and may have had a farm here. Today about 40 per cent of Norway’s fruit comes from this region.',
      more: `The monks belonged to the Cistercian order, who wore undyed wool and believed in hard work. Lyse Abbey was founded in 1146, and the farm Opedal, on the sunny side of the fjord, is said to have been theirs.

Apples do not grow true from seed: plant a pip from a sweet apple and you may well get a sour tree. So a gardener cuts a twig from a good tree and joins it to the root of another. A monk with the right stick in his bag was carrying an orchard.

It is believed that they knew what else apples can become. See [cider](cider).`,
      source: 'https://www.fjordtours.com/en/norway/food-and-wine/traditional-norwegian-food/history-of-cider-production',
    },
    hauge: {
      name: 'The gardener’s other harvest',
      icon: '🍏',
      difficulty: 'medium',
      clue: 'In Ulvik, at the end of a side arm in the north, an old man is writing something down under his apple tree.',
      fact: 'Olav H. Hauge lived all his life in the village of Ulvik and worked as a gardener in his own orchard. He was also one of Norway’s most loved poets, and brought poems from English, German and French into Norwegian.',
      more: `He learned English and German at school, and taught himself French by reading. His poems are mostly short and plain, about snow, scythes and apple trees, until you notice that they are about something else as well.

His first book came out in 1946. At 70 he married the artist Bodil Cappelen. He died in Ulvik in 1994, and the village now has a poetry centre with his name.`,
      source: 'https://en.wikipedia.org/wiki/Olav_H._Hauge',
    },
    fossegrim: {
      name: 'Lessons paid in ham',
      icon: '🍖',
      difficulty: 'hidden',
      clue: 'A small waterfall far to the east gives music lessons. Thursday evenings, after dark, bring meat.',
      fact: 'The fossegrim is a spirit who lives in waterfalls and plays the fiddle better than anyone. He takes pupils, and the fee is a leg of smoked mutton. If there is too little meat on the bone, he only teaches you to tune.',
      more: `The rules are strict. Come on a Thursday evening, in secret. Turn your head away and throw the meat into a waterfall that runs north. If he is pleased, he takes your right hand and drags your fingers over the strings until they bleed. After that you can play so that the trees dance and the waterfalls stop to listen.

The best folk fiddlers of the 1800s were rumoured to have learned this way, or from the devil himself. It was one way of saying that nobody gets that good by honest means. Practising every day for years was, it seems, harder to believe.`,
      source: 'https://en.wikipedia.org/wiki/Fossegrim',
    },
  },
  sights: {
    power: {
      name: 'Tyssedal power station',
      icon: '💡',
      fact: 'In 1908 the water above Tyssedal was led into pipes and dropped about 400 metres to this power station. The electricity went next door to the town of Odda, to a carbide factory that was then the world’s largest.',
      more: `Carbide is made from limestone and coal in an oven at about 2,000 degrees. Add water and it gives off a gas that burns with a bright light. Miners and cyclists had it in their lamps, and it was used to make fertiliser too.

An oven like that eats electricity, and a steep, wet country has plenty. So fjord villages at the end of the road turned into factory towns within a few years.

The architect Thorvald Astrup gave the station tall windows, as if it were a cathedral for machines. It worked until 1989 and is now a museum.`,
      source: 'https://en.wikipedia.org/wiki/Norwegian_Museum_of_Hydropower_and_Industry',
    },
    trolltunga: {
      name: 'Trolltunga',
      icon: '👅',
      fact: '“The troll’s tongue” is a slab of rock that sticks out 700 metres above a lake. In 2010 about 800 people walked there. A few years later it was 80,000 a year, nearly all of them for the same photo.',
      more: `The photo shows one person alone with the mountains. It does not show the others, waiting politely for their turn just outside the picture.

It is a real mountain hike: about 27 kilometres there and back from the classic start, and 10 to 12 hours on your feet. Every year volunteers have to bring down people who came too late, too tired or in the wrong shoes. Mountain guards now walk the path in the season, and there are emergency huts on the way.

The tongue was made at the end of the last ice age, about 10,000 years ago. Water froze in the cracks of the cliff and split off great blocks, and the ice carried them away. This piece stayed. As for the [troll](trolls), no one has seen the rest of it.`,
      source: 'https://en.wikipedia.org/wiki/Trolltunga',
      at: [3.7, 9.3, 3.6],
      size: [1.6, 1.8],
    },
    orchards: {
      name: 'The orchards',
      icon: '🌸',
      fact: 'In May the fjord turns white and pink, while there is still snow on the mountains above. Apples, pears, plums and cherries grow here at 60 degrees north, the same latitude as southern Alaska.',
      more: `It works because the fjord hardly ever freezes and keeps the shores mild, and because summer days are so long. In June it hardly gets dark at all, and the nights stay cool. Growers will tell you that is why they taste of so much.

The blossom lasts only a few weeks, usually from the middle of May. Then come the cherries in July, the plums in August and the apples in September. You can buy them at small stalls along the road. Often nobody is there: you take a bag and leave the money.

Some of the apples have other plans, and become [cider](cider).`,
      source: 'https://www.visitnorway.com/things-to-do/food-and-drink/hardangers-fruit-farms',
      at: [4.3, -0.2, 1.6],
      size: [3.6, 3],
    },
    voringsfossen: {
      name: 'Vøringsfossen',
      icon: '🌉',
      fact: 'Norway’s most famous waterfall drops 182 metres from the high plateau into a narrow valley. Since 2020 you can cross above it, on a bridge that is also a staircase: 99 steps, with nothing but air below.',
      more: `One side of the gorge is 16 metres higher than the other, so the architect Carl-Viggo Hølmebakk drew a bridge that climbs. It is 47 metres long, and most people find that they walk it a little faster than planned.

The water is at its best early in summer, when the snow on the plateau melts. Much of the river is used to make electricity, but in the tourist season enough is let through to keep up appearances.

Before the road came, the way up the valley side was a path with about 1,500 stone steps. In 1872 a riding track was added, mostly for English tourists. The professor who made the place famous is still about. Look for a tall hat.`,
      source: 'https://www.lonelyplanet.com/articles/bridge-voringsfossen-waterfall',
      at: [12.2, -4.4, 4.2],
      size: [2.6, 1.8],
    },
    bridge: {
      name: 'The Hardanger Bridge',
      icon: '🚗',
      fact: 'Its main span is 1,310 metres, longer than that of the Golden Gate in San Francisco. It opened in 2013 and runs straight from mountain to mountain, with a roundabout inside the rock at each end.',
      more: `There was no room for a road along the shore, so the engineers put the junctions in the tunnels. You drive in from the daylight, meet a roundabout deep inside the mountain, choose a road and are out on a bridge high above the fjord. It has surprised a good many satnavs.

Before the bridge there was a car ferry, and you planned your day around it. Now you cross in about a minute, unless you stay in the roundabout.`,
      source: 'https://www.vegvesen.no/vegprosjekter/fullfort/hardangerbrua/vegtunnel/',
      at: [5.2, -9.2, 2.6],
      size: [5.2, 0.9],
    },
    folgefonna: {
      name: 'Folgefonna',
      icon: '⛷️',
      fact: 'A glacier above the apple trees. The southern part is the third largest on Norway’s mainland. For 35 years people came up here to ski in summer, in T-shirts, and could swim in the fjord the same afternoon. Then the ice got too thin.',
      more: `The summer ski centre opened in 1989, on the northern part of the glacier, and the season began when others ended. But the ice kept sinking, and in 2024 the centre had to give up. As of 2026 it is a ruin at the edge of the ice. Our skiers have not been told.

An arm of the glacier, Buerbreen, creeps down a green valley near the town of Odda. In the 1800s it was one of the great sights of the district, and English and German visitors came in their thousands to stand in front of it. It has moved back and forth since then, but since the end of the 1990s only back. You can still walk to it. It takes a little longer every year.`,
      source: 'https://snl.no/Folgefonna',
      at: [-5.4, 6.2, 4],
      size: [3.6, 3.4],
    },
    steinsdalsfossen: {
      name: 'Steinsdalsfossen',
      icon: '☔',
      fact: 'A waterfall with a back door. The river shoots out over a ledge near the village of Norheimsund, and a footpath runs behind it. You can stand there and look out through the water without getting wet.',
      more: `It has not always been here. In 1699 the river found itself a new way, and this is where it came down. The whole fall is 46 metres high, and the main drop is about 20.

The German emperor Wilhelm II sailed to Norway almost every summer before the First World War. He is said to have come to see this waterfall nearly every time.`,
      source: 'https://en.wikipedia.org/wiki/Steinsdalsfossen',
      at: [-13.25, -4.9, 2.4],
      size: [2, 1.8],
    },
    latefoss: {
      name: 'Låtefoss',
      icon: '🚙',
      fact: 'Two waterfalls for the price of one. They come from the same lake, tumble 165 metres down the mountain side by side, and meet just before a stone bridge with six arches. The main road goes over it. Roll up your windows.',
      more: `The road is Route 13, south of the town of Odda, and this stretch was built in the 1860s. On a day with much water, drivers get a free car wash whether they need one or not.

There is a small car park, and most people stop. They walk back to the bridge to take a picture, and return rather wetter than they left.`,
      source: 'https://en.wikipedia.org/wiki/L%C3%A5tefossen',
      at: [0.95, 14.15, 2.4],
      size: [1.6, 2],
    },
    rosendal: {
      name: 'The barony of Rosendal',
      icon: '🌹',
      fact: 'Norway has had only one barony, and this is it. Ludvig Rosenkrantz and Karen Mowatt were given a farm here when they married in 1658. By 1665 a small white castle stood on it. The garden now has around 2,000 roses.',
      more: `He was a Danish nobleman, and she was the only heir to a large fortune. Norway was ruled from Denmark then, and in 1678 the king made the estate a barony. Norway has never had many nobles, so a house like this is a rare sight among the farms.

In 1927 the last owner gave it all to the University of Oslo. Today it is a museum, and you can walk in the garden between the mountains and the fjord.`,
      source: 'https://en.wikipedia.org/wiki/Barony_Rosendal',
      at: [-7.2, 12.4, 1.9],
      size: [2, 2.6],
    },
  },
  topics: {
    bunad: {
      name: 'The bunad',
      when: 'A party dress with a home address',
      text: 'Norwegians wear their national costume on 17 May, at weddings and at confirmations. There are hundreds of kinds, and each belongs to a district, so a stranger can see where your family comes from. The Hardanger one is among the best known: a red or green bodice, a dark skirt, and a white apron with [white embroidery](hardangersom). In the 1800s it was used as the national costume for the whole country. The silver brooches were once thought to keep the hidden people of the hills away.',
      source: 'https://en.wikipedia.org/wiki/Hardangerbunad',
    },
    hardangersom: {
      name: 'Hardanger embroidery',
      when: 'White thread on white linen',
      text: 'Count the threads of the cloth, sew small blocks of five stitches, and then take the scissors and cut some of the cloth away. What is left is a lace of squares and stars. One cut on the wrong side of the stitches, and weeks of work come apart. The method is probably much older than Hardanger and came from the east, but it is known around the world by the name of this fjord.',
      source: 'https://en.wikipedia.org/wiki/Hardanger_embroidery',
    },
    cider: {
      name: 'Hardanger cider',
      when: 'Apples with ambitions',
      text: 'Fermented apple juice, dry or sweet, often with bubbles. Farmers have made it here for a very long time, mostly for themselves and their neighbours. Now there are many cider farms along the fjord, and some send boats full of guests from one to the next. The name “cider from Hardanger” is protected by law, the way Champagne is: the apples must have grown here.',
      source: 'https://hardangerfjord.com/en/artikler/food-drink/cider-from-hardanger',
    },
    agatunet: {
      name: 'Agatunet',
      when: 'A farm shaped like a village',
      text: 'Farms in western Norway used to look like this: several families, each with their own houses, all huddled in one crowded yard. In the 1800s most such yards were split up. This one, with some 30 old houses, was protected in 1937. The oldest hall was built around 1220–1230 and belonged to the district’s lawman, who knew the law and led the court. It is one of the oldest wooden houses in the country that is not a church.',
      source: 'https://snl.no/Aga_-_gard_i_Ullensvang',
    },
  },
})

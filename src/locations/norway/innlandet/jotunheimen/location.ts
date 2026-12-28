import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Jotunheimen',
  kind: 'city',
  tagline: 'The home of the giants: the highest mountains in Norway, and people who climb them for fun.',
  coords: [61.5, 8.62],
  was: ['norway/jotunheimen'],
  secrets: {
    peer: {
      name: 'The tall tale',
      icon: '🦌',
      difficulty: 'easy',
      clue: 'A young man has chosen an unusual vehicle for a very narrow road.',
      fact: 'A play by [Henrik Ibsen](ibsen) opens with a wonderful lie. [Peer Gynt](peergynt) tells his mother how he rode a wild reindeer along this ridge, over the edge and into the lake. Her very first words are: “Peer, you’re lying!”',
      more: `In Peer’s version the ridge is miles long and thin as a scythe. The reindeer bolts, a bird flies up, and the two of them fall past the cliffs towards the water. Down there another reindeer is racing up to meet them. It is their own reflection.

Ibsen called the place Gjendin-eggen, and most people take it to be Besseggen. Some point at a ridge on the other side of the lake. It is said that Ibsen never saw either of them, which makes two people who told that story without having been there.

Peer may owe something to a real hunter, [Jo Gjende](jogjende), who lived by the lake below.`,
      source: 'https://en.wikipedia.org/wiki/Besseggen',
    },
    cheese: {
      name: 'Anne had an idea',
      icon: '🧀',
      difficulty: 'easy',
      clue: 'Something sweet is bubbling at the summer farm. The goats have noticed.',
      fact: 'In 1863 the milkmaid Anne Hov was boiling whey, the thin liquid left over from cheese-making, at a summer farm in Gudbrandsdalen. She stirred in cream as well. That gave Norway its [brown cheese](brunost), sweet as caramel.',
      more: `Poor people had boiled whey down to a brown paste for a long time. It was thrifty, and rather lean. With cream it became rich, firm and good enough to sell.

That came at the right moment. Farmers in the valley were earning less and less from grain and butter, and the new cheese is credited with saving many of them. In 1933, when she was 87, Anne Hov was given a medal by the King.

She worked at a [seter](seter), a farm in the mountains that is only used in summer. Goat’s milk came into the recipe later, so the goats here are early.`,
      source: 'https://en.wikipedia.org/wiki/Anne_Hov',
    },
    lemming: {
      name: 'Small, and furious',
      icon: '🐹',
      difficulty: 'medium',
      clue: 'By the stones in front, something the size of a potato is guarding its front door.',
      fact: 'Most small animals hide. The Norway lemming screams, shows its teeth and charges at your boots. Scientists think its bright coat is a warning, like the stripes of a wasp: I am more trouble than I am worth.',
      more: `A Swedish researcher tested this by walking towards lemmings. About a third of the Norwegian ones shouted at him. Of the plain brown lemmings of North America, hardly any did.

And the cliffs? Lemmings do not throw themselves off them. In some years there are suddenly huge numbers, and many set off to find a new home. The famous scene in a Disney film from 1958 was staged, with lemmings bought for the purpose in a part of Canada where none live.`,
      source: 'https://www.sciencedaily.com/releases/2015/02/150205095155.htm',
    },
    gjendine: {
      name: 'A song for the goats',
      icon: '🎵',
      difficulty: 'medium',
      clue: 'By the end of the green lake somebody is singing, and it is working. The goats can hardly keep their eyes open.',
      fact: 'Gjendine Slålien was born at the hut Gjendebu in 1871, and named after it. She was 20 and looked after animals up here when [Edvard Grieg](grieg) came by on a hike. She sang to him. He wrote one of the songs down, and her lullaby went around the world.',
      more: `They met at a summer farm just west of here. Grieg had two friends with him, the composers Frants Beyer and Julius Röntgen, and she knew far more songs than they had paper for. In the piano piece he made of it, it is called Gjendine’s Lullaby.

When the three men walked on the next morning, she blew them a farewell on a goat’s horn, until they could not hear it any more. The three notes of the horn turned up in Grieg’s music too.

Three years later they were back, and Röntgen, whose wife had died, asked her to marry him and move to the Netherlands. She said no. It would be like pulling up a flower by the root.

She stayed in these mountains, was visited by a Dutch queen, and lived to be a hundred.`,
      source: 'https://snl.no/Gjendine_Sl%C3%A5lien',
    },
    turn: {
      name: 'So close',
      icon: '🌨️',
      difficulty: 'medium',
      clue: 'Somebody in orange is looking up at a white summit. The top is not the best part.',
      fact: 'Every Norwegian knows the last line of the Mountain Code by heart, or nearly: “Turn around in time, there’s no shame in turning around.” The nine rules came after bad accidents in the Easter holidays, when thousands go skiing.',
      more: `The Red Cross and the hikers’ association [DNT](dnt) helped to write the first version in 1951, after a terrible Easter the year before. The present one is from 2016. The other rules are just as sensible: plan your trip and tell somebody where you are going, take a map and compass, listen to people who know the area.

In the 1960s the code was printed on the wrapper of Kvikk Lunsj, “Quick Lunch”, a chocolate wafer in red, yellow and green that Norwegians take along on walks. So people read the safety rules while eating dessert, which may be the best place to put them.`,
      source: 'https://www.dnt.no/en/mountaincode',
    },
    tunic: {
      name: 'Lost property',
      icon: '🧥',
      difficulty: 'hidden',
      clue: 'Something is sticking out of the old ice up between the two highest mountains.',
      fact: 'In 2011 a wool tunic melted out of the ice at Lendbreen, near Lom. It is about 1,700 years old, the oldest piece of clothing found in Norway, and it had been patched more than once. Nobody knows why its owner took it off.',
      more: `The ice up here lies still and keeps things fresh. Now it is melting, and archaeologists walk along the edge every autumn to save what comes out before it rots: arrows, skis, mittens, horse dung, a horseshoe or two.

Lendbreen turned out to be a mountain pass, busiest around the year 1000 and forgotten later. Others came up to hunt. On hot days reindeer crowd onto the snow to get away from insects, and hunters put up rows of sticks to steer them towards the bows.

At Juvfonne you can walk into a tunnel in the ice. The deepest part is about 7,600 years old. It is a beautiful place, and everybody who works there would rather have fewer finds and more ice.`,
      source: 'https://www.smithsonianmag.com/science-nature/lendbreen-norway-viking-mountain-pass-180974680/',
    },
    plough: {
      name: 'Digging for the road',
      icon: '🚜',
      difficulty: 'medium',
      clue: 'It is spring, and there should be a road here somewhere.',
      fact: 'The road over Sognefjellet climbs to 1,434 metres, the highest mountain pass in Northern Europe. All winter it lies buried. Around the end of April snow blowers dig it out, and cars drive between white walls taller than they are.',
      more: `The digging takes its time. The machines have to find a road they cannot see, so it is marked with long poles before the snow comes. A modern snow blower can throw thousands of tonnes an hour.

Before the road there was a path marked with stone piles, used by people carrying salt and fish up from the fjord, and butter and iron the other way.

When it opens, visitors come up to ski in the sunshine. A T-shirt will do, and sun cream is not optional.`,
      source: 'https://nasjonaleturistveger.no/en/routes/sognefjellet',
    },
    giant: {
      name: 'Did a leaf fall on me?',
      icon: '🔨',
      difficulty: 'hidden',
      clue: 'One of the hills has a nose and a beard of spruce. After dark somebody tries to wake him.',
      fact: 'In Norse myth the god Thor hit a sleeping [giant](jotner) on the head with his hammer, as hard as he could. The giant woke and asked if a leaf had fallen on him. After the second blow he asked about an acorn.',
      more: `The giant called himself Skrymir. The night before, Thor and his friends had slept in a strange, empty hall with a side room. In the morning it turned out to be the giant’s glove, and the side room was the thumb.

After the third and hardest blow Skrymir stroked his cheek and wondered if there were birds in the tree above.

Much later he confessed. He had used magic to put a mountain between his head and the hammer. The mountain now had three square valleys in it, one of them very deep. The story was written down in Iceland around 1220. Nobody says which mountain it was, but this would be a good place to look.`,
      source: 'https://en.wikipedia.org/wiki/%C3%9Atgar%C3%B0a-Loki',
    },
  },
  sights: {
    besseggen: {
      name: 'Besseggen',
      icon: '🥾',
      fact: 'A narrow ridge between two lakes that do not match. Bessvatnet is blue. Gjende lies almost 400 metres lower and is green, because glaciers grind rock to a fine flour that floats in the water. Around 60,000 people walk here every year.',
      more: `Most people start with a boat trip. It takes them from Gjendesheim along the green lake, and drops them off with one way home: over the mountain. That way nobody can change their mind.

The walk takes most of a day. At the steepest part you need your hands, and quite a few people sit down for a while and discover that they do not like heights. Hikers behind them wait, share chocolate and offer advice.

The line across the ridge can be long on a fine Saturday in July. Norwegians drive for hours to get away from everybody, and meet here.`,
      source: 'https://en.wikipedia.org/wiki/Besseggen',
      at: [5.6, 4.6, 2.9],
      size: [6, 1.6],
    },
    cabin: {
      name: 'The cabin that trusts you',
      icon: '🗝️',
      fact: 'Nobody works at this cabin. Hikers let themselves in with a key that fits hundreds of doors, light the stove, take food from the pantry, and pay for it on their honour. The red T on the stones shows the way here, even in fog.',
      more: `The hikers’ association [DNT](dnt) has more than 550 cabins, and about 450 of them have no staff. The key costs a small deposit. Inside there are beds, firewood and pots, and in many of them shelves of crispbread, soup and tinned food at fixed prices.

You write down what you used. People used to put the money in a box on the wall. Now most pay with an app, or when they get home. Then you wash up, chop wood for the next guests, sweep the floor and lock the door.

And it works. A system like this needs no guards, only people who would like it to still be there next year.

The T marks are painted by volunteers, on more than 20,000 kilometres of paths.`,
      source: 'https://www.dnt.no/en/About-DNT/english/about-the-dnt-cabins/',
      at: [-7.2, 4.4, 1.75],
      size: [1.9, 1.6],
    },
    storen: {
      name: 'Store Skagastølstind',
      icon: '🧗',
      fact: 'Storen, “the big one”, is 2,405 metres and was thought impossible to climb. In 1876 the Englishman [Slingsby](slingsby) did it, the last part alone. He is said to have left his handkerchief at the top, so people would believe him.',
      more: `He had two Norwegian companions, Emanuel Mohn and Knut Lykken. Below the last wall they had had enough. Slingsby went on by himself, up a wall nobody had climbed.

It bothered Norwegians for years that a foreigner had been first. It also started something: climbing became a sport here.

In 1894 [Therese Bertheau](bertheau), a teacher from Oslo, became the first woman on the top. Six years later she climbed it again, together with Slingsby.

Storen is only Norway’s third highest mountain. Families with a guide walk to the top of the highest, Galdhøpiggen. This one still takes a rope and a clear head.`,
      source: 'https://en.wikipedia.org/wiki/William_Cecil_Slingsby',
      at: [-11.3, 6.6, 6.5],
      size: [2.4, 2.4],
    },
    stave: {
      name: 'Lom stave church',
      icon: '💌',
      fact: 'This wooden church is more than 850 years old. Under its floor somebody found a stick with a letter in [runes](runes). Håvard asks a woman to marry him, “if you do not want to be with Kolbein”. We do not know what she answered.',
      more: `The letter is from the Middle Ages, and very polite. Håvard sends God’s greeting and his friendship, asks for her hand, and wants her to think it over and let him know. Her name is hard to read: probably Gudny. Did she drop the stick between the floorboards by accident, or on purpose?

The trees for the [stave church](stavechurch) were cut in the winter of 1157–58. Dragon heads on the roof kept evil away, just in case the crosses did not. More coins have been found under this floor than in any other church in Norway.

Lom has a second place of pilgrimage: the bakery, opened in 2004. In summer the queue for cinnamon buns goes far out of the door.`,
      source: 'https://www.worldhistory.org/image/12785/runes-in-the-lom-stave-church/',
      at: [0.6, -9.95, 3.2],
      size: [2.4, 1.7],
    },
    rivals: {
      name: 'The two highest mountains',
      icon: '👑',
      fact: 'Which mountain is the highest in Norway? For many years there were two answers. Galdhøpiggen has the highest rock, 2,469 metres. But its neighbour Glittertind wore a cap of ice, and in 1931 the top of the ice was measured at 2,481. Then it melted.',
      more: `Schoolchildren learned both names, and teachers had to explain. In 2000 the top of the ice on Glittertind was at 2,465.6 metres, a little lower than Galdhøpiggen. In the summer of 2024 the summit was completely bare, and the rock turned out to be 2,452 metres above the sea.

So Galdhøpiggen, the grey one on the left with the hut on top, is Norway’s highest mountain, and the highest in northern Europe. Glittertind, the white one, is number two.

The argument is over. Most people would rather have kept the ice.`,
      source: 'https://snl.no/Glittertinden',
      at: [-2.6, -2.7, 7],
      size: [6, 3],
    },
    vettis: {
      name: 'Vettisfossen',
      icon: '💦',
      fact: 'The water steps over the edge and touches nothing until it lands. Most sources say the drop is 275 metres, others 273. Nobody has been keen to hold the tape. It is the highest waterfall in Norway that has not been put to work for electricity.',
      more: `Norway makes nearly all its electricity from falling water, so a waterfall this high was bound to be noticed. Just down the valley, at Årdal, power from the mountains runs a large aluminium works. Vettisfossen is protected, and may go on doing nothing useful.

You reach it on foot through Utladalen, a deep and narrow valley that starts below Store Skagastølstind. The name comes from Vetti, the farm near the bottom.

In winter the waterfall freezes from top to bottom. In 1977 two climbers went up the ice, which nobody had done before.`,
      source: 'https://snl.no/Vettisfossen',
      at: [-8.9, 9.6, 2.8],
      size: [3, 2],
    },
  },
  topics: {
    jotner: {
      name: 'The giants',
      when: 'Jotner, neighbours of the gods',
      text: 'In Norse mythology the jotner were the wild powers that lived outside the world of gods and people. They were enemies of the gods, but also their in-laws: Odin’s mother was one of them, and several gods married them. The first jotun was so big that the earth was made from his body, the sea from his blood and the mountains from his bones. The poet Aasmund Olavsson Vinje gave Jotunheimen its name in 1862. Older maps had said Jotunfjeldene, “the giants’ mountains”.',
      source: 'https://en.wikipedia.org/wiki/Jotunheimen',
    },
    peergynt: {
      name: 'Peer Gynt',
      when: 'Hero, more or less, of a play from 1867',
      text: 'Peer is a farmer’s son who would rather tell stories than mend the fence. He runs off with a bride, meets trolls, gets rich and poor again, and comes home old, wondering who he really was. Ibsen wrote the play in Italy, and made fun of his countrymen in it. They made Peer a national hero. Every August the play is performed outdoors by a lake in Gudbrandsdalen, where he is said to come from.',
      source: 'https://en.wikipedia.org/wiki/Peer_Gynt',
    },
    jogjende: {
      name: 'Jo Gjende',
      when: 'Reindeer hunter, 1794–1884',
      text: 'He lived for long periods in a hut by the lake Gjende, knew these mountains better than anybody, and is said to have shot more than 500 reindeer. He was a freethinker who read a good deal and kept his own opinions about most things, the church included. Many believe that Ibsen borrowed some of him for Peer Gynt.',
      source: 'https://en.wikipedia.org/wiki/Jo_Gjende',
    },
    dnt: {
      name: 'DNT',
      when: 'The Norwegian Trekking Association, since 1868',
      text: 'A club that makes it easy for ordinary people to walk in the mountains. It began with a few cabins in Jotunheimen, and is now the largest outdoor organisation in Norway. Volunteers build bridges, paint the red T on stones and mend the roofs. In the staffed lodges there is an old rule: anyone who arrives gets a place to sleep, if only a mattress on the floor.',
      source: 'https://en.wikipedia.org/wiki/Norwegian_Trekking_Association',
    },
    slingsby: {
      name: 'William Cecil Slingsby',
      when: 'English climber, 1849–1929',
      text: 'The son of a mill-owning family in Yorkshire, he first came to Norway in 1872 and could not keep away. He made a long list of first ascents, learned the language, and made friends with the farmers and hunters who walked with him. He has been called the father of Norwegian mountaineering, also by Norwegians. A glacier below Storen carries his name.',
      source: 'https://en.wikipedia.org/wiki/William_Cecil_Slingsby',
    },
    bertheau: {
      name: 'Therese Bertheau',
      when: 'Teacher and climber, 1861–1936',
      text: 'Norway’s first woman mountaineer. She taught languages at a girls’ school in the capital, and spent her summers on some thirty of the hardest peaks in western Jotunheimen. She climbed in trousers when that was a small scandal. In 1902 she became the first woman on the board of the trekking association.',
      source: 'https://en.wikipedia.org/wiki/Therese_Bertheau',
    },
    seter: {
      name: 'The seter',
      when: 'A farm for the summer',
      text: 'Grass near the farm was needed for winter hay. So in June the cows and goats walked up to the seter, a small second farm in the mountains, together with the budeie, the woman who milked them. She made butter and cheese there until autumn, often far from anybody else. In the 1850s there may have been as many as 100,000 of them. In 2022 about 750 were still in use, and at several of them you can knock and buy lunch.',
      source: 'https://www.immateriellkulturarv.no/en/bidrag/summer-dairy-farming-at-seter-and-stol/',
    },
  },
})

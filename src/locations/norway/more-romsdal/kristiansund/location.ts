import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Kristiansund',
  kind: 'city',
  tagline: 'A town on four islands that smells of salt, sings opera, and takes the boat across the street.',
  coords: [63.111, 7.73],
  was: [],
  sights: {
    sund: {
      name: 'Sundbåten, the harbour ferry',
      icon: '⛴️',
      fact: 'Kristiansund lies on islands around a harbour, so the town bus is a boat. Sundbåten has gone round and round between them since 18 November 1876. The town likes to call it the oldest public transport in the world that never took a break.',
      more: `Local shopkeepers started it, because their customers lived on the wrong side of the water. The boat still calls at one island after the other, anticlockwise: Kirkelandet, Innlandet, Nordlandet, Gomalandet. People here call them the four “lands”. (Gomalandet is joined to Kirkelandet by a strip of land these days, but nobody will let that spoil it.)

Before the big bridges came, everybody took it. The record is from the war: 2,635,900 passengers in twelve months in 1943 and 1944, in a town of about 15,000.

There was no time to tie up at every stop. So each boat had a man with a boathook, who grabbed the quay and simply held on while people jumped ashore. Modern engines do that job now, and he is missed. The old tickets were oval tokens, and many a kitchen drawer in town still has one.`,
      source: 'https://lokalhistoriewiki.no/wiki/Sundb%C3%A5ten',
    },
    milnbrygga: { at: [3.2, -2.6, 1.15],
      name: 'Milnbrygga, the fish wharf',
      icon: '🐟',
      fact: 'The oldest part of this long white wharf is from 1749. [Klippfisk](klippfisk), salted and dried cod, went straight from the door into the ships below, and on to Spain and Portugal. It fed the town for more than two hundred years.',
      more: `The trade was started by a Dutchman, [Jappe Ippes](ippes). Later came merchants from Scotland. One of them, William Gordon, built the first part of this wharf, and another, Walter Miln, gave it his name.

In the 19th century Spanish ships came here themselves to buy without a middleman. The sailors are said to have brought the recipe for [bacalao](bacalao). Other ships came home from Spain with earth in the hold, to keep them steady. The town stands on bare rock and had hardly any soil, so it was glad to have it: some was used for the first public cemetery.

Today the wharf is the Norwegian Klippfisk Museum. It is open in summer, the harbour ferry stops close by, and the walls still smell of salt.`,
      source: 'https://lokalhistoriewiki.no/wiki/Norsk_klippfiskmuseum',
    },
    opera: { at: [-6.65, 2.1, 1.75],
      name: 'Festiviteten and the opera',
      icon: '🎭',
      fact: 'In 1928 the local orchestra put on an opera, here in a fishing town at the edge of the sea. All the money it had came from a ball. Kristiansund has been singing opera ever since, with neighbours and professionals on stage together.',
      more: `The conductor was Edvard Bræin, the opera was [Orpheus](orpheus), and the whole town caught opera fever. A comedian in Oslo found it so funny that he wrote a song about it. The laugh was on him: the opera is still here, and has had its own line in the state budget since 1980.

Festiviteten, the party house, was built in 1914 of stone from the town itself. It came through the bombs of 1940 with a damaged roof, and was home to the opera for generations. Every February the opera festival fills the darkest weeks of the year.

In the autumn of 2025 the opera got a new and bigger stage, in the culture house Normoria just down the hill. It shares the building with the library, the music school and the museum. The name is what Nordmøre, this part of the coast, is called on old Latin sea charts.`,
      source: 'https://lokalhistoriewiki.no/wiki/Festiviteten_(Kristiansund)',
    },
    church: { at: [-5.45, -1.75, 2.5],
      name: 'Kirkelandet Church',
      icon: '💎',
      fact: 'The old wooden church burned down in half an hour when the town was bombed in 1940. The new one, from 1964, looks like nothing before it. The architect called his idea “rock crystal in roses”: tall leaning walls, with flower beds at their feet.',
      more: `The architect was Odd Kjeld Østbye. His drawings won a competition in 1958, and that competition is seen as a turning point: after it, a Norwegian church no longer had to look like a church.

The walls lean outwards, ribs of white concrete with dark copper between them. The room inside narrows towards the altar, where light falls through coloured glass by the artist Gunnar S. Gundersen.

People have found other names for it. Some see a white dove about to take off, and some call it the Atlantic Cathedral.`,
      source: 'https://snl.no/Kirkelandet_kirke',
    },
    yard: { at: [-3.9, -7.1, 1.1],
      name: 'Mellemværftet, the shipyard',
      icon: '🛠️',
      fact: 'A shipyard from 1856 that never quite closed. Three slipways, a smithy and a brick workshop still look after old wooden ships. It is a museum, but the exhibits get their hands dirty.',
      more: `The name means “the middle yard”. For forty years there were three in a row in this narrow bay, Vågen.

The fish merchants had a whole fleet of small sailing ships, which went north every winter to buy cod. Speed did not matter much, so some of them used sails until the 1950s. The rest of the year they lay here, and had to be scraped, tarred and mended.

Ordinary work stopped in 1978. In 1984 the museum took over and started again, and the yard has been a protected monument since 2018. Look out for the crooked planks: they are cooked in steam until they bend.`,
      source: 'https://no.wikipedia.org/wiki/Mellemv%C3%A6rftet',
    },
    grip: { at: [-11.18, -11.72, 1.25],
      name: 'Grip, the village in the sea',
      icon: '🏝️',
      fact: 'Far out at sea lies a village on a rock, about 14 kilometres from town. It was once Norway’s smallest municipality. The last people who lived here all year left before Christmas in 1974. In summer the houses fill up again.',
      more: `We have moved Grip closer, or you would need binoculars. The highest point is about ten metres above the waves, and there a small [stave church](gripchurch) has stood since around 1470. Twice, in 1796 and in 1804, storm floods took nearly everything else.

People lived here because the cod did too. In the best weeks of winter there could be 2,000 fishermen on the island. There is no spring or stream, so rain is collected from the roofs, and the summer people take their washing to town.

A boat goes out from Kristiansund in summer. The old school is an inn, and many of the houses belong to families who once lived in them.`,
      source: 'https://en.wikipedia.org/wiki/Grip,_Norway',
    },
  },
  secrets: {
    woman: {
      name: 'One woman for all of them',
      icon: '🧕',
      difficulty: 'easy',
      clue: 'She stands on the pier with one hand on her hip and something flat in the other. She has waited long enough.',
      fact: 'The statue on the pier is Klippfiskkjerringa, “the klippfisk woman”. The merchants became rich on [klippfisk](klippfisk), but much of the hard work was done by women. They washed the cod, carried it out on the rocks and turned it. [Queen Sonja](sonja) unveiled her in 1992.',
      more: `Drying took four to six weeks, or longer if the weather was bad. In the season up to 150 people could be at work around a single wharf, many of them women and children. Every fish was lifted again and again.

The merchants got big houses and streets with their names. It took until 1992 before the women got a statue. She was made by Tore Bjørn Skjølsvik, and has the best spot in town: everybody who comes with the ferry walks past her.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/klippfiskkjerringa',
    },
    fishan: {
      name: 'Fru Moe’s bicycle',
      icon: '🍟',
      difficulty: 'easy',
      clue: 'Something is frying near the pier, and it does not come from Norway. The seagulls have noticed too.',
      fact: 'Ask for “fishan” and you get fish and chips. Elvira Moe, born in Britain and married to a local sailor, sold it from a tray on her bicycle in the late 1940s. Her stall from around 1950 is said to be the first fish and chips shop in Norway.',
      more: `The first shop was a caravan painted blue. Everybody called her Fru Moe, Mrs Moe, and a local band has written a song about her. The band is called Fish and Chips Band, of course.

The first stall burned down in 1972, but there is still a Fishanbua by the harbour. Fishan is the taste of a Saturday night in Kristiansund, and you put vinegar on it, as in England.`,
      source: 'https://lokalhistoriewiki.no/Fishanbua',
    },
    paint: {
      name: 'The paintbox',
      icon: '🎨',
      difficulty: 'medium',
      clue: 'In a row of houses below the white tower, one man has far too many buckets.',
      fact: 'Bombs destroyed about 800 of the town’s 1,300 buildings in 1940. The new houses were simple and all alike, so they were painted in strong, clear colours, planned street by street. People called the town Malerskrinet, “the paintbox”.',
      more: `Many of the first new houses went up during the war, when there was little to build with. The architect [Arne Korsmo](korsmo) worked for the town from 1940 to 1942, and he is given much of the credit for the colours.

The idea was that no house should be alone: each colour was chosen to go with the ones next door. Then people repainted, usually in white or grey, and the paintbox began to fade. The town is now trying to get its colours back.

Omveien, the street you see here, is known as one where the owners have kept them.`,
      source: 'https://www.kristiansund.kommune.no/_f/p1/ic5f86333-4922-4d9a-bd56-468da2edaf73/forprosjektbeskrivelse-fargepalett-for-den-polykrome-by-rev060218pdf.pdf',
    },
    letter: {
      name: 'North, not south',
      icon: '✉️',
      difficulty: 'medium',
      clue: 'A postman stands by a red box in the middle of town, and scratches his head over one single letter.',
      fact: 'Kristiansund and Kristiansand are two towns, one letter and half a country apart. Before Norway got postcodes in 1968, you had to write N for north or S for south after the name. Many people here still write “Kristiansund N”.',
      more: `Both towns are named after Danish kings called Christian, who ruled Norway too. Kristiansand is from the time of [Christian IV](christian4). Kristiansund had an older name, Fosna, and became a town under Christian VI in 1742.

The endings make sense if you know the words. “Sund” is a strait, the kind of water that a harbour ferry crosses. “Sand” is just sand.

If you book a flight, look twice. The airports are more than 500 kilometres from each other.`,
      source: 'https://en.wikipedia.org/wiki/Kristiansund_(town)',
    },
    rope: {
      name: 'Walking backwards',
      icon: '🪢',
      difficulty: 'hidden',
      clue: 'The longest and lowest house in town has room for a job where you never see where you are going.',
      fact: 'This shed from 1856 is 212 metres long and only about five metres wide. Rope was made here until around 1980: the strands were stretched out from end to end and twisted together. The longer the house, the longer the rope.',
      more: `A sailing ship needed kilometres of rope, and it had to be in one piece. In the old way of doing it, the rope maker had hemp around his waist and walked backwards down the shed, spinning as he went.

This was a modern place with machines, and it could lay a rope of 120 fathoms, about 220 metres. That is a little more than the house itself.

It is one of the few ropewalks in the country that still have all their machines. The streets around it are named after the trade: Banaveien after the walk, Reipslagergata after the rope makers.`,
      source: 'https://lokalhistoriewiki.no/wiki/Brunsvikens_Reperbane',
    },
    telegraph: {
      name: 'Text messages, 1809',
      icon: '🚩',
      difficulty: 'medium',
      clue: 'On the top of the town, next to the white tower, a mast is waving six arms at somebody far away.',
      fact: 'During the Napoleonic Wars Norway had a telegraph made of wooden flaps. A man on this hill read the signal from the next hilltop through a telescope, set his own six flaps the same way, and the message jumped on towards Trondheim.',
      more: `The hill is called Varden, “the beacon”, and has been a lookout for centuries. Denmark and Norway were at war with Britain, and warships could turn up at any time.

Each of the six flaps could point up, down or straight out, which makes 729 different signals. The meaning was in a code book. The stations stood about four kilometres apart, all along the coast, with three men at each. They worked from before sunrise until after sunset, and hoped for no fog. In the south a message could travel from Oslo to Kristiansand in 45 minutes.

It was all over in 1814. The white tower next door was first built in 1892, for the town’s 150th birthday. You can climb it, and on a clear day you see Grip.`,
      source: 'https://snl.no/den_optiske_telegrafen',
    },
    fire: {
      name: 'The smallest fire engine in the world',
      icon: '🚒',
      difficulty: 'hidden',
      clue: 'Out on the village in the sea something is smoking. Help is on its way, and it is very, very small.',
      fact: 'On Grip the houses stand so close that you have to walk sideways between some of them. So in 2011 the firemen in Kristiansund built the island a fire engine that fits: a red cart, pulled by hand. They called it the smallest in the world.',
      more: `There is no motor in it, on purpose. A motor might refuse to start on the one day it was needed, and anybody on the island can pull a cart.

It carries a pump that drinks seawater, of which there is plenty, and twelve hoses of 25 metres each. The island is so small that they reach everywhere.

Wooden houses, wind, and no fire station within an hour: a fire was what people here feared most. Cameras that can see heat now watch the village, and the fire station in town keeps an eye on the screen.`,
      source: 'https://brannredning.no/verdens-minste-brannbil-pa-grip/',
    },
    tahiti: {
      name: 'Welcome to Tahiti',
      icon: '🌴',
      difficulty: 'medium',
      clue: 'On the smallest of the four islands somebody has put on a flower necklace. It is eleven degrees and raining a little.',
      fact: 'The island of Innlandet is the oldest and smallest part of town. Everybody here calls it Tahiti. Its neighbour Nordlandet is called Morocco. Nobody seems to be quite sure why.',
      more: `The people of Tahiti have their own wharf, Tahitibrygga, and a music festival, Tahitifestivalen. Palm trees are not included.

The bombs of 1940 hardly touched the island, so this is where you see what the town looked like before: crooked lanes, wooden houses from the 18th and 19th centuries, and a customs house from the middle of the 17th.

Next to it stands Dødeladen, “the death barn”, where it is very pleasant to have dinner. The name comes from a club that met there. Islanders and sailors paid in a small sum every year, and were sure of a decent funeral.`,
      source: 'https://lokalhistoriewiki.no/wiki/Innlandet_i_Kristiansund',
    },
  },
  topics: {
    ippes: {
      name: 'Jappe Ippes',
      when: 'Dutch merchant, about 1655–1720',
      text: 'A skipper from the Netherlands who noticed that this coast had everything: cod, bare rocks, sun and wind, and a sheltered harbour. In 1691 the king gave him the right to make and sell klippfisk. He is the first we know of who did it on a large scale in Norway. In 1699 it was over, and he ended up as a farmer on an island nearby. The fish stayed.',
      source: 'https://snl.no/Jappe_Ippes',
    },
    orpheus: {
      name: 'Orpheus',
      when: 'A singer in a Greek myth',
      text: 'Orpheus sang so beautifully that he was allowed to fetch his dead wife Eurydice back from the underworld. There was one condition: he must not turn round to look at her on the way. He did, of course. Many operas have been written about him, for who could be a better hero for singers?',
      source: 'https://en.wikipedia.org/wiki/Orpheus',
    },
    korsmo: {
      name: 'Arne Korsmo',
      when: 'Architect, 1900–1968',
      text: 'One of the best-known modern architects in Norway. He drew white, light villas in Oslo in the 1930s, and was married to the designer Grete Prytz Kittelsen, who made enamel bowls in bright colours. He came to Kristiansund just after the bombs, to help build it up again.',
      source: 'https://en.wikipedia.org/wiki/Arne_Korsmo',
    },
    gripchurch: {
      name: 'Grip stave church',
      when: 'Around 1470',
      text: 'One of the smallest churches in Norway, only twelve metres long, and one of the most remote. Stave churches are built around upright wooden posts, like a ship turned upside down. This one is boarded up on the outside and painted red. The altarpiece is from the Netherlands, and legend says it was a gift from a princess who was saved in a storm. There is no graveyard: the island is too bare to dig in.',
      source: 'https://en.wikipedia.org/wiki/Grip_Stave_Church',
    },
  },
})

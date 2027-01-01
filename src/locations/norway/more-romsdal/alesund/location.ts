import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Ålesund',
  kind: 'city',
  tagline: 'It burned down in one night and came back with turrets, flowers and dragons.',
  coords: [62.472, 6.155],
  was: ['rollo', 'klippfisk', 'bonfire', 'seapark', 'town', 'aksla', 'tunnel'].map((id) => `norway/alesund#${id}`),
  secrets: {
    rollo: {
      name: 'A kiss for the king',
      icon: '👑',
      difficulty: 'medium',
      clue: 'The big Viking in the park has never liked bending down.',
      fact: 'Rollo the Viking got Normandy from the king of France in 911. He was asked to kiss the king’s foot in return, and refused. The legend says one of his men did it instead, but lifted the foot so high that the king fell over.',
      more: `Norwegians call him Gange-Rolv, “Rolf the Walker”, because he was said to be too big for any horse. The sagas make him a son of the earl of Møre, and people here will tell you he grew up on Giske, the flat green island just outside the town. Danes say he was Danish. Historians are not sure who is right.

There is less doubt about what came next. His great-great-great-grandson William crossed the Channel in 1066 and conquered England.

The statue in Ålesund’s town park was a present from the city of Rouen in 1911, when Normandy turned 1,000.`,
      source: 'https://snl.no/Gange-Rolv',
    },
    room47: {
      name: 'A room with a lamp',
      icon: '🛎️',
      difficulty: 'easy',
      clue: 'Breakfast in bed is easy to order here. Bringing it is another matter.',
      fact: 'The red and white lighthouse at the end of the breakwater is a hotel room. It is number 47 of a hotel in the town, but stands out here on its own. The bathroom is at the bottom, and the bed upstairs.',
      more: `The lighthouse is called Molja, which simply means “the pier”. For more than 150 years it has shown ships the way into the harbour.

The architects of [Snøhetta](snohetta), who also drew the opera house in Oslo, had a small problem to solve: the walls are round, and furniture is not. So nearly everything in here is made to measure.

There is just the one room, and guests come from all over the world to sleep in it. When there is a storm, they get a good deal of sea for their money.`,
      source: 'https://www.visitnorway.com/listings/molja-lighthouse/235108/',
    },
    devold: {
      name: 'One sheep, two jumpers',
      icon: '🧶',
      difficulty: 'medium',
      clue: 'Across the water stands a red factory with teeth on its roof. A sheep is waiting outside.',
      fact: 'Devold began in Ålesund in 1853, with knitting machines from Germany, and moved across the water to Langevåg. [Fridtjof Nansen](nansen) wore its wool when he crossed Greenland on skis in 1888.',
      more: `Ole Andreas Devold sold mittens, hats and underwear to fishermen. They were hard customers: wool stays warm even when it is wet, and they would soon tell you if it did not.

His blue jumper with the small white dots is called Islender, “the Icelander”. It has hardly changed. The company says that Nansen’s men had it with them on the ice, and that [Roald Amundsen](amundsen)’s expedition packed it for the South Pole in 1911.

The old factory in Langevåg is full of shops today. Real sheep, by the way, are shorn in spring or autumn, and nobody knits them anything.`,
      source: 'https://www.devold.com/en-de/explore/polar-history/',
    },
    klippfisk: {
      name: 'Bring in the washing',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'Those are not towels on the rocks. A cloud would be very bad news.',
      fact: '[Klippfisk](klippfisk), “cliff fish”, is cod that is split, salted and dried, once on bare rocks by the sea. Rain could ruin it, so at the first drops everyone ran to pile it up under a lid. Today it dries indoors.',
      more: `Kristiansund, further up the coast, was the first big klippfisk town. After the [Second World War](war) the trade moved to Ålesund and its neighbours, where drying tunnels ran on electricity and did not mind the weather.

Hardly any of it stays at home. It goes to Portugal and Brazil, where it is called bacalhau and belongs on the table at Christmas and Easter. Ships came back with ideas, and so the local party dish in rainy [Sunnmøre](sunnmore) is a red stew with tomato, onion, potatoes and olive oil: [bacalao](bacalao).`,
      source: 'https://www.vitimusea.no/en/utstillingar/sunnmoere-clipfish-english',
    },
    bonfire: {
      name: 'Slinningsbålet',
      icon: '🔥',
      difficulty: 'hidden',
      clue: 'A pile of pallets on an islet, far too neat to be rubbish. Come back when it is dark.',
      fact: 'Every midsummer the young people of Slinningen build a bonfire as tall as a tower block, by hand, from old wooden pallets. In 2016 it measured 47.4 metres: a world record at the time.',
      more: `The builders are between about 13 and 22 years old. They start on 1 May and work every evening after school, in all weathers, until the Saturday closest to midsummer. There are no cranes: every pallet is hoisted with ropes and muscle. The boss is the one with the most experience.

Then somebody has to light it. The fire takes its time to spread through the whole tower. When it finally falls, the crowd cheers and hundreds of boats sound their horns.

Midsummer is called [Sankthans](sankthans) in Norway, and nearly every beach has a small fire. This one is not small. Others have since built higher, which people in Ålesund mention only if you ask.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/slinningsbalet-slinning-bonfire',
    },
    eagle: {
      name: 'The eagle in the window',
      icon: '🦅',
      difficulty: 'hidden',
      clue: 'The grey church has bright glass over its door. One of the figures in it looks hungry.',
      fact: 'Ålesund Church burned down in 1904 and was rebuilt in stone by 1909. The three windows over the main door were a present from [Kaiser Wilhelm II](kaiser). He put [St Olav](olav) in the middle, the town’s arms on one side, and the eagle of his own family on the other.',
      more: `It is hard to say that the Kaiser did not sign his gifts.

Before the fire the church faced the other way, with the altar in the east, as is the custom. The new one was turned round, so that people could come in out of the west wind. In Ålesund that is a good enough reason.

There were 63 entries in the competition to design it. The young architect Sverre Knudsen won. [King Haakon VII](haakon) laid the first stone in July 1906, on his way home from being crowned in Trondheim, and the walls are of marble from further up the coast.

Inside, the painter Enevold Thømt covered the wall round the choir with frescoes.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ålesund_kirke',
    },
    swan: {
      name: 'The swan will see you now',
      icon: '🦢',
      difficulty: 'medium',
      clue: 'A white bird hangs over a door by the canal. She is good with colds.',
      fact: 'The Swan Pharmacy by the canal was finished in 1907, three years after the fire. The rooms inside are the best kept from that time in Ålesund. Today it is a museum of [Art Nouveau](jugend), and [Queen Sonja](sonja) opened it in 2003.',
      more: `Why a swan? Old pharmacies in Norway were often named after animals. The first of them all, in Bergen in 1595, was a Swan. Oslo got a Swan too, Kristiansand an Elephant and Trondheim a Lion.

The architect was Hagbarth Schytte-Berg. The shop was on the ground floor, and the pharmacist’s own dining room is still there to see. In 1984 this became the first Art Nouveau building in the town to be protected by law.

There is no medicine for sale any more. For a cold you will have to go somewhere else.`,
      source: 'https://en.wikipedia.org/wiki/Jugendstilsenteret',
    },
  },
  sights: {
    seapark: {
      name: 'Atlanterhavsparken, lunch under water',
      icon: '🤿',
      fact: 'The aquarium west of Ålesund has a tank so big that a diver goes down into it with lunch. The visitors sit in front of the glass and watch cod, halibut and other big fish crowd round for their share.',
      more: `The fish are all neighbours: they live in the sea right outside, too. The water is pumped in, unfiltered, from a point 800 metres from the shore. It is cold, so the diver dresses for it.

A halibut is a flat fish that can grow longer than a grown-up person and weigh more than 200 kilos. It is a good idea to stay friends with it.

The bucket has been stolen here for the sake of the story. What else lives in [the aquarium](aquarium)? Go outside and look for the ones in black and white.`,
      source: 'https://en.wikipedia.org/wiki/Atlantic_Sea-Park',
      at: [9.55, 8.65, 0.7],
      size: [2.2, 1.2],
    },
    town: {
      name: 'The town that was built at once',
      icon: '🏰',
      fact: 'On 23 January 1904 a storm drove a fire through wooden Ålesund. Some 10,000 people lost their homes in one winter night, yet only one person died. Three years later a new town stood here, in stone and in the latest fashion: [Art Nouveau](jugend).',
      more: `The fire began at about two in the morning in a fish cannery. By the next day around 850 houses were gone. The one who lost her life was an elderly woman. She had got out, but is said to have gone back for something she had forgotten.

Help came from all over Europe. [Kaiser Wilhelm II](kaiser) of Germany knew the town from his summer cruises, and sent four ships with food, medicine, blankets and builders.

Wooden houses were now forbidden in the centre. Around 50 architects and master builders set to work, many of them young and just back from studies abroad. That is why nearly the whole centre is from the same few years, with turrets, flowers, faces and dragons on the walls.`,
      source: 'https://www.lifeinnorway.net/alesund-city-fire/',
      at: [2.1, 6.9, 1.9],
      size: [3.4, 2.8],
    },
    aksla: {
      name: 'Aksla, 418 steps up',
      icon: '🥾',
      fact: 'From the town park 418 steps climb to the top of Aksla, the hill in the middle of town. The café up there is called Fjellstua, “the mountain lodge”, and has a view of the sea on one side and the Sunnmøre Alps on the other.',
      more: `It takes most people 15 to 25 minutes. Some locals run it before breakfast. There is also a road up the back, which nobody will mention until you have arrived, red in the face.

Those who count the steps rarely agree. You will hear 408 and 423 as well. The official number is 418, and it has become the name of the restaurant.

The peaks to the east rise straight from the fjords to more than 1,500 metres. In spring people ski down them with the sea at their feet.`,
      source: 'https://www.visitnorway.com/listings/mount-aksla-in-alesund/13893/',
      at: [-4.35, 4.1, 3.1],
      size: [2.8, 2.8],
    },
    tunnel: {
      name: 'The road under the sea',
      icon: '🚇',
      fact: 'In 1987 the islands outside Ålesund were joined to the town by road, under the sea. The tunnels go down to 140 metres below the surface: halfway, there is a fjord, fish and all, above your car.',
      more: `Before that, everything went by boat: the shopping, the school, the doctor, and the plane, since the airport is on one of the islands. If the wind was too strong, you stayed at home.

The tunnels were among the first of their kind in Norway, and [King Olav V](olav5) opened them. They worked so well that the country kept digging. Today there are more than 30 road tunnels under Norwegian fjords. The deepest one open to cars goes almost 300 metres down.`,
      source: 'https://en.wikipedia.org/wiki/Vigra_Fixed_Link',
      at: [-6.8, 7.5, 0.8],
      size: [2.4, 2.6],
    },
    giske: {
      name: 'Giske, a church of marble',
      icon: '⛪',
      fact: 'The little church on Giske is from the 1100s, and the only one in Norway built entirely of marble. The stone came by boat, and nobody knows from where. You have to look closely to see it: the walls are painted white.',
      more: `Giske is a small, flat island, but in the Middle Ages one of the most powerful families in the country lived here. The church was their private chapel.

In 1345 the Pope decided that anyone who came to this church on certain holy days would be let off 100 days of punishment for their sins. Pilgrims came. There are small crosses scratched into the east wall, and people here call them kissing crosses.

Later the family died out, the roof fell in, and the church stood as a ruin. A new owner of the island had it repaired in 1756.

When the white paint went on we do not know. The builder’s face is our own guess.`,
      source: 'https://snl.no/Giske_kirke',
      at: [6.85, 11.6, 1.45],
      size: [1.6, 1.8],
    },
    alnes: {
      name: 'Alnes, the lighthouse that had to be dim',
      icon: '🕯️',
      fact: 'In 1853 the fishermen at Alnes got a light to find their way home by: three tallow candles. It was not allowed to be brighter, or ships might have taken it for the big lighthouse on [Runde](runde). The tower that stands here now can be seen 27 kilometres away.',
      more: `Alnes was once the biggest fishing village in [Sunnmøre](sunnmore). The candles burned for only a couple of months in the middle of winter, and after eight years they were given up.

Then came a lamp hoisted up a pole, and then a house for a keeper, because it was hard to find anybody for the job without one. Today’s tower is the fourth light on the point. It has looked after itself since 1982.

Visitors may climb the stairs for a view of nothing but sea. In the keeper’s house there is a café, and it is known for its cakes. They are not dim at all.`,
      source: 'https://snl.no/Alnes_fyr',
      at: [9.9, 10.98, 1.6],
      size: [1.3, 1.1],
    },
  },
  topics: {
    jugend: {
      name: 'Art Nouveau, or Jugendstil',
      when: 'The fashion of about 1890–1910',
      text: 'A style that said goodbye to straight copies of old palaces and took its lines from nature: curling stems, flowers, waves and birds. The French called it Art Nouveau, “new art”, the Germans and Norwegians Jugendstil, “the young style”, after a magazine called Jugend. In Ålesund it was mixed with a love of all things Viking, so look for dragons and knots among the flowers, and faces above the doors.',
      source: 'https://www.lifeinnorway.net/alesund-city-fire/',
    },
    kaiser: {
      name: 'Kaiser Wilhelm II',
      when: 'German emperor, 1859–1941',
      text: 'He loved the Norwegian fjords and sailed here on his yacht nearly every summer for 25 years. After the fire in 1904 he sent ships with help to Ålesund, and a street in the town is named after him. The last cruise ended in a hurry in July 1914, when the First World War was about to begin. He lost his throne in 1918.',
      source: 'https://en.wikipedia.org/wiki/%C3%85lesund_fire',
    },
    aquarium: {
      name: 'Atlanterhavsparken',
      when: 'The Atlantic Sea-Park, since 1998',
      text: 'Ålesund’s aquarium stands on the shore at Tueneset, about three and a half kilometres from the centre, with the open sea outside. It shows the life of the Norwegian coast, and the largest tank holds about four million litres of seawater. Outside there are otters, seals and penguins. The penguins are the only ones who are not local: none live wild in the northern half of the world, apart from a few at the equator.',
      source: 'https://en.wikipedia.org/wiki/Atlantic_Sea-Park',
    },
    sankthans: {
      name: 'Sankthans',
      when: 'Midsummer’s Eve, 23 June',
      text: 'The evening before the feast of St John the Baptist, “Sankt Hans” in Norwegian. It falls just after the longest day of the year, when it hardly gets dark. All along the coast people light fires by the water, grill sausages, and put on a warm jumper, because it is only June.',
      source: 'https://www.fjordnorway.com/en/see-and-do/slinningsbalet-slinning-bonfire',
    },
  },
})

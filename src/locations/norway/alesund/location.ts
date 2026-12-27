import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Møre & Romsdal',
  kind: 'area',
  tagline: 'Ålesund with its turrets on the islands, waterfalls in the fjords, and a mountain that everybody keeps an eye on.',
  coords: [62.47, 6.15],
  secrets: {
    puffin: {
      name: 'Not a fish',
      icon: '🪙',
      difficulty: 'easy',
      clue: 'On the bird island in the south-west, somebody with an orange beak keeps going down for more.',
      fact: 'The Dutch ship Akerendam sank off the bird island of Runde in 1725, on her first voyage. In 1972 three sports divers looked under the waves there and found about 57,000 gold and silver coins.',
      more: `The ship was on her way to Batavia, now Jakarta in Indonesia, with money to buy spices and other goods. She was caught in a storm in March, and nobody on board survived.

The divers were two Swedes and a Norwegian. They kept about two thirds of the treasure. The rest was shared between the Norwegian and the Dutch state.

Most visitors come to Runde for the birds. The puffins arrive in April to nest in burrows in the steep grass, and fly in from the sea in the evening. Like many seabirds they have become fewer, and nobody may walk in their nesting areas in the breeding season. In winter they are far out at sea. The black and white birds you can see all year, at [the aquarium](aquarium) in town, are penguins.`,
      source: 'https://en.wikipedia.org/wiki/VOC_ship_Akerendam',
    },
    ladder: {
      name: 'Nobody at home',
      icon: '🪜',
      difficulty: 'medium',
      clue: 'A farm sits on a shelf high above the fjord. The front door is a ladder, and the taxman is due.',
      fact: 'The farm Skageflå lies on a ledge about 250 metres above the Geirangerfjord. At one time the only way up was a ladder. They say that when the tax collector came, the farmer simply pulled it up.',
      more: `It sounds like a mad place for a farm, but there was grass, sunshine, and fish in the fjord below. Skageflå was once among the richest goat farms in the area. Everything else had to be carried up from a boat.

Small children were tied to a rope while the grown-ups worked, so that they could play without going over the edge.

Skageflå was left in 1916, and the last of the ledge farms were given up later in the century. In 1993 the farm had visitors again: King Harald and Queen Sonja celebrated their silver wedding there, with guests, up on the ledge.`,
      source: 'https://en.wikipedia.org/wiki/Skagefl%C3%A5',
    },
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
    klippfisk: {
      name: 'Bring in the washing',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'Those are not towels on the rocks. A cloud would be very bad news.',
      fact: 'Klippfisk, “cliff fish”, is cod that is split, salted and dried, once on bare rocks by the sea. Rain could ruin it, so at the first drops everyone ran to pile it up under a lid. Today it dries indoors.',
      more: `Kristiansund, further up the coast, was the first big klippfisk town. After the Second World War the trade moved to Ålesund and its neighbours, where drying tunnels ran on electricity and did not mind the weather.

Hardly any of it stays at home. It goes to Portugal and Brazil, where it is called bacalhau and belongs on the table at Christmas and Easter. Ships came back with ideas, and so the local party dish in rainy Sunnmøre is a red stew with tomato, onion, potatoes and olive oil: [bacalao](klippfisk).`,
      source: 'https://www.vitimusea.no/en/utstillingar/sunnmoere-clipfish-english',
    },
    xbow: {
      name: 'The ship that is on backwards',
      icon: '🚢',
      difficulty: 'medium',
      clue: 'One ship by the town has a very strange nose. The captain does not seem worried about his coffee.',
      fact: 'Shipbuilders in Ulsteinvik turned the bow of a ship the other way round. Instead of climbing each wave and crashing down, the X-BOW slices through it. The first ship with one was delivered in 2006.',
      more: `Norway’s sailors were sceptical, since a ship had leaned forward at the front for a few hundred years. In the test tank it did what it promised: less slamming, less rocking, and a crew that could sleep. You can find the shape on the back of the Norwegian 100-kroner note.

The captain’s chair comes from the same coast. In Sykkylven Jens Ekornes began making furniture springs in 1934, and the Stressless recliner followed in 1971. Ships and armchairs may seem an odd pair, but both grew out of small workshops by the fjord, and a certain [local stubbornness](sunnmoring).`,
      source: 'https://ulstein.com/news/ulstein-x-bow-how-it-started',
    },
    jazz: {
      name: 'Blue notes, red roses',
      icon: '🎺',
      difficulty: 'easy',
      clue: 'In the town on the shore in the north-east, three people on a stage are waiting for somebody to say “one, two, three, four”.',
      fact: 'In 1961 the jazz club in the small town of Molde held a festival. It has become one of the oldest jazz festivals in the world, and for a week every July a quiet fjord town stays up far too late.',
      more: `The club called itself Storyville, after a part of New Orleans. Miles Davis has played here, and so have many of the other great names of jazz. In 2024 about 60,000 came to listen.

For the rest of the year Molde is known as the Town of Roses. The mountains keep the cold wind out, and the sea keeps the winters mild, so roses do well here, surprisingly far north. There is a rose garden on the roof of the town hall.`,
      source: 'https://snl.no/Moldejazz',
    },
    crack: {
      name: 'The mountain with a pulse',
      icon: '📡',
      difficulty: 'hidden',
      clue: 'High on a slope there is a dark line, and somebody has put instruments along it.',
      fact: 'The mountain Åkerneset has a crack that grows by a few centimetres a year. One day a part of it will fall into the fjord and send out a huge wave. So it is one of the most closely watched mountains in the world.',
      more: `Lasers, GPS, radar and instruments deep in the rock measure it at all hours, and a report is published every week. A slope like this moves faster and faster before it lets go. The geologists expect to see that several days ahead, in time to get people up from the shore in Geiranger, Hellesylt and the other villages.

Nobody can say when it will happen. It may not be in our lifetime.

The film The Wave (Bølgen) from 2015 is built on this. In the film the scientists get ten minutes. The real ones have planned for three days.`,
      source: 'https://www.nationalgeographic.com/environment/article/akernes-rockslide-tsunami-norway',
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
    sisters: {
      name: 'The Seven Sisters',
      at: [-3.4, -7.3, 5.1],
      size: [3, 3.4],
      icon: '💐',
      fact: 'In the Geirangerfjord seven waterfalls run side by side: the Seven Sisters. The fall across the fjord is called the Suitor. The story goes that he proposed to all seven, got seven refusals, and took to drink.',
      more: `Look at the Suitor from a boat and you may see why. The water splits around a rock, and the shape left in the middle looks very much like a bottle.

The longest drop of the Sisters is about 250 metres. They are at their best in May and June, when the snow is melting in the mountains. In a dry autumn some of the sisters are not at home.

The Geirangerfjord has been a UNESCO World Heritage Site since 2005, together with the Nærøyfjord further south.`,
      source: 'https://en.wikipedia.org/wiki/Seven_Sisters_Waterfall_(Norway)',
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
    trollstigen: {
      name: 'Trollstigen, the troll’s ladder',
      icon: '🚌',
      fact: 'Eleven hairpin bends up a mountainside, built by hand over eight years and opened by King Haakon in 1936. The grey wall behind is [Trollveggen](trollwall), the tallest vertical rock face in Europe.',
      more: `Each bend has a name, often that of the foreman whose team built it. The road is narrow, so when a bus meets a motorhome somebody has to reverse. There is a warning sign with a [troll](trolls) on it, and it may be the most photographed road sign in Norway.

In winter the road lies under metres of snow and is closed. It opens in spring, when the snowploughs have dug their way through.

The mountain does not always want visitors. In 2024 the road was shut because of falling rocks, and it opened again in July 2025 after a year of securing the slope.`,
      source: 'https://en.wikipedia.org/wiki/Trollstigen',
      at: [-9.5, -5.5, 4.2],
      size: [4, 5],
    },
    atlantic: {
      name: 'The Atlantic Road',
      icon: '🌊',
      fact: 'Eight bridges hop from rock to rock for 8.3 kilometres, right at the edge of the ocean. Seen from the right spot, the tallest one seems to end in mid-air. The builders met 12 hurricanes before it opened in 1989.',
      more: `The bridge is called Storseisundbrua. It bends and climbs at the same time so that ships can pass under it, and that is what plays the trick on your eyes.

Some people come on a calm evening for the sunset, others in an autumn storm to be hit by the sea. One of the other bridges has walkways along the sides for people who want to fish: cod, coalfish and mackerel pass below with the tide.

A quarter of the bill was paid by tolls. That was meant to take 15 years. It took ten, and then the toll booth was taken away.`,
      source: 'https://en.wikipedia.org/wiki/Atlantic_Ocean_Road',
      at: [-11.7, 6, 1.4],
      size: [5.4, 1.6],
    },
    tunnel: {
      name: 'The road under the sea',
      icon: '🚇',
      fact: 'In 1987 the islands outside Ålesund were joined to the town by road, under the sea. The tunnels go down to 140 metres below the surface: halfway, there is a fjord, fish and all, above your car.',
      more: `Before that, everything went by boat: the shopping, the school, the doctor, and the plane, since the airport is on one of the islands. If the wind was too strong, you stayed at home.

The tunnels were among the first of their kind in Norway, and King Olav V opened them. They worked so well that the country kept digging. Today there are more than 30 road tunnels under Norwegian fjords. The deepest one open to cars goes almost 300 metres down.`,
      source: 'https://en.wikipedia.org/wiki/Vigra_Fixed_Link',
      at: [-6.8, 7.5, 0.8],
      size: [2.4, 2.6],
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
    klippfisk: {
      name: 'Klippfisk and bacalao',
      when: 'Salted here, eaten there',
      text: 'Klippfisk is split cod that has been salted and dried until it is stiff as a board. It keeps for a long time, and must lie in water for a day or two before you cook it. Bacalao is the stew Norwegians make with it: tomato, onion, potato and oil. The word is Spanish for cod. Do not mix it up with stockfish, which is dried in cold wind without any salt.',
      source: 'https://www.visitnorway.com/things-to-do/food-and-drink/the-norwegian-cookbook/bacalao',
    },
    sunnmoring: {
      name: 'The sunnmøring',
      when: 'A person from Sunnmøre',
      text: 'Sunnmøre is the district around Ålesund. Its people have a name for being hard-working, inventive and very careful with money, and the rest of Norway tells jokes about it. They tell most of them themselves, since jokes are free. There is something in it: this small corner of steep mountains and little farmland is full of furniture factories, shipyards and fishing companies.',
      source: 'https://en.wikipedia.org/wiki/Sunnm%C3%B8re',
    },
    trollwall: {
      name: 'Trollveggen',
      when: 'The troll wall, about 1,100 metres',
      text: 'The wall is so steep that the top hangs out about 50 metres further than the foot. It was first climbed in 1965, by a Norwegian and a British team at almost the same time, on two different routes. Later people began to jump off it with parachutes. After several deaths that was banned in 1986. The jagged teeth on the top are said to be trolls who were caught by the sun.',
      source: 'https://en.wikipedia.org/wiki/Troll_Wall',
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

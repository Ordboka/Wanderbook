import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Svalbard',
  kind: 'city',
  tagline: 'Halfway from Norway to the North Pole. Mind the road signs.',
  // Really at 78° north, far off the map. The islet for it floats closer.
  pin: [-2.2, -18.05, 0.1],
  secrets: {
    bear: {
      name: 'Valid for all of Svalbard',
      icon: '🐻‍❄️',
      difficulty: 'easy',
      clue: 'A road sign that means exactly what it says.',
      fact: 'The warning sign at the edge of Longyearbyen has a plate underneath: “Valid for all of Svalbard”. Polar bears can turn up anywhere, so people who leave town carry flares to scare them off, and a rifle in case nothing else helps.',
      more: `The first rule is to not meet one. Bears are protected, and since 2025 you must stay at least 300 metres away, and 500 from March to June, for their sake as much as yours. If you come closer by accident, you back off, slowly. Then come the flares, which are bright and very loud. Shooting is the last way out, and every case is investigated.

You will see rifles on backs here, on students and on people out for a walk. Do not take them into the shop: there are signs about that too.

And the sign itself? In May 2022 it vanished overnight. A bear is not suspected.`,
      source: 'https://www.sysselmesteren.no/en/travel-in-svalbard/',
    },
    walrus: {
      name: 'Is there room for one more?',
      icon: '🦭',
      difficulty: 'easy',
      clue: 'A tonne of patience, lying on the ice with teeth like walking sticks.',
      fact: 'Hunters killed walruses here for 350 years. When they were protected in 1952, very few were left. Thirty years later there were about a hundred. In 2012 scientists counted again, and got 3,886. A walrus likes to rest close to other walruses. Very close.',
      more: `The tusks are teeth that never stop growing, and both males and females have them. They are good for pulling yourself up on the ice, and for settling who gets the best spot.

Lunch is mussels, thousands in one meal. The walrus finds them with its whiskers in the mud on the sea floor and sucks them out of their shells.`,
      source: 'https://polarresearch.net/index.php/polar/article/view/3202',
    },
    reindeer: {
      name: 'Built like a sofa',
      icon: '🦌',
      difficulty: 'easy',
      clue: 'Somebody is having lunch by the shore, and has been since June.',
      fact: 'The Svalbard reindeer is the smallest in the world: short legs, a round head and very thick fur. Summer is brief, so it eats nearly non-stop and stores the food as fat. In winter it saves its strength by moving as little as possible.',
      more: `It lives nowhere else on Earth. Nobody herds it, and there are no wolves here to run from, so it can afford those legs. It often strolls right through Longyearbyen, looking for something green.

People nearly hunted it out, until it was protected in 1925. Now the weather is the worry. When rain falls in winter it freezes to a lid of ice over the plants, and many go hungry.

It shares the valley with [dogs that pull carts](huskies).`,
      source: 'https://www.popsci.com/environment/smallest-reindeer-svalbard/',
    },
    shoes: {
      name: 'How many feet have you got?',
      icon: '🥾',
      difficulty: 'medium',
      clue: 'The doorstep of the red hotel is unusually well dressed.',
      fact: 'In Longyearbyen you take off your shoes at the door, also in hotels, at the museum and in the church. The habit comes from the miners, who would otherwise have carried coal dust in everywhere. Many places lend you slippers.',
      more: `The mines have closed, but the habit stays. Nobody has to explain it to Norwegians, who take off their shoes at home anyway. In a place with slush, mud and grit for much of the year, it is also just sensible.

So when you pack for the Arctic, think about the wool, the gloves and the hat. Then think about your socks, because everybody is going to see them.`,
      source: 'https://www.lifeinnorway.net/life-in-longyearbyen-facts/',
    },
    radio: {
      name: 'Shh, it is listening',
      icon: '📡',
      difficulty: 'medium',
      clue: 'A big ear in a small village. Please switch off your phone.',
      fact: 'Ny-Ålesund is a village of scientists where Wi-Fi and Bluetooth are banned. Nobody may use such radio transmitters within 20 kilometres without a licence. The antennas listen to faint signals from deep space, and your headphones would drown them out.',
      more: `The signals come from quasars, very bright and extremely distant objects in space. They are so far away that they seem to stand still. Antennas around the world listen to the same one at the same time. From the tiny difference in when the signal arrives, scientists work out where on Earth each antenna is, down to the millimetre.

That is how we know how fast the continents drift, and exactly how the Earth is turning, which the maps in your phone depend on. The phone you have just been asked to put in flight mode.`,
      source: 'https://nyalesundresearch.no/frequency-restrictions/',
    },
    airship: {
      name: 'Sixteen men and a terrier',
      icon: '🐕',
      difficulty: 'medium',
      clue: 'A tall mast with nothing tied to it since 1928.',
      fact: 'In May 1926 the airship Norge left this mast with 16 men and a small dog called Titina. They flew over the North Pole, dropped three flags, and landed in Alaska after about three days. The mast still stands in Ny-Ålesund.',
      more: `The flags were Norwegian, American and Italian, for the three men in charge: the explorer [Roald Amundsen](amundsen), Lincoln Ellsworth, who paid for much of it, and Umberto Nobile, who had built the airship. Titina was his dog, and went where he went.

Others had said they had reached the Pole before, on foot and by plane, but their claims have been doubted ever since. This may well have been the first trip that truly got there. In that case Titina was there before nearly everybody.

Norge was 106 metres long and filled with hydrogen, which burns easily. The cabin was about as big as a bedroom, and had no heating.`,
      source: 'https://frammuseum.no/polar-history/expeditions/the-norge-flight-1926/',
    },
    blubber: {
      name: 'The city that was not there',
      icon: '🐋',
      difficulty: 'medium',
      clue: 'Cold ovens on a beach. They were once the talk of Europe.',
      fact: 'In the 1600s Dutch whalers boiled whale fat into lamp oil at Smeerenburg, “Blubber Town”. Later books described a city of up to 18,000, with shops and a church. Then archaeologists dug: there had been room for about 200 men, and no church.',
      more: `The real place was hard and greasy work. In summer the ships caught whales close to land, and the fat was cut up and boiled in big copper pots over brick ovens. The oil lit lamps and made soap in the cities of Europe.

After a few decades there were hardly any whales left along the coast. The ships had to hunt out at sea, and the ovens went cold. The story about the town kept growing for another 200 years, with bakers selling warm rolls each morning.

You can still see the ovens: rings where burnt fat and sand have set as hard as concrete.`,
      source: 'https://publicdomainreview.org/essay/the-myth-of-blubber-town-an-arctic-metropolis/',
    },
    sun: {
      name: 'Sun, sun, come again!',
      icon: '🌞',
      difficulty: 'medium',
      clue: 'A staircase to a hospital that is gone. In the dark, somebody is waiting on it.',
      fact: 'The sun leaves Longyearbyen in October. On 8 March people gather at the old hospital steps, the children call “Sun, sun, come again!”, and around half past twelve the first rays hit the stairs. Then everybody eats buns.',
      more: `It is above the horizon from the middle of February, but tall mountains stand in the way. So the town agreed on one spot: the steps of the old hospital. The hospital was torn down, and the steps went with it. In 1992 new steps were built, only because of the sun.

Children dress up as suns, with yellow cardboard rays around their faces. The buns are solboller, “sun buns”, with yellow custard in the middle. The party lasts for a week.

By late April things have gone to the other extreme, and [the sun does not set](polarnight) again for four months.`,
      source: 'https://www.spitsbergen-svalbard.com/photos-panoramas-videos-and-webcams/spitsbergen-panoramas/longyearbyen/old-hospital-staircase.html',
    },
    fox: {
      name: 'Definitely a fox',
      icon: '🦊',
      difficulty: 'hidden',
      clue: 'Something ginger is sitting outside the brick house in Barentsburg. Check its papers.',
      fact: 'Cats are banned on Svalbard, to protect birds that nest on the ground and to keep out rabies. Yet a ginger tom named Kesha lived for years in Barentsburg, the Russian mining town. The story goes that he was registered as a fox.',
      more: `Whether that paper ever existed is hard to say, but everybody in Barentsburg knew Kesha, and visitors came to be photographed with him.

There are real foxes on Svalbard too: Arctic foxes, white in winter and brown in summer. They are about the size of a cat, which did not make it any easier for the officials.

Around 300 people live in Barentsburg. They have their own coal mine, a Lenin statue and one of the northernmost consulates in the world. No road goes there: you come by boat or by snowmobile.`,
      source: 'https://www.rbth.com/lifestyle/333096-meet-kesha-only-cat-in-the-entire-arctic-ocean-archipelago',
    },
    santa: {
      name: 'The mine with the light on',
      icon: '📮',
      difficulty: 'hidden',
      clue: 'A closed mine above the town, and a small red box below it. After dark there is a light up there.',
      fact: 'Children in Longyearbyen know where Santa lives: in the old mine 2b. On the first Sunday of Advent, in the pitch-dark, the town walks here with torches, the lights go on in the mine, and wishes are posted in a small red box.',
      more: `The mine closed in the 1960s, so it was free. In Norway Santa is a cousin of [the nisse](nisse), the little man in the barn, who is used to simple housing.

There used to be a much bigger postbox: a giant red one, set up in 2013 by a tour operator from Hong Kong. It was about nine metres tall, and its permission had run out. The council ordered it away in 2017.`,
      source: 'https://www.spitsbergen-svalbard.com/2024/12/02/advent-season-in-longyearbyen.html',
    },
  },
  sights: {
    vault: {
      name: 'The Global Seed Vault',
      icon: '🌾',
      fact: 'The world’s backup of its food plants. In frozen rock behind this door lie more than 1.4 million samples of seeds, from nearly every country. If a country loses its own seeds, it can come here and get them back.',
      more: `It has happened. One of the world’s great collections of wheat, barley and lentils was kept near Aleppo in Syria, and war made it impossible to work there. In 2015 the scientists asked for their seeds back. Boxes left the vault for Lebanon and Morocco, where the seeds were sown and harvested. Then new boxes were sent back here.

The vault opened in 2008. Norway owns the building, but not the seeds: each box still belongs to whoever sent it, and nobody else may open it. The rooms are kept at 18 degrees below zero. Should the power fail, the permafrost keeps them cold for a long time.

The glittering art over the door catches the midnight sun in summer, and glows by itself in winter.`,
      source: 'https://www.seedvault.no/news/withdrawal-of-icarda-aleppo-seeds-accomplished/',
      at: [8.4, -2.3, 2.4], size: [1.3, 2.2],
    },
    houses: {
      name: 'Houses on legs',
      icon: '🏠',
      fact: 'The ground here is frozen hundreds of metres down, and only the top metre or two thaws in summer. A warm house would melt its own foundations and sink. So the houses stand on poles, with cold air blowing underneath.',
      more: `The bright colours were planned by Grete Smedal, a colour designer from Bergen, so that the town would be a cheerful place in all that white and grey.

Around 2,500 people live in Longyearbyen, from about 50 countries. [No visa is needed](treaty). Most stay a few years. There is a school, a university centre and a kindergarten with a very serious fence.

You may have heard that it is illegal to die here. It is not. But coffins are no longer buried in the town, because frozen ground slowly pushes things up and preserves what lies in it. The very ill are flown to a hospital on the mainland. An urn with ashes can be buried here.

The frost is losing its grip as the climate warms, and many houses have had new, deeper legs.`,
      source: 'https://monocle.com/design/svalbard-architecture-arctic-building/',
      at: [2.7, -3.3, 1.7], size: [1, 1.3],
    },
    cableway: {
      name: 'The coal cableway',
      icon: '⛏️',
      fact: 'Coal is why there is a town at all. It rode in buckets on a cable, over the houses and down to the ships. The first line came in 1907 and the last stopped in 1987, but many of the wooden posts still march across the land.',
      more: `The town was started in 1906 by an American, [John Munro Longyear](longyear), and still carries his name.

The posts are protected now, so they may not be moved, even where one stands in somebody’s way.

The mines closed one after another. The very last Norwegian one, Mine 7, shut on 30 June 2025, with speeches and music. The town had stopped heating itself with coal, and there was no longer anybody next door to sell it to. That was the end of more than a hundred years. Today people here live off visitors and science.`,
      source: 'https://en.highnorthnews.com/business/end-of-norwegian-mining-on-svalbard-as-norways-last-coal-mine-closes/1110556',
      at: [5.2, -1.8, 2.4], size: [1.3, 1.2],
    },
    pyramiden: {
      name: 'Pyramiden, the town that stopped',
      icon: '🎹',
      fact: 'A Soviet mining town, named after the mountain. In the 1980s more than 1,000 people lived here, with a pool, a theatre and a grand piano. In 1998 the mine closed and they left. The piano and Lenin stayed.',
      more: `Pyramiden was a shop window for the Soviet Union, on land that belongs to Norway but is open to all who [signed the treaty](treaty). Food was free in the canteen, and there were hens, pigs and cows. They even shipped in black soil from the south, so that the square could have a real lawn and the greenhouse tomatoes.

The people left over a few months, not in one night, as the legend has it. But a good deal was left behind: sports gear, films, sheet music.

The cold preserves everything. A handful of people look after the place now, and there is a small hotel. The bust of Lenin still looks out over the square, down to the fjord. The gulls have moved into the window ledges.`,
      source: 'https://www.smithsonianmag.com/travel/soviet-ghost-town-arctic-circle-pyramiden-stands-alone-180951429/',
      at: [2.6, 5.4, 2.1], size: [2.6, 2.4],
    },
    glacier: {
      name: 'The glacier',
      icon: '🧊',
      fact: 'More than half of Svalbard is covered by glaciers. A glacier is snow that has been pressed into ice, and it is so heavy that it flows, slowly, down to the sea. There the front breaks off, with a noise like thunder.',
      more: `When a piece falls it is called calving, as if the glacier were a cow. Boats keep well away, because the wave can be tall, and ice can also shoot up from below.

The blue colour is real. Old ice has had its air bubbles squeezed out, and lets blue light through. Pick up a small lump and hold it in the water, and you can hear it crackle: that is very old air getting out.

Svalbard is among the places on Earth that are warming fastest, and most of the glaciers are shrinking.`,
      source: 'https://en.wikipedia.org/wiki/Svalbard',
      at: [-8, 11.2, 2.1], size: [2.6, 2.6],
    },
    svalsat: {
      name: 'The mountain that talks to satellites',
      icon: '🛰️',
      fact: 'The white domes on Platåberget are SvalSat, the world’s largest ground station for satellites. A satellite that circles over the poles passes here on every round, 14 times a day. Most places on Earth only get to say hello a few times.',
      more: `The first antennas came in 1997, and now there are more than 160. Under each dome stands a dish that follows its satellite across the sky. The dome is there to keep off the wind and snow.

So pictures of clouds, sea ice and forest fires land on this mountain first. They go on through two cables on the sea floor to the mainland, and out into the world. The next time you look at a weather map, there is a fair chance it has been to Svalbard.

It is a quiet neighbour. In Ny-Ålesund they listen to space too, but there even your phone has to keep its mouth shut.`,
      source: 'https://www.esa.int/ESA_Multimedia/Images/2024/08/KSAT_ground_station_in_Svalbard',
      at: [9, -8.7, 3.6], size: [2.6, 2.4],
    },
    barentsburg: {
      name: 'Barentsburg, and all those stairs',
      icon: '🪜',
      fact: 'Barentsburg is a Russian mining town on Norwegian land. From the quay a staircase of more than 200 steps leads up to the houses. At the top stands Lenin, near a sign that says “Our goal is communism”. About 300 people live here.',
      more: `The town is named after [Willem Barentsz](barentsz), and it was Dutch before it was Soviet. It was sold in 1932. Under the [Svalbard Treaty](treaty) a country may run a mine here, and Russia has kept this one going, although it has cost more than it has earned.

There is a school, a hospital, a sports hall and a small wooden chapel. The chapel is for the 141 people who died in August 1996, when a plane with miners and their families flew into a mountain just before landing. Nobody on Svalbard has forgotten that day.

There is no road to Longyearbyen. You come by boat, or by snowmobile. After Russia attacked Ukraine in 2022, fewer visitors do.`,
      source: 'https://en.wikipedia.org/wiki/Barentsburg',
      at: [11, -5.6, 2.5], size: [2.6, 1.6],
    },
    nyalesund: {
      name: 'Ny-Ålesund: please do not lock the door',
      icon: '🚂',
      fact: 'Ny-Ålesund is one of the northernmost villages in the world: some 35 people in winter, and over 100 in summer. The doors are left unlocked. If a polar bear comes strolling, you run into the nearest house, whoever lives there.',
      more: `Nearly everybody here is a scientist, or looks after scientists. They come from many countries, and they measure the air, the ice and the sea.

It began with coal. The little steam engine was built in Berlin in 1909, came here in 1917, and pulled coal from the mine down to the ships. In November 1962 an explosion killed 21 miners. It was not the first accident, and the mine was closed for good.

The engine stayed where it had stopped. In 2016 it was sent south for repairs, and since 2017 it has been back on its few metres of track, looking ready to go.`,
      source: 'https://polarjournal.net/from-berlin-to-svalbard-the-history-of-the-ny-aalesund-locomotive/',
      at: [9.45, 6.15, 1.5], size: [0.9, 0.9],
    },
  },
  topics: {
    longyear: {
      name: 'John Munro Longyear',
      when: 'Businessman from Michigan, 1850–1922',
      text: 'He came to Svalbard as a tourist in 1901 and saw black stripes in the mountains. Five years later his Arctic Coal Company from Boston began to dig, and built a camp called Longyear City. In 1916 he sold everything to Norwegians. They kept his name and added the Norwegian word for town: Longyearbyen, “the Longyear town”. It has nothing to do with the year being long, although by February many feel it might.',
      source: 'https://en.wikipedia.org/wiki/Longyearbyen',
    },
    treaty: {
      name: 'The Svalbard Treaty',
      when: 'Signed in Paris, 1920',
      text: 'For centuries Svalbard belonged to nobody. The treaty gave it to Norway, on conditions: people from all the countries that have signed may live and work here on equal terms, and it must not be used for war. As of 2026, 49 countries have joined. That is why you need neither a visa nor a permit to move here. You do need a job and a place to live, and most travel through mainland Norway, which has its own rules.',
      source: 'https://en.wikipedia.org/wiki/Svalbard_Treaty',
    },
    barentsz: {
      name: 'Willem Barentsz',
      when: 'Dutch navigator, about 1550–1597',
      text: 'He was looking for a short cut to China over the top of Russia. In June 1596 he found this instead, and named it Spitsbergen, “pointed mountains”. Then his ship froze fast in the ice off Novaya Zemlya. The crew built a hut from driftwood and planks, and got through the winter, but he died on the way home. The Barents Sea is named after him too.',
      source: 'https://en.wikipedia.org/wiki/Willem_Barentsz',
    },
    polarnight: {
      name: 'Polar night and midnight sun',
      when: 'Two seasons, more or less',
      text: 'The Earth leans, so the far north is turned away from the sun all winter and towards it all summer. In Longyearbyen the sun stays down from late October to the middle of February, and for much of that time it is as dark at noon as at midnight. From about 20 April to 23 August it never sets. Then people hang up very thick curtains.',
      source: 'https://www.spitsbergen-svalbard.com/spitsbergen-information/midnight-sun-polar-night.html',
    },
    huskies: {
      name: 'Huskies on wheels',
      when: 'June to September',
      text: 'Huskies want to run all year, and in summer there is no snow in the valley. So they pull a small cart with wheels instead of a sledge. The dog yards have lodgers: in June hundreds of eider ducks nest right beside the dogs. It sounds like a bad idea, but the dogs bark at foxes, and foxes are what steal the eggs.',
      source: 'https://en.visitsvalbard.com/things-to-do/husky-farm-visit-picnic-and-bird-watching-svalbard-villmarkssenter-p7305793',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Agder',
  kind: 'area',
  tagline: 'The south: white houses and warm rocks by the sea, deep forest behind, and somewhere in between a small wooden boat going tonk, tonk, tonk.',
  coords: [58.505, 7.67],
  was: ['norway/kristiansand#lindesnes', 'norway/kristiansand#under', 'norway/kristiansand#lookout', 'norway/kristiansand#steam'],
  secrets: {
    sheep: {
      name: 'Going home for the winter',
      icon: '🐑',
      difficulty: 'easy',
      clue: 'High up in the north-west there are clouds lying on the grass. One of them just said “baa”.',
      fact: 'All summer, sheep from the farms by the coast eat their way through the mountains of Sirdal. In September they are gathered and walked down again. About 5,000 arrive at the yearly festival, and none of them has a ticket.',
      more: `The animals have been on their own for months, over a very large area, so first they must be found. Farmers and helpers walk in long lines across the mountains, with dogs, and shout. The sheep know roughly what it is about.

Down in the valley they are sorted into pens by the tags in their ears. Then come the counting, the coffee and the comparing of lambs.

The mountains are shared with wild reindeer, who are not counted and do not attend the festival. In winter the valley fills up with skiers instead.`,
      source: 'https://www.visitnorway.no/reisemal/sorlandet/sirdal/',
    },
    steam: {
      name: 'The train that stayed behind',
      icon: '🚂',
      difficulty: 'easy',
      clue: 'White puffs are rising beside the river, north of Kristiansand.',
      fact: 'The narrow little railway to Setesdal opened in 1896 and closed in 1962. Two years later railway enthusiasts were already running trains on a piece of it. It became Norway’s first museum railway, and has steam engines from 1894.',
      more: `The rails are only 1,067 millimetres apart. That is cheaper to build and gets round tighter bends. From 1938 the ordinary railway had reached Kristiansand, and travellers to the valley had to change trains at Grovane, a little north of the city. When the line closed, it was the last narrow one in Norway in normal service.

Eight kilometres are in use again, along the river Otra. In summer you can ride in the old wooden carriages. It is not the fastest way to get anywhere, and nobody on board minds.`,
      source: 'https://snl.no/Setesdalsbanen',
    },
    brooklyn: {
      name: 'Eighth Avenue, Lista',
      icon: '🗽',
      difficulty: 'medium',
      clue: 'On the flat corner in the south-west somebody has come home with rather more than a suitcase.',
      fact: 'So many people from Lista went to work in New York, and so many came back, that the village of Vanse has a street called Brooklyn Square. The restaurant there is the 8th Avenue Diner. Once a year big American cars fill the village.',
      more: `At its height the Norwegian colony in Bay Ridge in Brooklyn counted some 55,000 people, many of them from this coast. Eighth Avenue was their high street. It was nicknamed Lapskaus Boulevard, after a Norwegian stew.

People went over to be sailors, carpenters and maids. Many stayed. Others came home after some years with American music, clothes, furniture and habits, and nobody at Lista thought that was strange, since the neighbours had done the same.

The festival is at the end of June. There is a street parade, country music and a gospel brunch, in a Norwegian village of about 2,000 people.`,
      source: 'https://en.wikipedia.org/wiki/Vanse',
    },
    privateers: {
      name: 'Pirates with a permit',
      icon: '📜',
      difficulty: 'medium',
      clue: 'In a tiny white harbour near Farsund they are looking out for guests. Preferably guests with a full cargo.',
      fact: 'At war with Britain from 1807, the king handed out letters that made it legal to capture enemy ships. The boats around the tiny harbour of Loshavn brought in 37. One of them, the Veiviseren, took 23, a Norwegian record.',
      more: `It is called privateering. Take a ship without the letter and you are a pirate. Take it with the letter and you may get a medal: two of the captains of the Veiviseren did.

The people of Loshavn were pilots. They knew every rock out here, and had small, fast boats. Farm boys and fishermen signed on too. The prizes were sold at auction, and some owners became very rich in a country where many went hungry.

Peace came in 1814 and it was over. About 200 people lived in Loshavn in the 1800s. Only a handful are left all year, among some of the best kept wooden houses on the coast.`,
      source: 'https://www.klikk.no/underholdning/da-norske-sjorovere-herjet-3986839',
    },
    krag: {
      name: 'A name for the south',
      icon: '🪧',
      difficulty: 'medium',
      clue: 'On an outer island west of Kristiansand a man with a straw hat is staring at a signpost. Something is missing.',
      fact: 'Norway had a north, a west and an east, but the south had no name. On 16 March 1902 the poet Vilhelm Krag suggested one in a newspaper: Sørlandet, “the South Land”. By 1913 it was in the encyclopedia. Everybody thinks it is ancient.',
      more: `Until then this coast was counted as part of the west. Krag’s own book of songs from here, from 1898, was called “Songs of the West”.

He was born in Kristiansand and thought that people at home had been taught to find their own landscape ugly. In the capital he used to stop in front of a painting of Ny-Hellesund, a harbour among bare islands, and feel proud when strangers admired it. If it had a name, he argued, people might start to see it.

It worked rather well. Parliament even renamed a railway: the Vestland line became the Sørland line, by 83 votes to 40. Krag spent his last years in Ny-Hellesund, in the landscape he had put on the map.`,
      source: 'https://www.dagbladet.no/kultur/da-krag-diktet-opp-sorlandet/65775853',
    },
    beaver: {
      name: 'Everybody else’s grandparents',
      icon: '🦫',
      difficulty: 'hidden',
      clue: 'In the forest in the north-east somebody is felling trees without an axe.',
      fact: 'By the late 1800s beavers had been hunted almost to nothing. Norway had about a hundred left, and the forests of Åmli were one of their last hiding places. In 1921 a pair from here moved to Sweden, by train, horse and boat.',
      more: `Sweden had been without beavers for fifty years. The two spent the winter in a zoo on the way, and then got a river of their own. It went well, others followed, and soon more countries wrote to ask for Norwegian beavers. Today there are about one and a half million in Europe.

It began with one landowner in Åmli who stopped all beaver hunting on his ground in the 1840s. Nobody quite knows why.

A beaver’s front teeth never stop growing, so it has to gnaw to keep them short. The dam makes a pond, and the pond hides the front door of the house, which is under water. The neighbours in Åmli are proud enough to have a beaver in their coat of arms.`,
      source: 'https://www.sciencenorway.no/environment/how-one-beaver-couple-helped-rebuild-an-entire-species/2657819',
    },
    lookout: {
      name: 'Two grey ships',
      icon: '📡',
      difficulty: 'hidden',
      clue: 'Not every cabin on a skerry has an aerial. This one, far out in the west, would rather not discuss it.',
      fact: 'On 20 May 1941 the German battleship Bismarck reached Norway’s south coast on its way to the Atlantic. Norwegians watching from the shore had the news sent to London, from a radio hidden near Flekkefjord.',
      more: `Norway was [occupied](war), and owning a secret transmitter could cost you your life. This one was at a farm called Helle, a little inland. The farmer, Gunvald Tomstad, had joined the Norwegian Nazi party on purpose, by agreement with London, so that nobody would search him. His neighbours thought he was a traitor, and he could not tell them. The radio operator, Odd Starheim, had been working there disguised as a farmhand.

A Swedish cruiser had also seen the ships that day. The British went looking, and a week later Bismarck was sunk. The battles cost lives on a scale that is hard to picture: about 1,400 on the British ship Hood, and over 2,000 on Bismarck. Starheim was lost at sea in 1943, aged 26.`,
      source: 'https://en.wikipedia.org/wiki/Gunvald_Tomstad',
    },
  },
  sights: {
    lindesnes: {
      name: 'Lindesnes lighthouse',
      icon: '🔥',
      fact: 'The southern tip of mainland Norway, and the country’s first lighthouse. In 1656 it was a wooden tower with 30 tallow candles in it. Sailors complained that they could not see it, and it was soon put out.',
      more: `For almost 70 years the point was dark again. In 1725 the light came back, now as an open coal fire. To stop captains confusing it with the lighthouse at Skagen in Denmark, there were two fires, the other on a hill a little further west. Somebody had to carry the coal up and keep it burning, all night, in the wind.

The tower standing there now is from 1915. It is made of cast iron and still in use. The lamp has not needed a keeper since 2003, but two of them still work there and look after the place. A sign tells you how far it is to the North Cape at the other end of the country: 2,518 kilometres by road. You are not expected to do it the same day.`,
      source: 'https://lokalhistoriewiki.no/wiki/Lindesnes_fyr',
    },
    under: {
      name: 'Under',
      icon: '🐟',
      fact: 'Europe’s first underwater restaurant, opened near [Lindesnes](lindesnes) in 2019. It is a 34-metre concrete tube, half on land and half on the seabed. Guests eat five metres down, by a window eleven metres wide.',
      more: `The name is a pun: “under” means the same as in English, but in Norwegian it can also mean “wonder”. The architects, [Snøhetta](snohetta), made the walls half a metre thick and the outside deliberately rough, so that seaweed and shellfish can settle there. In time the building should turn into a reef.

It is also a research station. Cameras and other instruments on the outside study how the fish behave around it. Nobody has asked the fish to review the restaurant.`,
      source: 'https://www.snohetta.com/projects/under',
    },
    mandal: {
      name: 'Mandal and its beach',
      icon: '🏖️',
      fact: 'Sjøsanden is 800 metres of fine sand with a pine wood behind it, right beside the little town of Mandal. It has been voted Norway’s best beach several times. Please note that the voters were Norwegian, and used to the temperature.',
      more: `The south is where Norway goes on summer holiday. July has long, light evenings, the sea may reach 20 degrees on a good day, and people discuss the water temperature the way others discuss football.

The beach slopes very gently, so small children can wade a long way out. The usual method for adults is to walk in slowly, stop at the knees, stop again at the waist, say something short, and go under.

The river beside the town, Mandalselva, lost all its salmon to acid rain. In 1997 people began to add lime to the water, a little every day, and the salmon came back.`,
      source: 'https://en.wikipedia.org/wiki/Sj%C3%B8sanden',
    },
    blindleia: {
      name: 'Blindleia',
      icon: '⛵',
      fact: 'A sheltered channel behind the islands, 20 kilometres long, from Lillesand towards Kristiansand. In the days of sail, ships lay up here for the winter. At the harbour of Brekkestø they were packed so tightly that you could cross the sound on foot.',
      more: `The coast is full of tiny harbours like Brekkestø, far out where the ships passed. A sailing ship needs the right wind and may have to wait days or weeks for it. So people out here made a living from pilots, inns, repairs and waiting.

Then came steam, which waits for nobody. The harbours emptied, and artists from Oslo found them around 1900. Now the pilots’ houses are holiday homes, worth more than most ships.

In summer the small passenger boat Øya goes the whole way in three hours. The captain is also the guide. It is full of [wooden motor boats](snekke) out here in July, and everybody waves to everybody.`,
      source: 'https://www.visitnorway.com/listings/brekkesto/27825/',
    },
    railbike: {
      name: 'The railway you pedal yourself',
      icon: '🚲',
      fact: 'The railway to Flekkefjord opened in 1904 and lost its trains around 1990. Now you can hire a bicycle for the rails and pedal 17 kilometres through the mountains. A third of the line is tunnel, so bring a torch and a jumper.',
      more: `The railway was built where no sensible person would put one, along a cliff above a lake and straight through whatever was in the way. The tunnels stay cold all summer.

A rail bike, or “dresin”, has four small wheels on the rails, two sets of pedals, and a bench for the ones who do not intend to help. You cannot steer it, and you need not. You also cannot overtake, so you had better like the family in front.

The trains stopped, but the line is protected as a piece of history, and the rails are still there.`,
      source: 'https://snl.no/Flekkefjordbanen',
    },
  },
  topics: {
    skerries: {
      name: 'Skerries',
      when: 'Skjær and holmer, in thousands',
      text: 'A skerry is a small, bare island of rock. Ice sheets ground this coast smooth, and the sea then filled in between the bumps. The belt of islands breaks the waves, so boats can travel in calm water behind them. The towns there, such as Lillesand, Grimstad and Arendal, grew rich on timber and wooden sailing ships. In 1884 Arendal was the leading shipping town in Norway, with about 500 ships. Then steam took over, and the white captains’ houses stayed as they were.',
      source: 'https://snl.no/Arendal',
    },
    snekke: {
      name: 'The snekke',
      when: 'Also called sjekte',
      text: 'A wooden motor boat, pointed at both ends, five to seven metres long. It began as a fishing boat with sails. In the 1910s it got an engine: one or two cylinders, a few horsepower, no hurry. Some 170 small workshops made them. The slow tonk-tonk-tonk carries far over calm water, and for a great many Norwegians it is simply the sound of summer.',
      source: 'https://www.woodenboat.com/online-exclusives/snekke',
    },
    lindesnes: {
      name: 'Lindesnes',
      text: 'The southern tip of mainland Norway. The first lighthouse was built here in 1656, to show ships the way in from the North Sea to the Skagerrak.',
      source: 'https://en.wikipedia.org/wiki/Lindesnes_Lighthouse',
      coords: [57.983, 7.047],
      across: 260,
    },
    grimstad: {
      name: 'Grimstad',
      text: 'A small white town by the sea between Kristiansand and Arendal. Henrik Ibsen came here as a boy to learn to be a chemist, and stayed for six years. The chemist’s shop is a museum now.',
      source: 'https://en.wikipedia.org/wiki/Grimstad_Municipality',
      coords: [58.34, 8.593],
      across: 180,
    },
  },
})

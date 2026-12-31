import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Kvaløya',
  kind: 'area',
  tagline: 'Whale Island: white beaches, sharp peaks, and one very successful fib about time.',
  coords: [69.69, 18.85],
  pin: [-10.1, -1, 0.3],
  secrets: {
    watches: {
      name: 'The island without time',
      icon: '⌚',
      difficulty: 'easy',
      clue: 'Someone has hung wristwatches on the railing of a bridge. Ask them what time it is.',
      fact: 'In June 2019 the news went round the world: Sommarøy, a fishing village where the summer sun never sets, wanted to abolish time. Watches hung on the bridge to prove it. Then it came out that a state tourism agency had planned the whole thing.',
      more: `A local hotel owner handed a petition to a member of parliament. CNN, The Guardian and Time magazine all told the story, and it was a lovely one: mow the lawn at 2 a.m., open the shop when you feel like it.

Two weeks later the broadcaster NRK revealed that Innovation Norway, which is paid by the state to attract visitors, was behind it, helped by an advertising firm. The agency apologised for not having said so. Many of the roughly 350 islanders had first heard of their own campaign in the news, and some called it nonsense.

The watches had to come down as well. They had become a danger to traffic.

One part is true: from late May to late July it really is light all night, and people really do paint the house at midnight.`,
      source: 'https://www.mynewsdesk.com/visitnorway/pressreleases/innovation-norway-apologises-for-sommaroey-story-2891178',
    },
    whales: {
      name: 'You should have been here earlier',
      icon: '🐋',
      difficulty: 'easy',
      clue: 'The water glitters with small silver fish. Somebody large has noticed.',
      fact: 'From about 2011, enormous shoals of herring spent the winter in Kaldfjord, on the north side of this island. Hundreds of humpback whales came to eat them, and dozens of tour companies came to watch. In late 2017 the herring simply went somewhere else.',
      more: `Nobody told the fish they were good for business. At the peak there were an estimated 1.5 million tonnes of herring around here, and a humpback can lunge into a shoal with its mouth open and swallow a small car’s worth of water and dinner.

The whales followed the herring north to Skjervøy, a few hours away by boat, and lately many have moved on again, towards Alta. Young herring seem to learn the route from older ones, so when a new generation takes over, the whole crowd can change its mind.

The name Kvaløya means Whale Island, and is far older than the tour boats. The whales may be back. They have not said.`,
      source: 'https://framsenteret.no/herring-impacts-on-north-norwegian-fjord-ecosystems/',
    },
    swim: {
      name: 'The swimmers',
      icon: '🦌',
      difficulty: 'medium',
      clue: 'A small boat waits by the narrow sound. The ones who will follow it have antlers.',
      fact: 'For generations [Sámi](sami) families from the Swedish side brought their reindeer to this island for the summer. The herd swam the last stretch, across the Rystraumen, one of the strongest tidal currents around, in the short pause when the tide turns.',
      more: `The females crossed first, in early May, before their calves were born. A newborn is too weak for the current, and the island had snow-free ground early in spring. So the calves were born on the right side.

In Sámi the island is Sállir, and the current is Rávdnji. The crossings ended in 1922. Norway and Sweden had agreed on new rules in 1919 that took the summer pastures here away from most of the families, and from 1923 they were sent to other parts of Sweden, far from the places they knew.

The writer Elin Anna Labba, whose own family was among those moved, has collected their stories in “The Rocks Will Echo Our Sorrow”.

There are still reindeer on Kvaløya, and Sámi families who herd them. If you meet some on the road, slow down. They were here first.`,
      source: 'https://lokalhistoriewiki.no/wiki/Straumhella_(Tromsø)',
    },
    eagle: {
      name: 'Post for Scotland',
      icon: '🦅',
      difficulty: 'medium',
      clue: 'There is a very large nest on a very small rock. Dinner is served from above.',
      fact: 'The white-tailed eagle can be two and a half metres from wing tip to wing tip. Britain had shot its last ones by 1918. Norway had plenty, so from 1975 young Norwegian eagles were flown to Scotland, some of them by the air force.',
      more: `The first project sent 82 birds to the isle of Rum over ten years. They took their time: the first wild Scottish chick flew in 1985. Now there are well over a hundred pairs, and their descendants have helped to start new families in England.

In Norway too the eagle was hunted, until it was protected in 1968. Today the country has more of them than any other in Europe.

They eat mostly fish, and they are happy to steal it from someone else.`,
      source: 'https://nina.no/english/Sustainable-society/Restoration-Ecology/White-tailed-eagle-restoration',
    },
    summit: {
      name: 'From the top to the tide',
      icon: '⛷️',
      difficulty: 'medium',
      clue: 'Someone is standing on the highest peak with two planks. There is no lift, and only one way down.',
      fact: 'Store Blåmann, the highest peak on Kvaløya, is 1,044 metres and rises almost straight out of the fjord. In spring people here climb mountains on skis for hours, for a few minutes of downhill. In a good year the snow reaches all the way to the beach.',
      more: `There are no lifts. Strips of artificial fur under the skis, called skins, let them slide forwards but not back, so you can walk uphill. At the top you peel them off, eat an orange, and turn round.

The season lasts into May, when it is light nearly all night. Finishing work at four and being on a summit at nine in the evening is an ordinary Tuesday.

Avalanches are a real danger. People carry shovels and transmitters, check the warnings every morning, and turn back more often than they brag about it.`,
      source: 'https://www.visittromso.no/ski-touring',
    },
    tongues: {
      name: 'The best-paid children in the village',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'After school, when it is already dark, there is work to be done on the quay.',
      fact: 'In fishing villages in northern Norway, cutting out cod tongues is a job for children. The fish plant gives them the heads for free, and they sell the tongues. Some start at six, and a quick teenager can earn thousands of dollars in one winter.',
      more: `The head goes on a spike, one cut of the knife, and the tongue drops in the bucket. Strictly speaking it is not the tongue but the soft muscle under the jaw. It is rolled in flour, fried in butter and served to people who pay well for it.

It happens in winter, when the [skrei](skrei) arrive. Adults are supposed to keep out of it. The trade is passed on from older children to younger, together with the good knives.

What is left of the heads is dried and sold to Nigeria, where it gives taste to soup. Nothing is wasted, least of all an afternoon.`,
      source: 'https://www.smithsonianmag.com/arts-culture/norway-kids-slice-cod-tongues-serious-money-180979245/',
    },
    elk: {
      name: 'The elk that hides by day',
      icon: '🪨',
      difficulty: 'hidden',
      clue: 'There are small carvings on a grey rock near the sound. Bring a lamp after dark, and hold it low.',
      fact: 'The rock carvings at Skavberg are about 3,000 to 4,000 years old, perhaps more. A farmer spotted the first ones in 1950. Much later, lamps held at a low angle showed what everybody had walked past: an elk almost three metres tall.',
      more: `Four thousand years of rain wear a carved line down to almost nothing. Daylight fills the hollow and it disappears. Light from the side puts a shadow in it, and the picture comes back.

The other figures are bears, reindeer, fish, a seal and a few people. Two have their arms stretched out and may be dancing. The people who made them lived by hunting and fishing, and the sea stood higher then, so the pictures were close to the water’s edge.

One panel was damaged because somebody built a barn against it. The carvings used to be painted red to help visitors. That has stopped, so now you have to look properly.`,
      source: 'https://lokalhistoriewiki.no/wiki/Helleristningene_på_Skavberget',
    },
    crater: {
      name: 'The hole in the meadow',
      icon: '🌼',
      difficulty: 'hidden',
      clue: 'On the island of Håkøya there is a strangely round hollow in the grass. The sheep have opinions about it.',
      fact: 'This hollow was made in one second on 12 November 1944. British bombers dropped 29 bombs of over five tonnes each at the battleship [Tirpitz](tirpitz). Most of them missed, and some of the craters are still there, on land and on the sea bed.',
      more: `The bomb was called Tallboy. It was over six metres long, fell about as fast as sound travels and was meant to dig itself in before it went off, so that the ground itself did the damage. The near misses mattered as much as the hits: the pressure helped to roll the ship over.

Eighty years on, a hole like this is one of the quietest places you can find. It has a rim that keeps the wind out, and grass has grown over it all.`,
      source: 'https://historicalsites.se/countries/norway/tromso-hakoya',
    },
  },
  sights: {
    beach: {
      name: 'The beaches of Sommarøy',
      icon: '🏖️',
      fact: 'White sand, turquoise water, small islands: it could be the Caribbean, 350 kilometres north of the Arctic Circle. The sand is pale because much of it is crushed shell. The sea is about 11 degrees in July, which explains the empty beach.',
      more: `The colour is real. Pale sand on a shallow bottom sends the light back up, and cold northern water in summer can be just as blue as warm water.

Sommarøy means Summer Island. People from the neighbouring island rowed their cows over to graze here in summer. A proper village only came around 1900, when boats got engines and needed a good harbour. About 300 people live here now, and the fish plant sends herring all over the world.

Thanks to the warm current along the coast, the harbour never freezes. Some people swim all year. They will tell you about it.`,
      source: 'https://arcticnorway.com/discover/highlights/sommaroy-island/',
      at: [-14.5, 6.5, 0.7],
      size: [5, 2.6],
    },
    haja: {
      name: 'Håja',
      icon: '⛰️',
      fact: 'This island is a single mountain, 486 metres straight up from the sea. Many people in Tromsø say its shape gave the city its most famous building, the [Arctic Cathedral](ishavskatedral).',
      more: `It is a good story, and look at them side by side and you will believe it. The trouble is the architect, Jan Inge Hovig. When people asked him where the shape came from, he gave different answers on different days. Icebergs, boathouses, Sámi tents and racks for drying fish have all been suggested.

You can climb Håja if somebody takes you out by boat. From the top there is nothing to the west until Greenland.`,
      source: 'https://arcticnorway.com/discover/arts-and-culture/arctic-cathedral-in-tromso/',
      at: [-14.6, -5.9, 3.2],
      size: [3, 3],
    },
    hella: {
      name: 'Hella',
      icon: '🏚️',
      fact: 'These old wooden houses did not grow up here. They stood in the middle of Tromsø, and in the 1960s they were in the way of new buildings. So they were taken apart, driven out to the sea and put together again, along a street called Tromsøgata.',
      more: `The idea came from Erling Bangsund and the workers’ association of Tromsø. They had bought land by the sound so that ordinary families in the city could have somewhere to go on a Sunday. Now it got a street of rescued houses too, which people could rent for the holidays. More than 1,500 turned up when Hella opened in July 1962.

The water outside is the Rystraumen, where the tide squeezes through a narrow sound at up to six or seven knots, faster than most people jog. It stirs up food for small fish, which bring bigger fish, which bring people with fishing rods. The tide decides when they bite, so there is plenty of time for coffee.`,
      source: 'https://lokalhistoriewiki.no/wiki/Straumhella_(Tromsø)',
      at: [7.6, 9.3, 1.7],
      size: [3, 1.8],
    },
    wreck: {
      name: 'The wreck of the Tirpitz',
      icon: '⚓',
      fact: 'The battleship [Tirpitz](tirpitz) was sunk here in 1944, and more than 900 sailors died. After the war the wreck was cut up. Oslo bought a stack of the thick steel plates, and still uses them to cover holes when the streets are being dug up.',
      more: `Churchill called her “the beast”. She fired her big guns at a target on land only once. For most of the war she lay hidden in Norwegian fjords, and the threat of her was enough to keep a good part of the British navy busy.

British bombers finally hit her on 12 November 1944, close to the island of Håkøya. She rolled over in minutes. Rescuers followed the sound of knocking, and 87 men were brought out alive through holes cut in the hull.

A Norwegian company bought the wreck and spent about ten years taking it apart. There is a small memorial on the shore, and remains still lie under water. It is a grave as well as a wreck, so people leave it in peace.`,
      source: 'https://lokalhistoriewiki.no/wiki/«Tirpitz»',
    },
    turbines: {
      name: 'The wind farm on the southern hills',
      icon: '🌬️',
      fact: 'There are 67 wind turbines on these hills, up since 2020. The hills are also winter pasture for reindeer, and Sámi herders fought the plans. In 2025 the authorities decided that turbines must stop at times, so the herd can be gathered safely.',
      more: `In winter ice can form on the blades and be thrown off, which is dangerous for people and animals below. So the herders can ask for single turbines to be stopped, up to seven days a year for each. The company must also pay for extra feed and extra work.

The herders say that reindeer keep away from the hills now. The company says that this land is not well suited to winter grazing, and complained about the decision. We have not found out how that ended.

Our man with the switch is made up. The disagreement is not.`,
      source: 'https://webfileservice.nve.no/API/PublishedFiles/Download/8330e6ce-f706-485f-a8de-cf62c3bb0fdd/200701246/3444632',
      at: [-5.5, 11.4, 2.6],
      size: [7, 3.5],
    },
    ersfjord: {
      name: 'Ersfjordbotn, where the island nearly splits',
      icon: '🛶',
      fact: 'Ersfjorden cuts in from the west and Kaldfjorden from the north, and only a narrow neck of land keeps Kvaløya from being two islands. Along the rest of Ersfjorden, more than twelve kilometres long, nobody lives. The mountains take up all the room.',
      more: `Everybody who lives by the fjord lives here at the end of it. “Botn” means bottom, as in the bottom of a bag: this is where the fjord stops.

By sea it is a very long way round to the next fjord. By land you can carry a kayak across, if you do not mind the looks.`,
      source: 'https://snl.no/Ersfjorden',
    },
  },
  topics: {
    tirpitz: {
      name: 'Tirpitz',
      when: 'German battleship, 1939–1944',
      text: 'A quarter of a kilometre long, and one of the two largest battleships Germany ever built. During the war she was hidden in fjords in northern Norway, where she threatened the ships that carried supplies to the Soviet Union. Britain attacked her again and again, with midget submarines and aircraft, for more than two years.',
      source: 'https://en.wikipedia.org/wiki/German_battleship_Tirpitz',
    },
    ishavskatedral: {
      name: 'The Arctic Cathedral',
      when: 'Ishavskatedralen, 1965',
      text: 'A church in Tromsø made of tall white triangles, one behind the other, with glass at both ends. The architect was Jan Inge Hovig. It stands right by the bridge from the mainland and shines at night, so it is the first thing many people see of the city.',
      source: 'https://en.wikipedia.org/wiki/Arctic_Cathedral',
    },
    skrei: {
      name: 'Skrei',
      when: 'Cod with a long journey behind it',
      text: 'Skrei is cod that has grown up in the Barents Sea. Every winter it swims hundreds of kilometres to the coast of northern Norway to spawn, which makes the meat lean and firm. The name comes from an old word for wandering. For the villages along the coast it has been food, wages and calendar for more than a thousand years.',
      source: 'https://en.seafood.no/news-and-media/news-archive/get-ready-for-skrei-season---the-worlds-finest-cod-is-here/',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Rjukan & Gaustatoppen',
  kind: 'area',
  tagline: 'A town in a valley so deep that it had to order its winter sun, under a mountain with a railway inside.',
  coords: [59.878, 8.59],
  was: ['norway/rjukan'],
  secrets: {
    sunfest: {
      name: 'The sun is back',
      icon: '🌞',
      difficulty: 'easy',
      clue: 'He is dressed as something the town has not seen since autumn.',
      fact: 'On 12 March the real sun reaches the bridge Fabrikkbrua again, after months behind the mountains. Rjukan has celebrated its Sun Festival since 1925, with costumes, a parade, a speech from the Sun Prince, and a Sun Child.',
      more: `The Sun Prince is usually somebody who has done something for the town. In 2013 it was the hard rock singer Jørn Lande, born in Rjukan. The year after it was Martin Andersen, who had just put mirrors on the mountain.

The sun itself comes in March. The big street party often waits until later in the spring, when there is enough of it to go round. In 2027 it is on 24 April.`,
      source: 'https://www.solfesten.com/om-solfesten/',
    },
    cannon: {
      name: 'A useful failure',
      icon: '⚡',
      difficulty: 'medium',
      clue: 'A professor with a moustache would like you to stand well back.',
      fact: 'In 1903 [Kristian Birkeland](birkeland) showed off an electric cannon in Oslo. It short-circuited with a roar and a blinding flash. A week later the engineer [Sam Eyde](eyde) told him he needed lightning, to make fertiliser out of air.',
      more: `Plants need nitrogen. The air is full of it, but in a form that plants cannot use. Lightning can split it, and in 1903 the world was worried that its natural fertiliser, dug up in Chile, would run out.

The story goes that Eyde asked at a dinner for the biggest flash of lightning on Earth, and Birkeland answered: “I have it!”

He did. They tamed the flash into a round, burning disc of electricity and blew air through it. It worked, and it used a colossal amount of power. So the factories were built where the waterfalls were. That is why there is a town in this valley.`,
      source: 'https://nbl.snl.no/Kristian_Birkeland',
    },
    ice: {
      name: 'No sun, please',
      icon: '🧊',
      difficulty: 'medium',
      clue: 'One person on the valley wall is hoping the mirrors stay where they are.',
      fact: 'Not everybody misses the sun. A valley in deep shadow keeps its waterfalls frozen for months, and Rjukan has more than 150 of them. Climbers come from all over the world to walk up them with an axe in each hand.',
      source: 'https://www.nationalgeographic.com/adventure/article/ice-climb-norway',
    },
    railway: {
      name: 'The railway nobody mentioned',
      icon: '🚪',
      difficulty: 'hidden',
      clue: 'Why would a mountain need a front door?',
      fact: 'Inside [Gaustatoppen](gaustatoppen) runs a railway: 850 metres straight in, then 1,040 metres steeply up to the top. It was built in the 1950s for NATO, the Western military alliance, to reach a secret radio station. Visitors have been let in since 2010.',
      more: `The summit was a perfect place for a radio link: you can see so far that signals can too. But soldiers and technicians had to get up there in winter storms. So NATO paid for a tunnel.

It is said to have cost about a million dollars. The whole thing was kept quiet for decades, although it is hard to keep a railway secret from the people who live beside it.`,
      source: 'https://thehiddennorth.com/riding-gaustabanen-a-nato-underground-funicular/',
    },
    bungee: {
      name: 'A long way on a rubber band',
      icon: '🪢',
      difficulty: 'easy',
      clue: 'Somebody on the bridge by the waterfall has an elastic rope round both ankles. This is on purpose.',
      fact: 'The bridge at Vemork hangs 84 metres above the bottom of the gorge. In summer people pay to jump off it with an elastic rope round their ankles. It is Norway’s highest permanent bungee jump.',
      more: 'You have to weigh between 40 and 110 kilos, and have a healthy heart. Those who would rather not can walk across the same bridge to the museum, slowly, holding on to the rail. For many people that is quite exciting enough.',
      source: 'https://visitrjukan.com/en/p/norways-toughest-bungee-jump/',
    },
    gunnerside: {
      name: 'Nine men and a gorge',
      icon: '🎿',
      difficulty: 'hidden',
      clue: 'A pair of skis stands by the gorge. Somebody will need them after dark.',
      fact: 'On a February night in 1943, nine Norwegian saboteurs climbed down this gorge and up the far side. In the cellar at Vemork they blew up the Germans’ stock of [heavy water](heavywater), and got away without a shot being fired.',
      more: `Four of them had already spent the winter in hiding on the mountain plateau, [Hardangervidda](hardangervidda). When food ran out they ate reindeer, and boiled lichen.

The Germans guarded the bridge, and thought nobody could cross the gorge. Just before the fuse was lit, the Norwegian night watchman asked for his glasses, because new ones were impossible to get in the war. The men stopped and looked for them. Then they lit the fuse and told him to run.

Afterwards about 3,000 German soldiers searched the area. Five of the men went on skis to Sweden, 400 kilometres or more in about two weeks.`,
      source: 'https://www.nia.no/en/the-saboteurs/',
    },
    krokan: {
      name: 'Tea with a view',
      icon: '🫖',
      difficulty: 'medium',
      clue: 'High above the waterfall, two travellers in tweed are waiting for something to be impressed by.',
      fact: 'A log cabin called Krokan, above the waterfall, was the very first one that the [Norwegian Trekking Association](dnt) got hold of, soon after it was founded in 1868. The association has about 600 cabins today.',
      more: `People came from all over Europe to stand here, be sprayed, and feel small. It was a long journey by coach, boat and horse, so a bed at the end of it was a kindness.

Then came electricity, and the waterfall went into pipes. The cabin was sold to a forerunner of [Norsk Hydro](hydro). Tourists had little to look at any more.

In 2003 the association bought it back, for a token sum.`,
      source: 'https://snl.no/Krokan_-_turisthytte',
    },
  },
  sights: {
    fossen: {
      name: 'Rjukanfossen, the smoking waterfall',
      icon: '💧',
      fact: 'The town is named after this 104-metre waterfall, and the name means “smoke”, for the spray. They say Mari and Øystein met here in secret at night, because his rich parents would not have her. One stormy night he fell.',
      more: `Mari was a poor man’s daughter who looked after the cows on a summer farm above the gorge. She climbed down in the dark, he climbed up, and they met under an old pine. After the storm she kept coming back to the tree to listen for him, until she was found dead in the same place. They were buried side by side.

The path is still called Maristien, Mari’s path. In the 1800s painters and tourists travelled for days to see the waterfall.

Now its water makes electricity, and in the dry months there may be hardly a drop. On a few days in summer it is let loose again.`,
      source: 'https://visitrjukan.com/en/p/the-legend-about-mari/',
      at: [1.15, -12, 5], size: [1.6, 2],
    },
    banen: {
      name: 'Rjukanbanen, the train that took the boat',
      icon: '🚂',
      fact: 'How do you get goods out of a deep valley with a long lake at the end? Rjukan’s railway ran for 16 kilometres down to the shore. There the wagons rolled on to a ferry, sailed across the lake and rolled off again on the other side.',
      more: `The railway opened in 1909 and carried fertiliser for more than 80 years. The last train ran in 1991, when lorries had taken over.

At the quay in Mæl you can still see the steam ferry Ammonia, from 1929, which is one of very few steam railway ferries left in the world. Her older sister ship Hydro lies [at the bottom of the lake](heavywater).

Both the railway and the ferries are part of the [World Heritage Site](worldheritage).`,
      source: 'https://en.wikipedia.org/wiki/Rjukan_Line',
      at: [0.3, 7.9, 0.7], size: [0.8, 1.8],
    },
    sunmirror: {
      name: 'The sun mirrors',
      icon: '🪞',
      fact: 'From late September to March the mountains keep the sun out of Rjukan. Since 2013 three big mirrors, 450 metres up the valley side, have followed the sun and sent its light down to the town square.',
      more: `The idea is a hundred years older than the mirrors. In 1913 [Sam Eyde](eyde), who had founded the town, was already talking about a “sun mirror”. The technology was not ready, so the town got a [cable car](krosso) instead.

In 2005 the artist Martin Andersen, who had moved here and missed the sun, brought the idea back.

The mirrors were switched on in October 2013. Together they measure only about 51 square metres, but the patch of light on the square is around 600. A computer turns them all day so that it stays put.`,
      source: 'https://visitrjukan.com/en/p/the-giant-sun-mirrors-in-rjukan/',
      at: [6.6, 1, 6.4], size: [2.6, 2.6],
    },
    krossobanen: {
      name: 'Krossobanen, a lift to the light',
      icon: '🚡',
      fact: 'In 1928 the company [Norsk Hydro](hydro) gave Rjukan a cable car, so that its workers and their families could go up and see the sun in winter. It was the first of its kind for passengers in Northern Europe.',
      more: `The ride takes a few minutes, from blue shadow into bright light. At the top begins [Hardangervidda](hardangervidda), one of the largest mountain plateaus in Europe, with wild reindeer.

As of 2026 the cable car is closed for repairs. The plan is to open it again in 2028, when it turns 100. Our two cabins run anyway.`,
      source: 'https://snl.no/Krossobanen',
      at: [8.6, -5, 7.4], size: [2, 2],
    },
    vemork: {
      name: 'Vemork power station',
      icon: '💡',
      fact: 'When it opened in 1911 this was the largest power station in the world. It put the famous waterfall [Rjukanfossen](rjukanfossen) into pipes and turned it into electricity, for a factory that made [fertiliser from air](hydro).',
      more: `Before Vemork there were a few hundred people in the valley, and tourists who came to see the waterfall. By 1920 there were more than 8,000, with houses, schools, a hospital and street lights, planned and paid for by the company.

Later the plant also produced [heavy water](heavywater), and that made it a target in the [Second World War](war).

The old station is a museum about the workers and the war. The new one is inside the mountain behind it. In 2015 UNESCO put Rjukan and the neighbouring town [Notodden](notodden) on the [World Heritage List](worldheritage): the power stations, the factories, the railway and the workers’ homes.`,
      source: 'https://en.wikipedia.org/wiki/Vemork',
      at: [-2.9, -9.7, 4], size: [3, 1.6],
    },
    gausta: {
      name: 'Gaustatoppen',
      icon: '⛰️',
      fact: 'This 1,883-metre pyramid is the highest mountain in Telemark. On a clear day you can see about a sixth of mainland Norway from the top: 60,000 square kilometres, from the sea in the south to the Swedish border.',
      more: `The usual path takes two to three hours and ends in a field of boulders. Near the top stands a stone cabin that has served hikers since the 1890s.

A sixth of a country from one spot is an area larger than Denmark. What the brochures say more quietly is how often the top is inside a cloud.`,
      source: 'https://en.wikipedia.org/wiki/Gaustatoppen',
      at: [-9.6, 6.6, 9.5], size: [3.5, 4],
    },
    tinnsjo: {
      name: 'The lake Tinnsjø and the ferry Hydro',
      icon: '🕯️',
      fact: 'On 20 February 1944 the resistance sank the railway ferry Hydro here, to stop [heavy water](heavywater) from reaching Germany. Eighteen people died: fourteen Norwegian civilians and four German soldiers.',
      more: `After the [sabotage at Vemork](vemorkraid) the Germans decided to move what was left to Germany. The ferry across the lake was the weak link.

The saboteurs hid a time bomb in the bow. They set it for deep water, but near enough to the shore to give people a chance. They could not warn anyone. About fifty people were on board that Sunday morning, and most of them were ordinary travellers.

Today we know that Germany was not close to building a bomb. Nobody here could know that then. The wreck still lies on the bottom, 430 metres down, and there is a memorial on the shore. People in the valley have never found it a simple story.`,
      source: 'https://en.wikipedia.org/wiki/SF_Hydro',
      at: [4.8, 12.2, 1.1], size: [4.5, 2.6],
    },
  },
  topics: {
    eyde: {
      name: 'Sam Eyde',
      when: 'Engineer and founder, 1866–1940',
      text: 'Eyde bought the rights to waterfalls before he knew exactly what to use them for. With Kristian Birkeland he found the answer: electricity to make fertiliser. He started the company Norsk Hydro in 1905 and built a whole town, Rjukan, around it. He had many ideas. Bringing the sun down to the square was one of the few he had to leave to others.',
      source: 'https://en.wikipedia.org/wiki/Sam_Eyde',
    },
    birkeland: {
      name: 'Kristian Birkeland',
      when: 'Physicist, 1867–1917',
      text: 'He worked out that the northern lights are caused by particles from the sun, led by the Earth’s magnetism, and made small northern lights in a glass box to show it. Many did not believe him. Satellites proved him right in the 1960s, fifty years after his death. The cannon was meant to earn money for this research. He was proposed for the Nobel Prize at least seven times, and never got it.',
      source: 'https://en.wikipedia.org/wiki/Kristian_Birkeland',
    },
    hydro: {
      name: 'Norsk Hydro',
      when: 'Company, founded 1905',
      text: '“Hydro” means water, and water power was the whole idea. In furnaces with an electric flame the company joined nitrogen and oxygen from the air, and made fertiliser that farmers could spread on their fields. By the late 1920s a German method that needed less power had taken over. Hydro is still one of Norway’s largest companies, and today it makes aluminium.',
      source: 'https://en.wikipedia.org/wiki/Birkeland%E2%80%93Eyde_process',
    },
    krosso: {
      name: 'Krossobanen',
      when: 'Cable car, 1928',
      text: 'If the sun cannot come to the workers, the workers can go to the sun. The company gave the town this cable car as a present. You can see it on the valley side, with one red cabin and one blue.',
      source: 'https://en.wikipedia.org/wiki/Krossobanen',
    },
    rjukanfossen: {
      name: 'Rjukanfossen',
      when: 'Waterfall, 104 metres',
      text: 'The name comes from an Old Norse word for smoking, because of the spray, and the town is named after the waterfall. In the 1800s it was Norway’s most famous sight. A local legend tells of Mari and Øystein, who were not allowed to meet, and met anyway, by a dangerous path beside the water. Now most of the water runs in pipes, and you see the full waterfall only now and then in summer.',
      source: 'https://en.wikipedia.org/wiki/Rjukan_Falls',
    },
    heavywater: {
      name: 'Heavy water',
      when: 'Looks like water. Is not quite.',
      text: 'In heavy water the hydrogen atoms weigh twice as much as usual. An ice cube of it sinks in ordinary water. It can be used in one type of nuclear reactor, and during the Second World War the Allies feared that Germany would use it on the way to an atomic bomb. Vemork was the only place that produced it in quantity, as a by-product of making fertiliser.',
      source: 'https://ahf.nuclearmuseum.org/ahf/history/operation-gunnerside/',
    },
    vemorkraid: {
      name: 'The sabotage at Vemork',
      when: 'February 1943',
      text: 'Norwegian soldiers trained in Britain skied to the power station by night and blew up the equipment that made heavy water. Nobody was hurt. You may find their skis somewhere near the gorge.',
      source: 'https://www.nia.no/en/the-operations/',
    },
  },
})

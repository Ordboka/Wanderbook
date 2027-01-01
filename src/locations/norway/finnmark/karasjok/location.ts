import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Kárášjohka / Karasjok',
  kind: 'city',
  tagline: 'A small town with a parliament. Welcome to Sápmi, the land of the Sámi. Bring wool.',
  coords: [69.4, 25.5],
  was: ['norway/karasjok'],
  secrets: {
    flag: {
      name: 'One people, four countries',
      icon: '🎉',
      difficulty: 'easy',
      clue: 'It has a circle that is half sun and half moon. Ask it what day it is.',
      fact: '6 February is the national day of the [Sámi](sami), in Norway, Sweden, Finland and Russia alike. On that day in 1917, Sámi from both sides of the border met in Trondheim to speak up together for the first time.',
      more: `The land of the Sámi is called [Sápmi](sapmi), and it was there before the borders were. When the states drew their lines across it, families and grazing lands ended up on both sides.

One of the people behind the meeting in 1917 was [Elsa Laula Renberg](elsa), a South Sámi activist.

The flag is younger, from 1986. Astrid Båhl, a Sámi artist from Skibotn in Norway, won the competition for it. The red half of the ring is the sun and the blue half is the moon. She called her design “Sámi are children of the sun”.`,
      source: 'https://www.saamicouncil.net/en/national-symbols',
    },
    lasso: {
      name: 'Who caught whom?',
      icon: '🦌',
      difficulty: 'easy',
      clue: 'Someone is practising with a rope. The reindeer has practised too.',
      fact: 'The reindeer lasso is called suohpan in North Sámi. It is often around 20 metres long, and thrown to pick one animal out of a moving herd. Reindeer are strong and have their own plans for the day.',
      more: `How do you know which reindeer is yours? By its ears. Every owner has a registered pattern of small cuts, and no two owners may have the same. Calves must be marked by 31 October in the year they are born. An experienced herder reads the mark while the animal runs past.

Lassoing is also a sport. At the [Easter festival](easter) in [Kautokeino](kautokeino), the next town, there are competitions for women, men and children.`,
      source: 'https://fi.wikipedia.org/wiki/Suopunki',
    },
    joik: {
      name: 'A song that is somebody',
      icon: '🎶',
      difficulty: 'medium',
      clue: 'By a small fire at the western edge, someone is missing a friend, and does something about it.',
      fact: 'The joik is the traditional song of the [Sámi](sami). You do not joik about a friend, you joik your friend. A few notes, sometimes without words, and that person is there with you.',
      more: `A joik can be a person, an animal or a place. Many people are given one of their own. It belongs to the one who is joiked, not to the one who made it.

Joik was once part of the old Sámi religion, and missionaries called it sinful. In many homes it fell silent for generations. It is very much back: at concerts, in pop and jazz, at the Eurovision Song Contest. [Mari Boine](boine), who comes from this municipality, took Sámi music around the world.

You may have heard a relative of it without knowing. The song that opens Disney’s “Frozen” is by Frode Fjellheim, a South Sámi composer who builds on joik. For the second film, Disney signed an agreement with the Sámi parliaments, and it came out in North Sámi as “Jikŋon 2”.`,
      source: 'https://nordics.info/show/artikel/yoiking',
    },
    coffee: {
      name: 'Coffee you can chew',
      icon: '☕',
      difficulty: 'medium',
      clue: 'The pot is on the fire and the cheese is queuing up.',
      fact: 'In [Sápmi](sapmi) you may be offered cheese in your coffee, and dried reindeer meat too. The cheese goes soft but does not melt, the meat gets tender, and you fish them out with a spoon. Drink and lunch in one cup.',
      more: `The cheese is called gáffevuostá, “coffee cheese”, and squeaks a little when you bite it. The cup may be a guksi, carved from the hard round knot that grows on some birches. A good one lasts a lifetime. It is part of [duodji](duodji), the Sámi craft tradition.

If you stay for dinner, hope for [bidos](bidos).`,
      source: 'https://www.swedishlapland.com/stories/swedish-fika-arctic-style',
    },
    cold: {
      name: 'Minus 51.4',
      icon: '🥶',
      difficulty: 'medium',
      clue: 'A thermometer that may need a longer scale. Somebody brought hot water.',
      fact: 'The coldest temperature ever measured in Norway is −51.4 °C, in Karasjok on 1 January 1886. In cold like that, boiling water thrown into the air turns to a cloud of ice before it lands.',
      more: `The town lies in a valley far from the sea. On still winter nights the cold air slides down from the plateau and stays, like water in a bath. In January 1999 it almost happened again: −51.2 °C, also in Karasjok.

In 2008 a scientist went back to check whether the old thermometer could be trusted. It could. The record stands.

People here do not make much of it. They put wool next to the skin and more wool on top. (If you try the trick with the water, throw it away from yourself, and from everybody else.)`,
      source: 'https://www.met.no/publikasjoner/met-report/met-report-2008/_/attachment/download/46dffc8f-9ce3-49bf-bb50-28095ccef458:ad596f761ae44107cf4bba2bb1dd6adc72e3747f/MET-report-19-2008.pdf',
    },
    snow: {
      name: 'The reindeer’s end of the snow',
      icon: '❄️',
      difficulty: 'hidden',
      clue: 'Half a reindeer, at the edge of the map. The other half is busy.',
      fact: 'Snow is not just snow. Vahca is new snow, čearga is packed hard by the wind, seaŋáš is coarse and grainy at the bottom. A researcher counted over 300 snow terms and concepts among [Sámi](sami) reindeer herders in one area.',
      more: `The words are tools. All winter the reindeer must dig down to the lichen they live on. Seaŋáš is easy to dig in. If rain falls on snow and freezes, the food is locked under ice, and one word on the phone tells the others that it is time to move.

The words for reindeer are at least as many: for age, sex, colour, the shape of the antlers and the kind of temper. Inger Marie Gaup Eira, who comes from a herding family herself, wrote her doctorate on the snow words. When scientists measure the snow with instruments, they find the words are very exact.`,
      source: 'https://www.ajtte.com/wp-content/uploads/2023/11/Northern-Sami-words-for-snow-and-conditions-related-to-snow-and-ice.pdf',
    },
    gold: {
      name: 'The gold thief',
      icon: '✨',
      difficulty: 'medium',
      clue: 'Something glitters by the river. The bird in the birch has seen it too.',
      fact: 'There is gold in the rivers here. The geologist Tellef Dahll found gold in Finnmark in the 1860s, and people still wash sand for it in summer. You get a few tiny flakes, a wet sleeve and a very good mood.',
      more: `Nobody has found enough to open a mine. But people have washed for it in several of the rivers around here, which run into the [Deatnu](deatnu).

The bird is a Siberian jay, the smallest crow in Norway and one of the most curious. It finds people by their campfires and may take food from your hand. It hides snacks all over the forest for later. As far as we know it does not collect gold, but you should keep an eye on your sandwich.`,
      source: 'https://snl.no/Karasjok',
    },
    hay: {
      name: 'Socks made of hay',
      icon: '🌾',
      difficulty: 'medium',
      clue: 'South of the houses somebody is getting dressed for the snow. The boots are hungry.',
      fact: 'The warm winter boots of the [Sámi](sami) are sewn from reindeer fur. Instead of socks, people packed them with soft, dried sedge, a kind of grass from the wetlands. It keeps the cold out, and it can be taken out and dried again at night.',
      more: `Filling a boot is a skill. The grass has to go all the way round the foot, without a single lump, or you will know about it by lunchtime.

And the toe that points at the sky? It is a clever hook. Old skis had only a strap across the foot, and the curl keeps the boot from slipping out backwards.

Many people today wear felt or wool inside instead. But the boots themselves are still made and still worn, and little is warmer when it is thirty below. They are part of [duodji](duodji), the Sámi craft tradition.`,
      source: 'https://collections.maa.cam.ac.uk/objects/590238/',
    },
    eyes: {
      name: 'Eyes for the dark',
      icon: '👀',
      difficulty: 'hidden',
      clue: 'When it is dark, somebody on the hill behind the school is looking at you.',
      fact: 'A reindeer’s eyes change with the seasons. The mirror at the back of the eye is golden in summer and deep blue in winter, which helps it to see in the months when the sun hardly rises. It was the first mammal found to do this.',
      more: `Many animals have such a mirror. It is why a cat’s eyes shine. In the dark season the pressure inside the reindeer’s eye goes up, the fibres in the mirror are squeezed closer together, and the colour shifts from gold to blue. The light also bounces around more inside, so the eye catches more of it. The picture gets blurrier, but a blurry wolf is better than no wolf.

Scientists from Tromsø and London worked it out in 2013.`,
      source: 'https://pubmed.ncbi.nlm.nih.gov/24174115/',
    },
  },
  sights: {
    parliament: {
      name: 'Sámediggi, the Sámi Parliament',
      icon: '🏛️',
      fact: 'The [Sámi](sami) in Norway elect their own parliament: 39 members, from all over the country. They meet here, in a hall shaped like a [lavvu](lavvu), the Sámi tent. You can use your own Sámi language, and interpreters translate.',
      more: `King Olav opened the first Sámi Parliament in 1989, and King Harald opened this building in 2000. The offices form a half circle, and a covered bridge leads to the hall. In the middle is a library anybody can walk into, with Norway’s largest collection of books in and about the Sámi languages. Donald Duck in North Sámi is among them.

The parliament works with language, schools, culture and rights to land and water. It has a say, but it is the Norwegian parliament in Oslo that makes the laws, and the two do not always agree.

In Norway you hear three Sámi languages most: North, Lule and South Sámi. They are about as different as neighbouring languages can be. Even “hello” changes: Bures, Buoris, Buaregh.

It might never have existed without a tent in front of another parliament. Ask at the lavvu.`,
      source: 'https://arcticnorway.com/discover/sami-culture/the-sami-parliament/',
      at: [-6.6, -4.9, 3.2],
      size: [8.8, 4.8],
    },
    alta: {
      name: 'The tent that moved a parliament',
      icon: '⛺',
      fact: 'In October 1979 seven young [Sámi](sami) put up a [lavvu](lavvu) in front of Norway’s parliament in Oslo and went on hunger strike. The state wanted to dam the Alta river. Crowds came to stand with them.',
      more: `The first plan would have put a whole Sámi village, Máze, under water. That was dropped, but the dam would still cut through grazing land and a salmon river. People chained themselves together to stop the works. In January 1981 around 600 police were sent north to carry them away, at a time when that was unheard of in Norway. Their slogan was “La elva leve”, let the river live.

They lost. The Supreme Court allowed the dam, and it opened in 1987.

But the country had been made to look. A committee on Sámi rights was set up, and it led to a Sámi Act in 1987, a paragraph in the constitution in 1988, and in 1989 Norway’s first Sámi Parliament. It is the building behind the tent.`,
      source: 'https://snl.no/Alta-saken',
      at: [-4.25, 0.8, 1.75],
      size: [1.7, 1.7],
    },
    museum: {
      name: 'The drum that came home',
      icon: '🏺',
      fact: 'This is the Sámi museum. In 1691 the authorities took a sacred drum from Anders Poulsen, an old [Sámi](sami) man, and later sent it to Copenhagen. It came to Karasjok on loan in 1979. In 2022 Denmark finally gave it back.',
      more: `Drums like this were used to seek advice, and to reach the powers behind the visible world. The church called it witchcraft. In February 1692 Poulsen had to stand before a court in Vadsø and explain what the painted signs on the skin meant. Two days later, before there was a verdict, a guard killed him.

So the drum was gone for almost three hundred years, and then for more than forty it was home, but still belonged to somebody else. When the loan ran out, the president of the Sámi Parliament wrote to the Queen of Denmark.

Only around 70 of the old drums are known in the whole world, and most are far from [Sápmi](sapmi). This was the first to be handed back from abroad.

The museum is called RiddoDuottarMuseat, “the museums of coast and plateau”. Outside stand old turf huts and a storehouse on legs, where mice could not get at the food.`,
      source: 'https://blogs.loc.gov/law/2022/02/return-of-a-smi-drum/',
      at: [9, -7.5, 1.3], size: [2.6, 1.6],
    },
    school: {
      name: 'The school and the language',
      icon: '🏫',
      fact: 'For about a hundred years, Norway tried to make [Sámi](sami) children Norwegian. Many had to live at boarding schools, some from the age of seven, where their own language was often forbidden. Today children here learn in Sámi.',
      more: `By 1940 there were about 50 such schools in Finnmark and northern Troms, and roughly one in three schoolchildren there lived in one. Many started without understanding a word the teacher said. Some were punished for speaking the only language they knew. Others have good memories, and food and a bed. But parents who had been through it often chose not to pass their language on, so that their children would be spared.

In 2023 a truth and reconciliation commission told the whole story: how the state had treated the Sámi, the Kvens and the Forest Finns. In November 2024 the Norwegian parliament apologised.

All the Sámi languages are still endangered. Many people are now learning, as adults, the words their grandparents were told to forget.`,
      source: 'https://snl.no/internatskoler_for_samer',
      at: [4.9, -6.2, 1.9],
      size: [2.2, 1.6],
    },
    herd: {
      name: 'Reindeer at work',
      icon: '🛷',
      fact: 'Reindeer herding today is an old job with new tools: snowmobiles, GPS and drones. When the herd is gathered in a round fence, the animals run in circles, nearly always anticlockwise. Nobody is quite sure why.',
      more: `The herds spend the winter inland, where the snow is dry and there is lichen underneath, and the summer by the coast. The people follow the reindeer, more than the other way round.

The year has eight seasons, not four. Between winter and spring comes spring-winter, giđđadálvi, with sun, hard snow and long days. Each season has its own work, from calving in May to the round-ups in autumn and winter.

Most Sámi are not herders. Around one in ten works with reindeer. The rest are nurses, fishers, programmers, teachers and everything else.

One tip: never ask a herder how many reindeer they have. It is like asking to see their bank account.`,
      source: 'https://www.nibio.no/en/news/counting-reindeer-using-drones-and-artificial-intelligence',
      at: [7.6, -12.2, 1.2],
      size: [4.4, 3.6],
    },
    church: {
      name: 'The house that was left',
      icon: '⛪',
      fact: 'The old church is from 1807. In the autumn of 1944 retreating German soldiers burned almost every building in Finnmark. In Karasjok only this church was left standing. Then people came home and began again.',
      more: `The soldiers were ordered to leave nothing that the advancing Soviet army could use: no houses, no boats, no telephone poles. Tens of thousands of people were forced to leave their homes. Others hid in turf huts and caves through the winter.

That is why most houses in Finnmark look so alike. They were built in a hurry after [the war](war), from a handful of standard drawings, simple and solid.

The church stands on its own side of the river. It is the oldest Lutheran church in Finnmark, and now looks across at a newer one from 1974.`,
      source: 'https://rdm.no/no/karasjok_gamle_kirke/',
      at: [-1.5, 6.2, 2.3],
      size: [1.6, 1.8],
    },
  },
  topics: {
    sapmi: {
      name: 'Sápmi',
      when: 'The land of the Sámi',
      text: 'Sápmi stretches across the north of Norway, Sweden and Finland and the Kola Peninsula in Russia. Nobody counts exactly how many Sámi there are. Estimates run from about 65,000 to 100,000, about half of them in Norway. Sápmi is not a state, but it has a flag, a national anthem, a national day, a football team and nine or ten living languages. An older name, “Lapp”, is considered rude. Say Sámi.',
      source: 'https://en.wikipedia.org/wiki/S%C3%A1mi_people',
      coords: [68.4, 22.5],
      across: 1300,
      area: true,
    },
    lavvu: {
      name: 'Lavvu',
      when: 'The Sámi tent',
      text: 'A cone of poles with cloth around it, and in the old days hide. It is light, it stands up to storms, and the smoke from the fire in the middle goes out at the top. People still use it for work, trips, parties and coffee. It looks like a tipi, but grew up on this side of the world.',
    },
    duodji: {
      name: 'Duodji and gákti',
      when: 'Craft, and the clothes on your back',
      text: 'Duodji is Sámi craft: knives, cups, woven bands, silver, leather. Things made to be used, and beautiful as well. The gákti, the traditional dress, is part of it. Colours, ribbons and cut can tell where you come from, which family, and sometimes whether you are married. People wear it at weddings, on 6 February and whenever they like. It is not a costume: it says who you are, so it is not for others to dress up in.',
      source: 'https://www.visitnorway.com/typically-norwegian/sami-people/kofte/',
    },
    bidos: {
      name: 'Bidos',
      when: 'The dish for big days',
      text: 'A slow stew of reindeer meat, potatoes, carrots and time. It is served at weddings and confirmations, and on 6 February, often with soft flatbread called gáhkku. A Sámi wedding can have many hundreds of guests, so it can take a very large pot.',
      source: 'https://snl.no/bidos',
    },
    easter: {
      name: 'Easter in Kautokeino',
      when: 'The biggest party of the winter',
      text: 'Before the herds moved to the coast in spring, families gathered at Easter for weddings, baptisms and to see who had the fastest reindeer. They still do. Kautokeino, Guovdageaidnu in Sámi, now has a festival with the world championship in reindeer racing, concerts, a craft market and a Sámi song contest. The film festival has even built a cinema out of snow, where you park your snowmobile in front of the screen.',
      source: 'https://www.samieasterfestival.com/en/historja',
    },
    boine: {
      name: 'Mari Boine',
      when: 'Singer, born 1956',
      text: 'She grew up by the river Anárjohka in Karasjok, in a strict Christian home where joik was not welcome. Later she put it together with rock and jazz and sang about what had been done to her people, in North Sámi. The album “Gula Gula” from 1989 made her known all over the world. The title means “Hear, hear”.',
      source: 'https://snl.no/Mari_Boine',
    },
    elsa: {
      name: 'Elsa Laula Renberg',
      when: 'Activist, 1877–1931',
      text: 'She saw what was happening to Sámi land and said so. Her pamphlet from 1904, “Life or death?”, was the first text published by a Sámi woman. She married into a reindeer herding family, and she was a driving force behind the meeting in Trondheim in 1917. 29 November, her birthday, is a Sámi flag day.',
      source: 'https://en.wikipedia.org/wiki/Elsa_Laula_Renberg',
    },
    deatnu: {
      name: 'Deatnu, the Tana river',
      when: 'Deatnu means “the big river”',
      text: 'The Kárášjohka runs into the Deatnu, one of the great salmon rivers of the world. An angler is said to have landed a salmon of about 36 kilos here in the 1920s, which would still be the record. For the Sámi on both banks, in Norway and Finland, the fish is food, work and culture. Now the wild salmon is in trouble, and salmon fishing has been closed since 2021, also in 2026. People are waiting for it to come back.',
      source: 'https://www.arcticwwf.org/the-circle/stories/a-decline-in-salmon-stocks-is-affecting-the-saami-way-of-life/',
      coords: [70, 27.8],
      across: 330,
      area: true,
    },
  },
})

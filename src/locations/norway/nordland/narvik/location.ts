import { defineLocation } from '@/core/types'

// Ofoten is the old district around the fjord, Tysfjord with Stetind included. Polar Park lies just over the hill to the north, in Bardu.
export default defineLocation({
  name: 'Narvik & Ofoten',
  kind: 'area',
  tagline: 'A town at the end of a Swedish railway, with a ski slope in the middle and a very sharp mountain round the corner.',
  coords: [68.4385, 17.4273],
  was: ['norway/narvik'],
  secrets: {
    blackbear: {
      name: 'The Black Bear',
      icon: '🍲',
      difficulty: 'easy',
      clue: 'Where the long, thin fjord ends, dinner is ready. Do not try to have two.',
      fact: 'Thousands of [navvies](navvy) built the railway to Narvik. Their most famous cook was called Svarta Bjørn, the Black Bear, for her black hair and her strength. Songs, novels and films tell her story. Hardly any of it can be proved.',
      more: `Around 1900 some 500 people lived here in Rombaksbotn, with hotels, cafés, shops, a police station and a prison. When the railway was finished they pulled the houses down or moved them, some of them to Narvik. Today there is grass.

The story goes that the Bear and another cook fought over a man, and that she died of it. The burial register says tuberculosis, in 1900. She may have been Anna Rebecka Hofstad, 22 years old. Or the name may have belonged to several cooks.

Every winter Narvik holds a festival for the railway builders, Vinterfestuka, and since 1959 it has picked a new Black Bear each time. She has to be fearless. Cooking is less important.`,
      source: 'https://lokalhistoriewiki.no/wiki/Svarta_Bj%C3%B8rn',
    },
    lobster: {
      name: 'Equal claws, please',
      icon: '🦞',
      difficulty: 'easy',
      clue: 'On a rock in the sea to the west, somebody blue is waving a very big hand. The other one is smaller.',
      fact: 'The northernmost lobsters in the world live in Tysfjorden. So the municipality put one in its coat of arms, with one fat claw and one slim one, as lobsters have. The National Archives said no: the claws had to be the same size.',
      more: `The fat claw is for crushing, the slim one for cutting. But a coat of arms has its own rules, and nature had to give way. The lobster on the shield was black on silver. Alive, they are dark blue. They only turn red in the pot.

The first idea had been the mountain Stetind, but the archives turned that down as well.

The lobsters up here have lived apart from the others for so long that scientists can see it in their genes. In 2019 a fish farm was refused in the fjord, to protect them. The next year the municipality itself was gone, split between two neighbours. The lobsters stayed.`,
      source: 'https://en.wikipedia.org/wiki/Tysfjord',
    },
    queen: {
      name: 'The Sleeping Queen',
      icon: '👸',
      difficulty: 'medium',
      clue: 'South of the town somebody very large is lying on her back. Her chest seems to rise and fall.',
      fact: 'From the town square in Narvik you can see a queen asleep on her back. She is a mountain, 1,575 metres high. Its real name is Skjomtinden, but everybody just calls it Dronninga, the Queen. She has a good profile, for her age.',
      more: `You need the right place to see her. From other sides she is only a mountain with a glacier, and people regularly point at the wrong peak and swear that they can see the nose.

The hiking club takes people up in summer. She has not been known to complain.`,
      source: 'https://no.wikipedia.org/wiki/Skjomtind',
    },
    wreck: {
      name: 'The bow on the beach',
      icon: '⚓',
      difficulty: 'medium',
      clue: 'Halfway in along the narrow fjord, below the railway, something rusty points up out of the water.',
      fact: 'The front of the German destroyer Georg Thiele has stood on this shore since 13 April 1940. The ship was badly damaged and could not get away, so the captain ran her aground to let his men escape. More than a dozen had been killed.',
      more: `Ten German destroyers brought soldiers to Narvik on [9 April 1940](war). British warships came after them twice, and in the end not one of the ten got home. Some were sunk in the harbour, others in this fjord, where there was no way out.

The ship was 119 metres long. She later broke in two, and most of her now lies under water. Divers come from all over Europe to see her.

You can walk here from the road and look at the bow, but please do not climb on it. It is a memorial, and the steel is sharp.`,
      source: 'https://www.visitnarvik.com/en/shipwreck-z2-georg-thiele',
    },
    planes: {
      name: 'An airport for one day',
      icon: '🛩️',
      difficulty: 'medium',
      clue: 'There is a lake in the hills to the north-east. Look at what lies on the bottom. It does not look like fish.',
      fact: 'In April 1940 eleven German transport planes landed on the ice of this lake with supplies. Ten of them could not take off again. Then spring came. Some were lifted out in the 1980s and stand in museums, but three are still down there.',
      more: `The lake is called Hartvikvatnet. The planes were Junkers 52, three-engined and slow, with a skin like corrugated iron. The Germans had lost their ships in the fjord and needed help from the air, and a frozen lake was the only flat place around.

Norwegian soldiers took the lake soon after and tried to get some of the planes ready for themselves. The ice was quicker.

After more than forty years in cold, fresh water the planes were in surprisingly good shape. One stands in the Norwegian Armed Forces’ aircraft collection near Oslo airport.`,
      source: 'https://en.wikipedia.org/wiki/Hartvikvatnet',
    },
    cairn: {
      name: 'The wrong top',
      icon: '🎩',
      difficulty: 'hidden',
      clue: 'A gentleman in a hat has built something high up, and is very proud. Then he turns round.',
      fact: 'In 1889 the Danish climber Carl Hall got to this top beside Stetind, saw that the real summit was still about 90 metres higher across a gap, and gave up. He built a cairn where he stood. The spot is now called Halls fortopp, “Hall’s lower top”.',
      more: `Hall was no beginner. He was the first to climb around fifty Norwegian mountains, most of them over 2,000 metres. This one simply had another behind it.

It is not a bad thing to be remembered for. Everybody who climbs Stetind the normal way has to pass over Hall’s top first, and many stop there and look at the rest, and find that he had a point.`,
      source: 'https://en.wikipedia.org/wiki/Stetinden_(Narvik)',
    },
    border: {
      name: 'Norway, at its thinnest',
      icon: '📏',
      difficulty: 'hidden',
      clue: 'In the far south-west corner somebody is standing with one foot in the sea, and holding a tape measure.',
      fact: 'From the end of this fjord it is only 6.3 kilometres to Sweden. Norway is about 1,750 kilometres long, and here you can walk right across it, from salt water to the border, before lunch.',
      more: `The place is called Hellmobotn, or Vuodnabahta in [Lule Sámi](lulesami). There is no road. You come by boat, or on foot over the mountains.

The Sámi walked this way long before there was a border to cross. During [the war](war) people fled through here to neutral Sweden, by night, often with local Sámi guides. Today it is a hiking route, and the border is a heap of stones painted yellow.

Finnmark, in the far north, has a spot that is thinner still. We do not mention it here.`,
      source: 'https://www.visitnarvik.com/en/hellmobotn-recreation-area',
    },
    engines: {
      name: 'Sold to Wales, hardly used',
      icon: '🚂',
      difficulty: 'hidden',
      clue: 'A green steam engine stands on a small quay in the inner harbour. The man beside it has a letter, and it is not a love letter.',
      fact: 'A British company began this railway in the 1880s and ordered 20 steam engines. It could pay for one and a half. In 1891 bailiffs in Norway seized two of them. In the end they were sold to a coal railway in Wales, and worked there instead.',
      more: `The company wanted to carry Swedish iron ore to the sea. It called its harbour Victoriahavn, after the Swedish crown princess Victoria. It built a few kilometres of track, ran out of money in 1889, and left behind some embankments and a good deal of disappointment.

The engines were strong for their size, with eight driving wheels each. The Barry Railway near Cardiff liked them, and later ordered more engines with eight.

The two states finished the line themselves, in 1902. By then the harbour had taken back the name of the old farm on the spot: Narvik.`,
      source: 'https://en.wikipedia.org/wiki/Barry_Railway_Class_D',
    },
  },
  sights: {
    harbour: {
      name: 'The ore harbour',
      icon: '🚢',
      fact: 'This is why there is a town here. Iron from the mines in [Kiruna](kiruna), in Sweden, needs a harbour that never freezes, and the warm sea current keeps this one open all winter. About 20 million tonnes a year go out from here.',
      more: `Sweden’s own coast is on the Baltic Sea, which used to be shut by ice for months. So the Swedes send the ore over the mountains to Norway.

The trains are emptied into twelve enormous silos blasted into the rock below ground. A ship comes in high and light, takes on ore for 12 to 48 hours, and leaves with only a thin strip of its side showing. The mining company, LKAB, digs up about 80 per cent of all the iron ore in the European Union.

In 1940 the same ore brought [the war](war) here. Germany needed it for steel, and Britain wanted to stop it.`,
      source: 'https://lkab.com/en/lkab-in-narvik/',
      at: [-2, 2.1, 1.3],
      size: [2.6, 1.8],
    },
    railway: {
      name: 'The Ofoten Line',
      icon: '⚡',
      fact: 'The ore trains weigh 8,600 tonnes, and it is downhill all the way from Sweden. The engines brake with their motors, which turns them into power stations. They make five times the electricity they use, enough to send the empty trains back up.',
      more: `The line is 43 kilometres long and climbs from the quay to more than 500 metres above the sea. A train is 750 metres long, with 68 wagons, and about a dozen come down every day.

[Navvies](navvy) blasted it out of the mountainside in four years, with hand drills and dynamite. The first train ran in November 1902.

It has no connection with the rest of Norway’s railways. If you want to go from Narvik to Oslo by train, you travel through Stockholm, and it takes about a day and a night. Nobody can say you have not seen Sweden.

There is a passenger train as well. Sit on the left on the way up.`,
      source: 'https://en.wikipedia.org/wiki/Iron_Ore_Line',
      at: [5.2, -2.15, 1.9],
      size: [3.4, 0.7],
    },
    bridge: {
      name: 'The Hålogaland Bridge',
      icon: '🌉',
      fact: 'When it opened in 2018 this was the longest suspension bridge north of the [Arctic Circle](arcticcircle): 1,145 metres between the towers. The old road went all the way round the fjord. The bridge saves 17 kilometres each time somebody has forgotten the milk.',
      more: `The main span is almost as long as that of the Golden Gate Bridge in San Francisco, which is 1,280 metres. The steel parts were made in China and came the whole way by ship.

You can still take the old road. It crosses the fjord further in, on a smaller suspension bridge from 1964. That one was a wonder too, in its time.

Hålogaland is an old name for this part of the country. In Viking times it was a kingdom.`,
      source: 'https://en.wikipedia.org/wiki/H%C3%A5logaland_Bridge',
      at: [2.5, -4, 2.2],
      size: [1.2, 2.6],
    },
    mountain: {
      name: 'Narvikfjellet',
      icon: '🚡',
      fact: 'Most ski resorts have a village. This town has a ski resort: the slope starts about 1,000 metres up and ends among the houses, with the fjord right below. In February 2029 the best alpine skiers in the world come here for their championships.',
      more: `Narvik is a town of about 14,000 people. It had tried to get the World Championships before and lost. In 2024 it beat Val Gardena in Italy by 11 votes to 8.

The gondola goes up to 656 metres. In summer you can stand there at midnight in full sunlight, from the end of May to the middle of July. In December the sun does not rise at all, and people ski under floodlights, or under the northern lights if those happen to be on.`,
      source: 'https://www.norwaysbest.com/en/narvik/ski-resort/world-championships-2029',
      at: [2.6, 0.2, 3.4],
      size: [2.2, 1.8],
    },
    battles: {
      name: 'Narvik, 1940',
      icon: '🕯️',
      fact: 'On 28 May 1940 Norwegian, French, Polish and British forces took Narvik back from the Germans. It was Nazi Germany’s first big defeat of the war. Eleven days later the allies had to leave. More than a thousand had died here, on both sides.',
      more: `The Germans came on [9 April](war), for [the ore](kiruna) and the harbour. That morning they sank two old Norwegian ships, Eidsvold and Norge, and some 280 sailors died within the hour. Two sea battles followed, and then seven weeks of fighting in snow-covered mountains.

But France was falling, and the soldiers were needed there. They were taken away in secret in early June. By then German bombs had set fire to much of the town.

There were prisoners here later in the war. In Beisfjord, at the end of the next fjord, more than 500 men from Yugoslavia, most of them Serbs, died in a camp in 1942. In one night in July 288 of them were murdered. Most of the guards were German, and some were Norwegian.

Narvik’s war museum is run by a peace centre. It asks more questions than it answers, and many of them are about today.`,
      source: 'https://www.royalcourt.no/news/the-first-allied-victory',
      at: [-2.95, -1.55, 1.1],
      size: [1, 1],
    },
    stetind: {
      name: 'Stetind',
      icon: '🏔️',
      fact: 'Norway’s national mountain, chosen by radio listeners in 2002. It rises 1,392 metres straight from the fjord, with a flat top like an anvil. The English climber Slingsby, who failed to get up, called it the ugliest mountain he had ever seen.',
      more: `Germans, Danes and Englishmen had all tried and turned back. On 30 July 1910 three young Norwegians made it: Ferdinand Schjelderup, Alf Bryn and Carl Wilhelm Rubenson. Rubenson led the way across the hardest bit, a smooth slab where there is one thin crack for the fingers and nothing at all for the feet. It was his 25th birthday.

They were in good form. A few days later they were also first up the Svolvær Goat, in Lofoten.

The philosopher Arne Næss climbed Stetind in winter in 1963. He later became known for the idea that nature has a value of its own, whether we have a use for it or not.

The mountain is on Narvik’s coat of arms. In Lule Sámi its name is Stáddá.`,
      source: 'https://en.wikipedia.org/wiki/Stetinden_(Narvik)',
      at: [-8.7, 10.9, 6.4],
      size: [3, 2.6],
    },
    polarpark: {
      name: 'Polar Park',
      icon: '🐺',
      fact: 'The northernmost animal park in the world. Bears, lynx, wolverines and wolves live here in patches of real forest, about 40 animals on land as big as 150 football pitches. If you do not see any, they have seen you.',
      more: `At nightfall the wolves often howl. They do it to find each other, and to tell others that this place is taken. Each wolf tends to pick a note of its own, so that a few of them sound like many.

Some of them have been used to people since they were pups, and visitors can go in and meet them, with a keeper. It is a way to do something about a very old fear. Wild wolves are rare in Norway, and people argue about them more than about almost any other animal.`,
      source: 'https://en.wikipedia.org/wiki/Polar_Park_(animal_park)',
      at: [10.6, -11, 1.9],
      size: [2.8, 2.8],
    },
  },
  topics: {
    navvy: {
      name: 'Navvies',
      when: '“Rallar”, about 1850–1920',
      text: 'The men who built the railways, roads and power stations of Norway and Sweden, before there were machines to do it. They went on foot from one job to the next, with a wide hat and all they owned in a bundle. They were known for hard work, hard drinking and good songs. The path they used beside the Ofoten Line is now one of the finest walks in the area.',
      source: 'https://nordnorge.com/en/artikkel/rallarveien-in-narvik-is-a-historic-hike-for-nature-lovers/',
    },
    kiruna: {
      name: 'Kiruna',
      when: 'Mining town in Sweden, founded in 1900',
      text: 'The biggest underground iron mine in the world lies here, about 170 kilometres by rail from Narvik. It has grown so far in under the town that the ground is cracking, so the town is being moved, about three kilometres to the east. In August 2025 the large wooden church went as well: in one piece, on wheels, slower than you walk.',
      source: 'https://en.wikipedia.org/wiki/Kiruna',
      coords: [67.855, 20.225],
      across: 400,
    },
    lulesami: {
      name: 'Lule Sámi',
      when: 'A language on both sides of the border',
      text: 'One of several Sámi languages, spoken in Sweden and around Tysfjorden. By one count only about 650 people have it as their mother tongue. Many families here lived from the sea and small farms rather than from reindeer. The Árran centre in Drag, by the fjord, teaches it, prints it and makes sure that children hear it.',
      source: 'https://en.wikipedia.org/wiki/Lule_S%C3%A1mi_language',
    },
  },
})

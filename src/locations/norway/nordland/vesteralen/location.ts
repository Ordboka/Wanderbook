import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Vesterålen',
  kind: 'area',
  tagline: 'Lofoten’s quiet neighbour. Whales at breakfast, rockets after lunch, and half a boat out in the fog.',
  coords: [68.95, 15.15],
  secrets: {
    havmann: {
      name: 'The man with the crystal',
      icon: '🗿',
      difficulty: 'easy',
      clue: 'On the shore at Bø a tall, rusty man has been standing with his back to the houses for a long time. There is something shiny in his hands.',
      fact: 'The Man from the Sea is more than four metres tall and made of iron. He holds out a crystal that catches the light, as a gift to the sea. The artist Kjell Erik Killi Olsen put him here in 1994, close to where people used to row out to fish.',
      more: `The sea gave people here everything they had, and it took a good many of them. He can be seen as a monument to those.

His skin is rough, as if shells had grown on it. Few people walk all the way round him, and so they miss somebody: on his back there is a small woman in gold.

He is one of 36 works in a sculpture collection that is spread over the whole county.`,
      source: 'https://skulpturlandskap.no/artwork/the-man-from-the-sea/omtale/',
    },
    suitcase: {
      name: 'The morning the suitcase was opened',
      icon: '💼',
      difficulty: 'medium',
      clue: 'By the rocket base stands a man with a letter that he is sure he has sent. Follow the northern lights rocket, and see who else does.',
      fact: 'On 25 January 1995 a rocket left Andøya to study the northern lights. On Russian radar it looked like a missile. President Yeltsin was handed the suitcase that controls the nuclear weapons. After some minutes the rocket turned out to be heading for Svalbard.',
      more: `The scientists had done everything right. They had told thirty countries, including Russia, well in advance. The letter arrived at the Foreign Ministry in Moscow. Nobody passed it on to the people with the radar.

The rocket rose to 1,453 kilometres, collected its data, and came down in the sea as planned after 24 minutes. By then the suitcase was closed again. As far as anybody knows it is the only time it has been opened in earnest.

The lesson is a simple one: if you get a letter about a rocket, do forward it.`,
      source: 'https://en.wikipedia.org/wiki/Norwegian_rocket_incident',
    },
    seadragon: {
      name: 'A sea dragon in the bog',
      icon: '🦕',
      difficulty: 'hidden',
      clue: 'On the east side of Andøya, a man with a small hammer is looking for coal. The ground has something older and toothier to show him.',
      fact: 'One small patch of Andøya is the only place on mainland Norway with rocks from the age of the dinosaurs. They drilled for coal here in the 1800s. Later somebody found bones: an ichthyosaur, a reptile shaped like a dolphin, with enormous eyes.',
      more: `The rest of the country is mostly much older, very hard, and scraped clean by the ice. Here about eight square kilometres of sandstone and shale were left in peace, some 150 million years old.

The first bones turned up in 1952. In 1971 geologists led by Arne Dalland dug out most of a skeleton. It belonged to an animal related to Ophthalmosaurus, “the eye lizard”, which hunted in deep, dark water.

The coal was real too, but there was never enough of it to be worth the trouble.`,
      source: 'https://nhm.uio.no/samlinger/paleontologi/databaser/andoya',
    },
    draug: {
      name: 'Half a boat',
      icon: '👻',
      difficulty: 'medium',
      clue: 'Off Bø, when the fog comes in, there is a boat that is missing something. Count the ends.',
      fact: 'The draug is the ghost of a man lost at sea. He has seaweed for hair, wears oilskins, and sails in half a boat. It was bad luck to meet him. People in Bø told so many stories about him that the municipality put his half boat in its coat of arms.',
      more: `Every village on this coast had seen him, or knew somebody who had. He could race you home, and it was wise to let him win. In some tales he screams. In others you only hear the oars creak.

It was a way to talk about something hard. In the days of open boats the sea took people every winter, and many were never found.

The arms were approved in 1987: half a silver boat, with mast and square sail, on black. It may be the only municipality in the world that is represented by a ghost. He has not asked for a fee.`,
      source: 'https://www.lifeinnorway.net/draugen-sea-spirit/',
    },
    queen: {
      name: 'Her Majesty has sandwiches',
      icon: '👑',
      difficulty: 'medium',
      clue: 'On the ridge above Nyksund somebody is out walking with a rucksack. Look at the hat. That is not a hat.',
      fact: 'In 1994 [Queen Sonja of Norway](sonja) walked over the mountains between Stø and Nyksund, and liked it. The path has been called Dronningruta, “the Queen’s Route”, ever since. It is about 15 kilometres long, and there is no red carpet.',
      more: `The Queen is a keen hiker and has walked in the mountains in every part of the country. People who meet her on a path say “hei”, which is what you say to anybody you meet in the mountains, and she says “hei” back.

You go one way over the tops, with the ocean below you, and come back along the shore. The highest point is 448 metres.

In a rucksack in Norway you find sandwiches wrapped in paper, a bar of chocolate, an orange and something woollen. As far as is known, a royal rucksack is no different.`,
      source: 'https://www.visitnorway.com/listings/dronningruta-nyksund-sto/190179/',
    },
  },
  sights: {
    whales: {
      name: 'The whales of Andenes',
      icon: '🐋',
      fact: 'Off Andenes the seabed drops into a canyon more than a thousand metres deep, close to land. Sperm whales dive there for squid, all year round. They are all male. The females and the young stay in warmer water, further south.',
      more: `A grown male is about 16 metres long and weighs as much as a loaded lorry. A third of him is head, and in it is the largest brain of any animal. He holds his breath for half an hour or more, comes up to breathe for a few minutes, lifts his tail and is gone.

The boats listen for them first. A sperm whale clicks, louder than any other animal makes a sound, and uses the echo to find squid in the dark.

Now and then they take a nap. Then they stand upright in the water, like fence posts.`,
      source: 'https://arcticnorway.com/experience/wildlife-and-safaris/whale-safari-in-vesteralen/',
    },
    space: {
      name: 'The spaceport',
      icon: '🚀',
      fact: 'On 5 September 2026 a rocket went from Andøya into orbit round the Earth, the first ever to do so from mainland Europe outside Russia. The one before it, in 2025, flew for 30 seconds and fell in the sea. That is what tests are for.',
      more: `Rockets are nothing new here. The first, called Ferdinand, went up in August 1962, and more than a thousand have followed. Most of them were small, and flew straight through the northern lights to measure what goes on in there.

Why here? There is open sea to the north, so nobody lives underneath, and the northern lights are right overhead.

The new one, Spectrum, is 28 metres tall and built by a young German company. It carried a handful of satellites, each the size of a loaf of bread or so. The neighbours are about as used to it as one can be. The sheep look up, and go on eating.`,
      source: 'https://www.esa.int/Enabling_Support/Space_Transportation/Boost/Isar_Aerospace_achieves_first_launch_to_orbit_from_continental_Europe',
    },
    bleik: {
      name: 'Bleik and its bird mountain',
      icon: '🏖️',
      fact: 'Bleik has one of the longest beaches in Norway, white as sugar. “Bleik” even means pale. Out in the sea in front of it stands Bleiksøya, a rock shaped like a tent, where the puffins come back every year around 14 April, almost to the day.',
      more: `They have spent the winter far out on the ocean, and nobody knows how they agree on a date. In August they leave again. There used to be some 75,000 pairs. As in many places, there are now far fewer.

White-tailed eagles live there too. For an eagle, Bleiksøya is a restaurant.

The village lies behind the beach with its houses close together, out of the wind. In June you can stand on the sand at midnight with the sun in your eyes. People do swim. They come out faster than they went in.`,
      source: 'https://en.wikipedia.org/wiki/Bleiks%C3%B8ya',
    },
    nyksund: {
      name: 'Nyksund, the village that came back',
      icon: '🏚️',
      fact: 'Around 1900 up to a thousand people crowded into Nyksund in the fishing season. Then boats grew too big for the harbour, and in 1975 the last resident left. Ten years later young people from all over Europe came with hammers and paint.',
      more: `For years there was nobody here but gulls. Doors banged, roofs came down, and storms walked through the kitchens.

In 1985 a German social worker started a project with a university in Berlin. Hundreds of young people came to repair the old quays, a hundred at a time at the most, for about ten years.

Some fell for the place. About fifteen people now live here all year, and there are rooms, cafés, art and music. The gulls have kept some of the best window ledges.`,
      source: 'https://snl.no/Nyksund',
    },
    finnmarken: {
      name: 'The ship in the glass house',
      icon: '🚢',
      fact: 'In Stokmarknes a whole ship stands indoors. MS Finnmarken sailed for the coastal express from 1956 to 1993, and was pulled ashore in 1999. After more than twenty years of rain and rust she got her own glass building, in 2021.',
      more: `She is here because this is where it all began. The captain Richard With ran a small shipping company from Stokmarknes, and in 1893 he promised the government something no one else dared: a ship to a timetable, all year, along a coast with hardly any lights.

She is 81 metres long, and one of the largest things in any museum in the world. You can go on board and walk about.

The real ships still call at the quay outside, twice a day, one going north and one going south. The old one looks on through the window.`,
      source: 'https://en.wikipedia.org/wiki/Hurtigrutemuseet',
    },
    sortland: {
      name: 'Sortland, the blue town',
      icon: '💙',
      fact: 'In the 1990s the artist Bjørn Elvenes painted his house blue, and thought the rest of the town should follow. Sortland talked about it for years. Then it did. Today a good part of the centre is blue, in as many shades as the sea outside.',
      more: `He had studied in Kraków in Poland when it was a grey city, and wanted a picture that you could walk about in.

It did not go smoothly. The artist wanted one thing, the architects another, and the council a committee. Elvenes fell out with them and went straight to the owners of the houses, with a brush. A reader of the local paper called it all “delightful madness”.

They have made up since. The sports hall is called Blåbyhallen, “the Blue Town Hall”, and if you want to paint your shop red, you may have to explain yourself.`,
      source: 'https://www.lifeinnorway.net/why-sortland-turned-itself-blue',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Ekeberg',
  kind: 'area',
  tagline: 'A wooded ridge above the fjord. The trees are full of art, and the hill used to have a king.',
  coords: [59.8985, 10.765],
  pin: [9.9, 4.7, 1.05],
  secrets: {
    couple: {
      name: 'For better or for worse',
      icon: '🫂',
      difficulty: 'easy',
      clue: 'Two people have been hugging between the pines since 2013. Look up.',
      fact: 'A shiny couple hangs in a tight embrace on a wire between two tall trees, turning a little in the wind. It is “The Couple” by the artist [Louise Bourgeois](bourgeois). It looks almost weightless, and weighs about 600 kilograms.',
      more: `The two are wound together in a spiral, a shape Bourgeois loved. “The spiral is important to me. It is a twist,” she said. Are they holding each other up, or holding each other back? She left that to you.

They are part of Ekebergparken, a sculpture park that opened in September 2013. [Christian Ringnes](ringnes) paid for it. The gates never close and nobody sells tickets, so you can go for a walk in the woods and bump into a masterpiece on the way.`,
      source: 'https://ekebergparken.com/en/artworks/the-couple',
    },
    farm: {
      name: 'One at a time, please',
      icon: '🐐',
      difficulty: 'easy',
      clue: 'Somebody small is waiting for a ride. Somebody with horns has noticed.',
      fact: 'Children in Oslo have learned to ride at Ekeberg since the 1950s, in a school run by the same family for three generations. Around the stables there is a small farm where goats, pigs, geese and peacocks walk about among the visitors.',
      more: `Small children can sit on a pony and be led once around the yard. In our version the goat got ideas. In real life the goats are more interested in your jacket.`,
      source: 'https://www.visitoslo.com/activity/ekt-riding-school-and-petting-zoo',
    },
    drawers: {
      name: 'Venus has storage',
      icon: '🗄️',
      difficulty: 'medium',
      clue: 'A very old beauty in the clearing has handles in unexpected places.',
      fact: '[Salvador Dalí](dali) took the most famous statue of the goddess Venus and gave her drawers, in the head, the chest, the stomach and the knee. For him they stood for the secrets we all keep shut inside us.',
      more: `Dalí made the first one in plaster in 1936. The bronze at Ekeberg is from 1964, and 2.2 metres tall. The idea came from Sigmund Freud, the doctor in Vienna who thought that people carry hidden wishes and memories without knowing it, and that you could open them, one by one, by talking.

The real drawers do not open for visitors. We looked in them for you.`,
      source: 'https://ekebergparken.com/en/artworks/venus-de-milo-aux-tiroirs',
    },
    frame: {
      name: 'Scream here',
      icon: '🖼️',
      difficulty: 'medium',
      clue: 'An empty picture frame at the edge of the woods. It needs a face, and some noise.',
      fact: 'In 2013 the artist [Marina Abramović](abramovic) asked 270 people from Oslo to stand here and scream their hearts out, in honour of the painter [Edvard Munch](munch). The steel frame is still here, and anyone may take a turn.',
      more: `[The Scream](munch) had made this view famous, but the person in Munch’s picture may only be covering the ears. Abramović let ordinary people really let it out, with the fjord in front of them, and filmed it. The film belongs to the work, together with the frame.

It is harder than it sounds. Most people look around first to see if anyone is listening. Then they do it, and walk away looking rather pleased.`,
      source: 'https://ekebergparken.com/en/artworks/the-scream',
    },
    dilemma: {
      name: 'Any moment now',
      icon: '🤿',
      difficulty: 'medium',
      clue: 'A boy, a diving board, and a rather long way down to the water.',
      fact: 'A small bronze boy sits at the end of a diving board, high above the fjord. He is both eager and afraid. The artists Elmgreen & Dragset called him “Dilemma”, and he has been making up his mind since 2017.',
      more: `Michael Elmgreen is Danish and Ingar Dragset is Norwegian, and they have worked together since the 1990s. Many statues show generals and kings after the brave deed. This one shows the moment before, which everybody knows: the water looked much closer from the ground.`,
      source: 'https://ekebergparken.com/en/artworks/dilemma',
    },
    skyspace: {
      name: 'Who painted the sky?',
      icon: '🌈',
      difficulty: 'medium',
      clue: 'A round mound with a hole in the top. By day it is only a hole. At dusk people go in and look up.',
      fact: 'Under the grass is a round room with a hole in the roof. At dusk hidden lamps slowly colour the walls, and your eyes are fooled: the sky in the hole seems to turn green, pink or black. It was made by the artist James Turrell.',
      more: `Nothing happens to the sky, of course. Your brain judges every colour by the ones around it, so when the wall turns orange, the evening looks bluer than it is.

The hole has no glass, so rain and snow fall straight in. Next door is a second work, the Ganzfeld, a white room without corners, filled with coloured light. People lose all sense of where the wall is, and feel that they have walked into a cloud. Both rooms were built where the city had kept its drinking water, in tanks from 1916.`,
      source: 'https://ekebergparken.com/en/artworks/skyspace-the-color-beneath-ganzfeld-double-vision',
    },
    king: {
      name: 'The king who moved out',
      icon: '👑',
      difficulty: 'hidden',
      clue: 'Not every door in a cliff leads to a cellar. Knock softly: he hates noise.',
      fact: 'An old legend says a king lived inside this hill: small, wrinkled and red-eyed. In 1814 he had had enough of the noise from the city, packed his things, and moved in with his brother in Kongsberg, a mining town 70 kilometres away.',
      more: `The Ekeberg King belonged to the hidden people, who in Norwegian folklore live inside the hills with farms and cows of their own. The story was written down in the 1800s by [Peter Christen Asbjørnsen](moe), who collected folk tales.

The king was said to be so old that he had seen the forest at [Nesodden](nesodden), across the fjord, cut down seven times. On Sundays he put on another shape, and walked among the young ladies from town as Bernt Anker, a rich and elegant merchant.

It was just as well that he left. In 1995 a motorway tunnel opened, straight through the hill. Think of the noise.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ekebergkongen',
    },
    nightrun: {
      name: 'The secret tram',
      icon: '📸',
      difficulty: 'hidden',
      clue: 'A night walker with a camera waits by the tracks. By day there is nothing to see.',
      fact: 'In the 1960s the tram bosses said this line could not possibly be joined to the one in the west. Then some of their own people tested it at night, behind the bosses’ backs, and it worked. A man on an evening walk took a photograph, and the secret was out.',
      more: `The bosses wanted the trams gone, and buses instead, so a tram that worked was awkward news. The two lines were joined in 1969. Suddenly people could ride straight across the city, and far more of them did.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ekebergbanen',
    },
    norge: {
      name: 'Parking for one airship',
      icon: '🎈',
      difficulty: 'hidden',
      clue: 'Three lumps of concrete and a small plaque at the far edge of the plain. Something very long once hung on here.',
      fact: 'In April 1926 the airship Norge stopped here for a few hours, on its way from Rome to the North Pole. It was 106 metres long, so it could not just land: a tall mast was built, and the ship hung on to it by the nose. The base is still in the grass.',
      more: `It came on 14 April and flew on at one o’clock in the night, first to Russia and then to Svalbard, the islands in the far north. There another mast was waiting, and the flight over the Pole began.

Oslo later thought of building an airport on this plain. The footballers who play here every summer can be glad that nothing came of it.`,
      source: 'https://en.wikipedia.org/wiki/Norge_(airship)',
    },
  },
  sights: {
    park: {
      name: 'Ekebergparken',
      icon: '🚶‍♀️',
      fact: 'This wood is a sculpture park, and it never closes. You meet the art between joggers, prams and dogs, and some of it could be a visitor. “Walking Woman” by the British artist Sean Henry is bronze, painted by hand, and 2.2 metres tall.',
      more: `She has been about to take the next step since 2013. If you go close, you can see the marks of the artist’s fingers and tools. He left them there on purpose. There are five of her in the world, and one walks along a shopping street in Woking in England, where Henry was born.

People have used this hill for a very long time. Between the sculptures you pass burial mounds, old stone fences and the traces of a Stone Age camp. Bring good shoes, and be polite to anybody who stands very still.`,
      source: 'https://ekebergparken.com/en/artworks/walking-woman',
    },
    viewpoint: {
      name: 'The view of The Scream',
      icon: '🌅',
      fact: 'One evening around 1891 the painter [Edvard Munch](munch) was walking with two friends when the sky turned red as blood. The friends walked on. He stood still, shaking with fear. Many believe it happened up here, on the road over Ekeberg.',
      more: `That evening became The Scream. If you know the painting, compare: the bay, the islands and the bend of the shore are all down there. Nobody can prove the exact spot, and several bends in the road would like to be the right one.

The friends are in the picture too. They are the two dark figures at the back, walking off without noticing a thing.

You can do the walk yourself. Take the tram to Ekebergparken, follow the path along the edge, and choose a clear evening. A red sky is common in late autumn. The fear is optional.`,
      source: 'https://www.visitnorway.com/places-to-go/eastern-norway/oslo/the-echo-of-the-scream/',
      at: [-11.37, -3.87, 3.1],
      size: [2.4, 1.4],
    },
    carvings: {
      name: 'Oslo’s oldest pictures',
      icon: '🦌',
      fact: 'More than 5,000 years ago, hunters scratched 13 figures into this rock: mostly elk, a bird, and Oslo’s first portrait of a human. The rock lay close to the shore. The land has risen about 40 metres since then.',
      more: `The ice of the last ice age was up to three kilometres thick, and it pressed the land down. When it melted, the ground began to rise again, slowly, like a cushion after somebody stands up. It is still rising.

The carvings were found on a Sunday in September 1915 by Paul Johannessen, who worked at the university’s museum. He had sat down on the rock for a rest. The lines are so faint that people had walked past them for ages.

They were not the last to like the place. Farmers of the [Iron Age](ironage) left some 60 burial mounds on the ridge, among them the low, round humps between the trees.`,
      source: 'https://lokalhistoriewiki.no/wiki/Helleristningene_i_Familiedalen',
      at: [0.07, 8.16, 2.4],
      size: [2.8, 1.8],
    },
    restaurant: {
      name: 'The Ekeberg restaurant',
      icon: '🍸',
      fact: 'When it opened in 1929 it looked like something from the future: straight, simple and full of glass. It was one of the first buildings in Norway in the [functionalist](funkis) style. It was not white, but a warm brown, like the trunks of the pines.',
      more: `The architect was Lars Backer, one of the first to bring the new style to Norway. He died in 1930, only 38 years old, and hardly had time to see how many would follow him.

The house had a hard life. In 1997 it closed, and for years it stood empty above the city, with the best view in town and nobody at the tables. In 2005 it was repaired and opened again. Now it is protected by law, so the future from 1929 will stay as it was.`,
      source: 'https://en.wikipedia.org/wiki/Ekebergrestauranten',
      at: [-6.9, 4.29, 4.95],
      size: [3.8, 2.4],
    },
    norwaycup: {
      name: 'Norway Cup',
      icon: '⚽',
      fact: 'Every summer this plain fills with children in football boots. Norway Cup is one of the biggest youth tournaments in the world: some 2,000 teams from dozens of countries, and more than 5,000 matches in about a week.',
      more: `The local club, Bækkelaget, started it in 1972 with 420 teams. There were girls’ teams from the very first year, at a time when many still thought that football was not for girls.

Teams from other countries often sleep on classroom floors around the city, eat in huge tents, and swap shirts and songs in the queue. Ask a Norwegian about it, and you will probably hear about a match lost 0–9, in the rain, on the best week of their childhood.`,
      source: 'https://no.wikipedia.org/wiki/Norway_Cup',
      at: [3.88, -13.71, 4.9],
      size: [6, 3.8],
    },
    tram: {
      name: 'Ekebergbanen',
      icon: '🚋',
      fact: 'The tram has climbed the ridge since 1917. In 1960 the city council voted to scrap every tram in Oslo. The people up here collected signatures instead, year after year, until the council took it back in 1977.',
      more: `Cars and buses were the future in the 1960s, and many cities in Europe tore up their rails. Oslo planned to do the same, one line at a time. A side branch, to Simensbråten, did close in 1967. The main line never did.

The old Ekeberg trams were red and grey, and ran on twice the voltage of the trams in town. That gave them strength for the hill. The climb is still one of the finest rides in the city: sit on the side of the fjord.`,
      source: 'https://lokalhistoriewiki.no/wiki/Ekebergbanen',
    },
  },
  topics: {
    bourgeois: {
      name: 'Louise Bourgeois',
      when: 'Artist, 1911–2010',
      text: 'She was born in Paris and lived in New York. Her parents repaired old tapestries, and her giant spiders are portraits of her mother, who was patient, clever and always weaving. She made art about family, love and the fear of being left. The world noticed late: she was 70 when she got her first big museum exhibition, and she worked until she died at 98.',
      source: 'https://en.wikipedia.org/wiki/Louise_Bourgeois',
    },
    dali: {
      name: 'Salvador Dalí',
      when: 'Artist, 1904–1989',
      text: 'A Spanish painter with melting clocks in his pictures and a moustache that pointed at the ceiling. He was the most famous of the surrealists, artists who wanted to show dreams as if they were real. He also made a telephone with a lobster for a handset.',
      source: 'https://en.wikipedia.org/wiki/Salvador_Dal%C3%AD',
    },
    abramovic: {
      name: 'Marina Abramović',
      when: 'Performance artist, born 1946',
      text: 'She comes from Belgrade in Serbia, and her own body is her material. In New York in 2010 she sat silent on a chair in a museum for around three months, while more than a thousand people took turns to sit down and look her in the eyes. Some of them cried.',
      source: 'https://en.wikipedia.org/wiki/Marina_Abramovi%C4%87',
    },
    ringnes: {
      name: 'Christian Ringnes',
      when: 'Businessman and collector, born 1954',
      text: 'He belongs to a family of brewers, made his money in property, and gave Oslo this sculpture park. Not everybody was grateful at first: people argued about the trees, and about whether one rich man should decide on so much art. He also collects miniature bottles, and once opened a museum for them.',
      source: 'https://en.wikipedia.org/wiki/Christian_Ringnes',
    },
    funkis: {
      name: 'Functionalism',
      when: 'Building style, from the 1920s',
      text: 'A building should look like what it is for. No columns, no curls, no pretending: flat roofs, white walls, and long bands of windows that let in light and air. Norwegians took to it quickly, and call it “funkis”.',
      source: 'https://en.wikipedia.org/wiki/Functionalism_(architecture)',
    },
    ironage: {
      name: 'The Iron Age in Norway',
      when: 'About 500 BC to AD 1050',
      text: 'The long age when people in the north learned to make iron from the ore in their bogs. They cleared fields, lived in long houses with their animals at one end, and buried important people under mounds of earth and stone, often with a good view. The last part of it is the Viking Age.',
      source: 'https://lokalhistoriewiki.no/wiki/Kjeldearkiv:Fornminner_p%C3%A5_Ekeberg',
    },
  },
})

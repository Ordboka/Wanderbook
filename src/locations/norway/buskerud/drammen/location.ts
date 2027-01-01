import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Drammen',
  kind: 'area',
  tagline: 'Two towns that did not get on, one river, and a road that goes round and round inside a hill.',
  coords: [59.74, 10.2],
  secrets: {
    cars: {
      name: 'New car, sir?',
      icon: '🚗',
      difficulty: 'easy',
      clue: 'A very large ship with no windows has come in from the fjord. Its back door is open.',
      fact: 'If you see a new car in Norway, it has probably been to Drammen. About three out of four come ashore on this quay. In 2025 there were some 148,000 of them, and nearly all were electric.',
      more: `They are driven off the ship one by one, by people who drive more new cars in a day than most of us in a lifetime, and own none of them.

A hundred and fifty years ago the traffic went the other way: timber came floating down the river, and ships took it to the Netherlands and Britain. This was one of the biggest timber harbours in the country.

The first car came in 1964. It was a Datsun, and it was not electric.`,
      source: 'https://drammenhavn.no/en/services/car-logistics/',
    },
    sprint: {
      name: 'The race round the church',
      icon: '⛷️',
      difficulty: 'medium',
      clue: 'It is not winter, but somebody by the market square is waxing a pair of skis.',
      fact: 'In March the World Cup in cross-country skiing comes to town. The streets have no snow by then, so some 200 lorries bring it. The skiers race from the market square up around Bragernes Church, and then the lorries take it away.',
      more: `It is a little over a kilometre, with a hill to the church door that has ruined many a good plan. A race takes about three minutes, and thousands stand along the fence with cowbells.

The snow is made at Konnerud, on the hill south of the town, and brought down the evening before. It takes about 6,000 cubic metres.

In 2020 there was not enough even of that, and the race was moved up to Konnerud, where the snow was.`,
      source: 'https://www.rsaski.ru/en/news/fis-news/10201-drammen-city-sprint-for-11th-time/',
    },
    pump: {
      name: 'A warm bath from a cold fjord',
      icon: '🛁',
      difficulty: 'hidden',
      clue: 'Down by the river somebody is having a bath outdoors. Follow the pipe.',
      fact: 'The town heats itself with cold sea water. It is fetched from 18 metres down, where it is always 8 or 9 degrees, and a heat pump turns that into water of 90 degrees for the radiators and the showers.',
      more: `It sounds like cheating, and works like a fridge turned inside out. A fridge takes warmth from the milk and lets it out at the back. This one takes a little warmth from very much fjord.

For one part of electricity it gives three parts of heat. When it was built in 2011 it was one of the largest of its kind, and engineers from many countries have come to look at it.

The fjord has not noticed.`,
      source: 'https://en.wikipedia.org/wiki/Drammen_Heat_Pump',
    },
    foam: {
      name: 'The oldest glass in the country',
      icon: '🍺',
      difficulty: 'medium',
      clue: 'By the river stands a brewery with a very good head on it.',
      fact: 'Aass is Norway’s oldest brewery, from 1834. It is still in the same place by the river, and still belongs to the family whose name is on the bottle: Aass, said “ohss”. English-speaking visitors like to take a photo of the sign.',
      more: `A farmer’s son called Poul Lauritz Aass bought himself in, and had the whole brewery by 1866. His descendants have run it for five generations.

They make about thirty kinds of beer, and some 30 million litres in a year.

In Norway strong beer is sold only in the state’s own shops, and ordinary beer in the food shops, but not in the evening and not on Sundays. People plan ahead.`,
      source: 'https://no.wikipedia.org/wiki/Aass_Bryggeri',
    },
    troll: {
      name: 'The Spiral Troll',
      icon: '🧌',
      difficulty: 'medium',
      clue: 'On top of the hill sits somebody who has been wound up since 1961.',
      fact: 'The tunnel has a troll of its own. The town’s planning chief made it for the opening in 1961: a wooden figure wound round with rope, one ring for every turn of the road. After the repairs in 2021 he moved back in, with his family.',
      more: `Not many roads have a mascot. Not many planning chiefs make trolls.

Up here is also a café, forest with paths in every direction, and a view down over the whole town, the river and the fjord. The people of Drammen come up on Sundays, and on every clear evening when they have just got a driving licence.`,
      source: 'https://no.wikipedia.org/wiki/Spiralen_(Drammen)',
    },
  },
  sights: {
    spiral: {
      name: 'The Spiral',
      icon: '🌀',
      fact: 'A road tunnel shaped like a corkscrew. It turns six and a half times inside the hill, 1,650 metres in all, and comes out by a café with a view. [King Olav V](olav5) opened it in 1961.',
      more: `It started as a hole. The town needed stone for new streets, and took it from a quarry in the hillside that everybody could see and nobody liked.

The town engineer, Eivind Olsen, had an idea: do not dig an ugly hole, dig a nice one. Follow a curve upwards, use the stone, and keep the road.

It climbs ten metres for every hundred. In 2021 it opened again after repairs, now with coloured light.

Some people count the turns on the way up. On the way down most just hold on.`,
      source: 'https://no.wikipedia.org/wiki/Spiralen_(Drammen)',
    },
    ypsilon: {
      name: 'Ypsilon',
      icon: '🌉',
      fact: 'A footbridge with three ends. From above it is a Y, and that gave it its name: ypsilon is the Greek name for the letter. The two masts are 47 metres tall and lean outwards, and you walk on crushed white granite.',
      more: `It opened in 2008, and that year it won a European prize for steel bridges.

The river used to be the back of the town: factories, sawdust and sewage, and no reason to go there. In the 1980s and 90s it was cleaned. Now there are parks and beaches along both sides, people swim in the middle of town, and it is one of the good salmon rivers in Norway.

The Y has a reason. It leaves a small bay on the north side in peace.`,
      source: 'https://no.wikipedia.org/wiki/Ypsilon_(bro)',
    },
    church: {
      name: 'Bragernes: the square and the church',
      icon: '⛪',
      fact: 'Until 1811 there were two towns here, Bragernes on the north side and Strømsø on the south. The king joined them and called it Drammen. When a bridge was to be built, the merchants on this side protested: people might go shopping on the other.',
      more: `The bridge opened in 1813. They did go shopping on the other side.

The church is from 1871, red brick with a 64-metre tower, at the end of a long square that slopes down to the river. The old church burned in the great fire of 1866, together with most of the town. After that the streets were made wide, so that a fire could not jump.

The painting over the altar, by [Adolph Tidemand](tidemand), was so well liked that churches all over the country have a copy.`,
      source: 'https://no.wikipedia.org/wiki/Bragernes_kirke',
    },
    theatre: {
      name: 'Drammen Theatre',
      icon: '🎭',
      fact: 'One of the prettiest theatres in the North opened here in 1870. In December 1993 somebody set fire to it, and only the walls were left. The town built it again, just as it was, down to the last plaster rose. It took three years.',
      more: `They worked from old photographs and other sources.

The large plaster rose in the ceiling is 45 metres around. The architect of the first theatre, Emil Victor Langlet, had looked at the ones in Paris. The second one opened on 8 February 1997, on the birthday of the first, with King Harald in his box.`,
      source: 'https://no.wikipedia.org/wiki/Drammens_Teater',
    },
  },
})

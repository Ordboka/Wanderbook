import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Örebro',
  kind: 'area',
  tagline: 'The middle of the middle of Sweden, on a day in April when the weather cannot make up its mind.',
  coords: [59.33, 15.1],
  secrets: {
    hill: {
      name: 'The hill that is still hot',
      icon: '♨️',
      difficulty: 'easy',
      clue: 'South of Örebro the land is as flat as a table, except for one hill that nobody would light a pipe on.',
      fact: 'In the Second World War Sweden ran short of oil, so here it was cooked out of stone. The hot ash was tipped on a heap. The heap is 100 metres high now, and inside it can still be over 700 degrees. What rises from it is mostly steam.',
      more: `The stone is a kind of shale. The first oil came out of the ovens in April 1942, and the works went on until 1966, long after everybody could buy oil from somewhere else. What was left over went on top of the hill at about 600 degrees. In the 1970s people tried to put it out. The hill was not interested.

Now it is the highest point of the whole plain, and people like it. There is a kiosk, an open-air art show, a track for mountain bikes and a ski slope. The stairs have 427 steps, and some run up them for fun. A few corners are fenced off, because the ground is on fire.`,
      source: 'https://sv.wikipedia.org/wiki/Kvarntorpsh%C3%B6gen',
    },
    horses: {
      name: 'Three witnesses with hooves',
      icon: '🐎',
      difficulty: 'medium',
      clue: 'At a white manor in the west, near Karlskoga, somebody important lived. Ask those who eat hay.',
      fact: 'When Alfred Nobel died in 1896, he left his money for prizes, and a quarrel. Did he live in Paris, or here? His lawyer told a French court that a man lives where he keeps his horses. The horses were in this stable. The Nobel Prize was safe.',
      more: `Nobel, who invented dynamite, had a fine house in Paris and another by the sea in Italy, where he died. But he had bought the ironworks at Bofors and done up the manor next to it, Björkborn, with a laboratory of his own. And his Russian horses had moved in too. There were three of them, they say, all stallions.

It mattered a great deal. Under French law the will might have fallen because it was not written in the proper form. The little country court in Karlskoga approved it in 1897, and the first prizes were given out in 1901. The manor is a museum now.`,
      source: 'https://sverigesradio.se/artikel/6334775',
    },
    loka: {
      name: 'The king has to finish his water',
      icon: '🤢',
      difficulty: 'hidden',
      clue: 'Between two small lakes in the north-west there is a well. The gentleman beside it is not enjoying himself.',
      fact: 'In 1761 King Adolf Fredrik came to Loka to cure his headache with water from the well. It made him sick, and his doctor said stop. The queen called a council, which decided that it had cost the state too much to stop now. He drank on. The headache went.',
      more: `People had been coming to Loka since 1720. They drank the water, sat in wooden tubs, and were rubbed with black mud from the lakes. For the king’s visit a kitchen was built specially, and it is still there. He was so pleased in the end that he came back the next year, and they fired cannons to greet him.

His son, Gustav III, came here too. He is said to have planned his takeover of the country at the well, and called himself the gardener of Loka. Today it is a hotel with a spa. Nobody makes you finish your glass.`,
      source: 'https://sv.wikipedia.org/wiki/Loka_brunn',
    },
  },
  sights: {
    castle: {
      name: 'Örebro Castle',
      icon: '🏰',
      fact: 'In 1810 parliament met in this town to choose an heir to the throne. A man turned up to speak for a French marshal called Bernadotte. He had no papers, only a toothpick case with portraits of the marshal’s wife and son. It worked.',
      more: `The old king had no children, and the first heir they found had just died. While everybody was talking about a Danish duke, a young Swedish lieutenant had asked Bernadotte in Paris if he would like to be king, without asking anybody at home first. For that he was arrested when he came back.

No foreign envoys were allowed near the election, so the man with the toothpick case was clever: he had been a consul once, and now he was nobody. He let people believe that Napoleon wanted this too, and that there was money in it. The king lived in the castle meanwhile, and the voting went Bernadotte’s way in a few days. His family has been on the throne ever since 1818.

The castle on its island in the river is more than 600 years old, but it was made to look like a proper one in the 1890s.`,
      source: 'https://trondni.blogspot.com/2011/03/new-books-election-of-crown-prince.html',
    },
    svampen: {
      name: 'Svampen, the Mushroom',
      icon: '🍄',
      fact: 'This water tower grew like a mushroom. The hat was cast on the ground, all 3,200 tonnes of it. Then 32 jacks pushed it up while the stalk was built underneath, 58 centimetres a day. It is 58 metres high, and it opened in 1958.',
      more: `Water towers used to look like castles or like tins. This one was so new that others wanted one as well. Saudi Arabia got a copy in 1971, a third bigger, for its capital Riyadh, and the same architect later planted 31 of them in Kuwait.

The hat is 45 metres across and held nine million litres. These days the water of Örebro comes from somewhere else, but the lift still goes up. There is a café on top, and a view over the whole plain.`,
      source: 'https://sv.wikipedia.org/wiki/Svampen,_%C3%96rebro',
    },
    rods: {
      name: 'The walking rods of Pershyttan',
      icon: '⚙️',
      fact: 'Before there were electric cables, power had to walk. A wooden water wheel, 11 metres high, pulls a long row of rods back and forth through the forest. At the other end they worked the pumps that kept the iron mines dry.',
      more: `In Swedish it is called a “stånggång”, a walk of rods. It creaks, it sways, and it could take the force of a brook to a mine that had no water, or rather far too much of it. The one here ran until 1930, and was longer than it is now. In 1970 people built 200 metres of it again, and it walks in summer.

The wheel stands in a house from about 1828, and is one of the biggest in Sweden that still turn. Next to it is the blast furnace, fired with charcoal, that made iron from 1856 to 1953. People have been digging for iron in these woods since the Middle Ages.`,
      source: 'https://sv.wikipedia.org/wiki/Pershyttan',
    },
  },
})

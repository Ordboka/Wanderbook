import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Valdres',
  kind: 'city',
  tagline: 'Halfway between Oslo and Bergen: very old churches, a very smelly fish, and cows who are in no hurry.',
  coords: [60.95, 9.3],
  was: ['norway/valdres'],
  secrets: {
    rakfisk: {
      name: 'It smells worse than it tastes',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'There is a barrel by the lake in Fagernes. Stand upwind.',
      fact: 'Rakfisk is trout that has been salted and left in a barrel for two months, or up to a year. It goes soft and smells very strong, and then it is eaten without cooking. Every November some 25,000 people come to Fagernes for the rakfisk festival.',
      more: `The word is old: it turns up in writing in 1348. Before there were freezers this was a clever way to keep the autumn’s trout through a long winter. All you needed was salt, cold and patience.

It is served in thin flatbread with potatoes, raw onion and sour cream. People who grew up with it look forward to it all year. People who did not are usually given a very small piece first.

The festival fills the little town for the first weekend of November. Producers compete to have made the best fish of the year, and the visitors do their best to taste them all.`,
      source: 'https://en.wikipedia.org/wiki/Rakfisk',
    },
    march: {
      name: 'From a cow call to a brass band',
      icon: '🎺',
      difficulty: 'easy',
      clue: 'Five people in step in a field. The cow next to them has heard the tune before.',
      fact: 'The Valdres March is played by brass bands all over the world. It opens with the signal of the Valdres soldiers, said to come from an old tune for the [lur](lur), a long wooden horn that was used to call cows and people.',
      more: `Johannes Hanssen played in a military band. In the summer of 1901 he heard the signal that called the Valdres battalion together. The soldiers had no march of their own, so he began to write one. It was finished in 1904, and he played the horn himself at the first performance.

After the signal comes a dance tune, and in the middle a calm melody over one long, humming note, much like the old instruments of the valley.

In 2018 it was voted Norway’s national march. What you hear here is not the march itself, only a small greeting in the same spirit.`,
      source: 'https://no.wikipedia.org/wiki/Valdres-marsj',
    },
    moved: {
      name: 'The church that moved to Poland',
      icon: '📦',
      difficulty: 'medium',
      clue: 'In Vang a painter is looking hard at an empty spot.',
      fact: 'In 1841 the village of Vang sold its old [stave church](stavechurch), because it was too small. The painter [J. C. Dahl](dahl) bought it to save it. It was taken apart, marked piece by piece and shipped away. Today it stands on a mountain in Poland.',
      more: `Dahl had asked the village to repair the church, and then tried to find it a new home in Norway. Nobody wanted it. So he bought it at an auction, and persuaded the King of Prussia to take over.

The pieces travelled to the fjord, spent two months at sea and lay all winter in the courtyard of a museum in Berlin. The King had planned to put the church on an island near his palace. Instead it went up to Karpacz, a mountain village that was then in Prussia and is now in Poland. The carpenters there had never seen a building like it.

It is still in use, and some 200,000 people visit it every year. In Vang there is a [rune stone](runes) that used to stand outside. That was too heavy, or perhaps it just did not want to go.`,
      source: 'https://en.wikipedia.org/wiki/Vang_Stave_Church',
    },
    knights: {
      name: 'Left, right, hill!',
      icon: '⛷️',
      difficulty: 'medium',
      clue: 'Two skiers at Beitostølen. One of them does all the talking.',
      fact: 'The skier behind cannot see. The guide in front describes the track: left, right, hill! The Ridderrenn, “the Knights’ Race”, was started here in 1964 by the blind musician [Erling Stordahl](stordahl), and is for skiers who are blind or have other disabilities.',
      more: `In the 1950s most people thought that skiing was something blind people simply could not do. Stordahl was blind himself, and did not agree.

The trick is two tracks side by side, and somebody you trust. The guide tells you what is coming, and you do the rest yourself.

King Olav opened the first race. Today it lasts a week and brings together more than a thousand skiers and guides from many countries. Norwegians took the idea to the United States as well, where it is called Ski for Light.`,
      source: 'https://www.sfl.org/about/history/',
    },
    einang: {
      name: 'Signed, by Somebody',
      icon: '🖌️',
      difficulty: 'medium',
      clue: 'On a grave mound between two lakes, a man with a red brush is very pleased with his handwriting.',
      fact: 'This is the oldest [rune stone](runes) still standing where it was first put up, some 1,650 years ago. It says: “…dagastir painted the runes.” The start is worn away. The one thing he wanted us to know was his name, and half of it is gone.',
      more: `Scholars think that the first letters said “I, Go-”. That would make him Godagastir, which means something like “God-guest” or “good guest”.

He used the word “rune”, and nobody has found an older stone standing in its own place that does. He also wrote “painted”, so the letters were probably coloured, perhaps red. Most rune stones were. The grey stones of today are what is left after a very long time in the rain.

The mound has a fine view over the valley. Around it is a large field of graves from the Iron Age, called Gardberg.`,
      source: 'https://en.wikipedia.org/wiki/Einang_stone',
    },
    bear: {
      name: 'Somebody was home',
      icon: '🐻',
      difficulty: 'hidden',
      clue: 'In the forest far to the south-east a hunter is about to miss a bird. Listen to what he hits.',
      fact: 'After the Black Death, says the legend, Hedalen lay empty. Much later a hunter shot at a bird and missed. The arrow went “dong”. He had hit a church bell. The forest had hidden a whole church, and a bear was asleep in front of the altar.',
      more: `The plague reached Norway in 1349 and killed perhaps half of the people or more. Many farms and whole valleys were left empty, and the trees came back.

The church is real, and more than 800 years old. It is still the church of the village. In a side room hangs an old bearskin, and people will tell you that it is the very same bear.

There are doubters. Historians think that a few people lived here all along. And the skin may have been nothing more than a priest’s unusual rug.`,
      source: 'https://www.visitnorway.com/listings/hedalen-stave-church/6050/',
    },
    dolls: {
      name: 'Grandmother’s dancers',
      icon: '🪆',
      difficulty: 'hidden',
      clue: 'When the day’s work is done, a light is on in a small house in the middle of the valley. There is dancing on the table.',
      fact: 'The langeleik is a long, flat string instrument, 500 years old in Norway. It nearly disappeared, but in Valdres people kept on playing. Some women tied threads from their fingers to small dolls, which danced on the table along with the tune.',
      more: `One string carries the melody, and the others hum the same notes all the time. That gives the langeleik its warm, buzzing sound.

The best known player was Berit Pynten, who lived by the road here in the 1800s. When a collector of folk music came by in 1865, he wrote down sixteen of her tunes. Her two dolls had joints in the knees and ankles and wore fine old clothes. A girl from the family remembered that the children came for the music, but mostly for the dolls.

Not everybody approved. A stranger is said to have bought a langeleik from another woman for five silver coins and put it straight into the fire, because dancing dolls were sinful. Her family stayed musical all the same.`,
      source: 'https://no.wikipedia.org/wiki/Langeleik',
    },
  },
  sights: {
    churches: {
      name: 'Lomen, one of six',
      icon: '⛪',
      fact: 'This wooden church is about 800 years old. In the Middle Ages there were at least 19 [stave churches](stavechurch) in Valdres, and six are still here: Lomen, Høre, Hegge, Øye, Reinli and Hedalen. In all of Norway only 28 are left.',
      more: `Four of the others stand small on this map, in their own villages, and Hedalen is hiding in the forest. The small white church by the lake is Slidredomen, built of stone in the Middle Ages, when it was probably the main church of the whole valley.

The other wooden ones were pulled down when they became too small, or too draughty, or simply too old-fashioned. A new church was something to be proud of. Few people thought that the old one was.

One came back. The old church at Øye disappeared in 1747, when a new one was built. In the 1930s, when the new one needed repairs, there it was: a large part of the old timber lay under the floor. The pieces were put together again like a jigsaw puzzle.

From the outside Lomen looks like an ordinary country church, because it was given new walls and windows. Go inside, and you stand between the tall medieval posts.`,
      source: 'https://no.wikipedia.org/wiki/Lomen_stavkirke',
      at: [0.17, -5.6, 2.75],
      size: [2.2, 2.2],
    },
    bygdin: {
      name: 'Bygdin and the old boat',
      icon: '⛴️',
      fact: 'The lake Bygdin lies 1,060 metres above the sea, about where the last trees give up. The boat Bitihorn has crossed it since 1912. It was built by the coast, and came up here in pieces, by train and by horse.',
      more: `The boat is named after the mountain at the eastern end of the lake. From the top of Bitihorn you can see into the high mountains of Jotunheimen on one side, and down over the green valley on the other.

The trip takes nearly two hours each way. Many of the passengers have a rucksack and one plan: to get off at the far end and walk back, or to keep walking for a week.

The season is short. The ice may lie until June.`,
      source: 'https://lokalhistoriewiki.no/wiki/MB_%C2%ABBitihorn%C2%BB',
      at: [-6.9, -10.5, 0.6],
      size: [6.5, 2],
    },
    filefjell: {
      name: 'The church with the wild party',
      icon: '🐎',
      fact: 'High on Filefjell, where the road crosses to the western fjords, people met every 2 July for church, and then for trade, horses, drinking and fighting. The priests had had enough. In 1808 the old church was pulled down. This one is from 1971.',
      more: `The first church was named after Saint Thomas Becket, the English archbishop who was murdered in his own cathedral in 1170. Sick people walked for days to be healed here.

The rest came for the market. Farmers from the valleys and people from the fjords met halfway. An old verse sums it up: many a horse was ridden to pieces, many a girl was wronged, and many a strong lad got a beating.

The bells were moved to other churches, and it was said that they never sounded right there. Fiddlers remembered the sound and made tunes of it. When the new church was ready, the bells came home.`,
      source: 'https://no.wikipedia.org/wiki/Sankt_Thomaskirken_p%C3%A5_Filefjell',
      at: [-12, -4.9, 1.65],
      size: [2.6, 2.6],
    },
    stols: {
      name: 'Stølsvidda, the summer village',
      icon: '🐄',
      fact: 'A plateau with nearly 570 [summer farms](stol). On 40 to 50 of them there are still cows to be milked. The animals walk where they like, also on the road. If one stands in front of your car, it is you who waits.',
      more: `From June the grass up here is fresh and full of herbs. The cows know the way, and many of them know the date too.

In most of Norway the summer farms have become holiday cabins. Here too many of them have, but enough families have kept on for the landscape to stay open. Without hungry cows the birches would soon take over.

On some farms you can knock on the door and buy butter, cheese and sour cream. Bring cash, and close the gate behind you.`,
      source: 'https://www.valdres.com/things-to-do/attractions/national-parks-and-nature-reserves/ukl-stolsvidda',
      at: [-5.2, 1.7, 1.1],
      size: [3.6, 2.2],
    },
    kongevegen: {
      name: 'The King’s Road',
      icon: '🐴',
      fact: 'From the 1790s you could at last drive a carriage from eastern to western Norway. The engineers followed a French rule: a good road is straight. If there was a hill in the way, the road went over it. The rest was up to the horse.',
      more: `Before that there was only a track for people on foot and horses with packs, and the way over Filefjell was known as one of the hardest in the country. The new road was four metres wide, built by hand, with good drains and a solid bed of stone.

Post and officials travelled this way between the capital and Bergen. This piece is at Kvamskleiva, above the lake Vangsmjøsa.

Later engineers decided that going round a hill was not a sign of weakness, and moved the road. So the old one was left in peace. It has been repaired, won a European heritage prize in 2017, and is now a fine walk of several days.`,
      source: 'https://www.valdres.com/things-to-do/activities/hiking/the-kings-road-to-bergen',
      at: [-4.3, -2.25, 1.55],
      size: [2.6, 1.6],
    },
    beitostolen: {
      name: 'The ski school that needed skis',
      icon: '🚡',
      fact: 'In 1965 a young ski instructor, Steinar Hovi, put up a sign that said “Ski school” at the bottom of the hill at Beitostølen. People came, but they had no skis. So he bought skis and rented them out. Then he saw that they had no ski clothes either, so he opened a shop.',
      more: `Hovi had learned the trade in Austria and Scotland. After the shop he went on to cabins, hotels and at last the ski lifts themselves.

The lifts start in the middle of the village, about 900 metres above the sea, and go up to 1,100. There are chairlifts with room for six, drag lifts, and a small lift for children. If you would rather ski on the flat, there are some 320 kilometres of trails.

About 350 people live here. Up here winter is long: the season normally lasts from November to April.`,
      source: 'https://beito.com/historien/',
      at: [2.6, -13, 1.95],
      size: [3, 2.6],
    },
    railway: {
      name: 'The railway that became a cycle path',
      icon: '🚂',
      fact: 'In 1906 King Haakon came to open the railway to Fagernes. For 82 years it brought visitors to the mountains, most of all skiers at Easter. The last passenger train left on 31 December 1988. The rails were taken up, and now people cycle there.',
      more: `The line was built by a private company and climbed from Eina, near lake Mjøsa, through forest and valley up to Fagernes. Many Norwegians still remember the Easter trains full of skiers.

Cars won in the end. The path along the old line runs from Fagernes to Bjørgo, about 17 kilometres. It is easy cycling: trains do not like steep hills, so there are none.`,
      source: 'https://lokalhistoriewiki.no/wiki/Valdresbanen',
      at: [10.7, 3.15, 1.25],
      size: [1.7, 1],
    },
  },
  topics: {
    lur: {
      name: 'The lur',
      when: 'A horn made of wood and birch bark',
      text: 'A straight wooden pipe, often longer than an arm, split, hollowed out and wrapped in birch bark. It has no holes or keys, so you make the notes with your lips alone. On a quiet evening it can be heard from one mountainside to the next. People on the summer farms used it to call the animals home, to send messages to each other, and to tell bears and wolves that somebody was there.',
      source: 'https://en.wikipedia.org/wiki/Lur',
    },
    dahl: {
      name: 'J. C. Dahl',
      when: 'Painter, 1788–1857',
      text: 'Johan Christian Dahl, a fisherman’s son from Bergen, became the first great painter of the Norwegian landscape. He lived most of his life in Dresden in Germany, and came home to draw mountains, waterfalls and storms. On his travels he saw old wooden churches being torn down, wrote a book about them, and helped to start the society that still looks after many of them.',
      source: 'https://en.wikipedia.org/wiki/Johan_Christian_Dahl',
    },
    stordahl: {
      name: 'Erling Stordahl',
      when: 'Singer and farmer, 1923–1994',
      text: 'He was blind, and one half of a very popular singing duo: together with Gunnar Engedahl he recorded around 120 songs. He used his fame to change what people thought a disabled person could do. Money from a television campaign paid for a health and sports centre at Beitostølen, where people from all over the country still come to train, ski, ride and swim.',
      source: 'https://en.wikipedia.org/wiki/Erling_Stordahl',
    },
    stol: {
      name: 'A støl',
      when: 'The farm’s summer address',
      text: 'The fields down in the valley had to grow hay for the winter. So each summer the animals moved up to a second, smaller farm in the mountains, where the grass was free. In Valdres it is called a støl; elsewhere in Norway people say seter. Women and girls usually ran it. They milked, made butter and cheese, and sent it down to the valley. For many it was hard work, and also the best time of the year.',
      source: 'https://www.immateriellkulturarv.no/en/bidrag/summer-dairy-farming-at-seter-and-stol/',
    },
  },
})

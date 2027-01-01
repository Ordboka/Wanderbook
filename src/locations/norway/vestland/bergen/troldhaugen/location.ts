import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Troldhaugen & Fana',
  kind: 'area',
  tagline: 'The small man who gave the trolls their music, and a tram to Paradise.',
  coords: [60.32, 5.3297],
  pin: [-8.9, 4.2, 0.3],
  secrets: {
    frog: {
      name: 'The assistant',
      icon: '🐸',
      difficulty: 'easy',
      clue: 'Down in the meadow there is a piano, and somebody green who cannot sit still.',
      fact: 'The world-famous [Edvard Grieg](grieg) never went on stage alone. He carried a little frog in his pocket, and rubbed its back for luck before he walked on. The frog is still in his house.',
      more: `It was one of three lucky charms. The other two were a small troll and a pig with a four-leaved clover in its snout. They are said to have travelled with him, and Grieg was on tour a great deal.

What you hear is how his piano concerto begins: a drum roll, and then the pianist comes crashing down the whole keyboard at once. He wrote it in the summer of 1868, on holiday in Denmark, and it made him famous. One can see why it takes a frog.`,
      source: 'https://greatcomposers.nifc.pl/en/grieg/catalogs/places/272',
    },
    paradis: {
      name: 'Next stop: Paradise',
      icon: '🚊',
      difficulty: 'easy',
      clue: 'The white and orange tram behind the hill has a rather promising destination.',
      fact: 'The light rail south of Bergen stops at Hop, and then at Paradis, which means exactly what you think. Every stop has its own little melody, so you can hear where you are with your eyes shut.',
      more: `Paradis is an ordinary, pleasant part of town with houses and a bus stop. The older railway stopped here too, from 1932, so people have been able to buy a ticket to Paradise for generations. Most of them bought a return.

The first melodies on the line were written by Snorre Valen, a musician who also sat in parliament. At our Hop, the stop nearest Troldhaugen, we play Grieg. We could not help it.

“Hop” has nothing to do with hopping, but nobody can stop you.`,
      source: 'https://en.wikipedia.org/wiki/Bergen_Light_Rail',
    },
    statue: {
      name: 'Not Einstein',
      icon: '🗿',
      difficulty: 'medium',
      clue: 'A small man of bronze by the concert hall. People keep getting his name wrong.',
      fact: 'Grieg was only about 152 cm tall, but had enough hair and moustache for two. When visitors see his portrait here, Americans are said to guess Mark Twain, and Germans Albert Einstein.',
      more: `The bronze outside the concert hall is a copy of a statue in Bergen’s city park, by the sculptor Ingebrigt Vik.

Mark Twain, who wrote The Adventures of Tom Sawyer, was eight years older than Grieg. Einstein was 36 years younger, and played the violin.`,
      source: 'https://greatcomposers.nifc.pl/en/grieg/catalogs/places/272',
    },
    tail: {
      name: 'The dress code',
      icon: '👹',
      difficulty: 'medium',
      clue: 'Something with a silk bow is sticking out of the mossy mound. It twitches.',
      fact: 'In [Peer Gynt](peergynt), Peer wants to marry the troll king’s daughter. He agrees to wear a tail with a bow. When the trolls want to alter his eyes, so that he sees the world as they do, he runs for it.',
      more: `Grieg’s music for the scene, In the Hall of the Mountain King, starts on tiptoe and gets faster and louder until the roof comes down. In the play it is church bells that save Peer: trolls cannot stand them, and the whole palace collapses.

Grieg meant it as a joke. To his friend Frants Beyer he wrote that the piece reeked of cow-pats and of Norwegians being far too pleased with themselves. It became one of the best-known tunes in the world.`,
      source: 'https://en.wikipedia.org/wiki/In_the_Hall_of_the_Mountain_King',
    },
    song: {
      name: 'What her mother said',
      icon: '💌',
      difficulty: 'medium',
      clue: 'A young man is singing in front of a garden arch. The rhododendron does not approve.',
      fact: 'Grieg wrote the love song Jeg elsker dig (“I love you”) in 1864, the year he got engaged to [Nina](nina). Her mother’s verdict: “He is nothing, he has nothing, and he writes music that nobody wants to hear.”',
      more: `His own parents were not keen either, and the engagement was kept quiet until the summer after. When the two married in Copenhagen in 1867, neither set of parents came.

The words are by Hans Christian Andersen, the Danish writer of The Little Mermaid. The song has been sung at weddings ever since. Nobody remembers what her mother liked instead.`,
      source: 'https://interlude.hk/melodies-of-the-heart-edvard-grieg-and-hans-christian-andersen/',
    },
    morning: {
      name: 'The wrong sunrise',
      icon: '🌅',
      difficulty: 'hidden',
      clue: 'There is a tiny theatre on a rock in the lake. The curtain only goes up before dawn.',
      fact: 'Grieg’s Morning Mood makes everybody think of a Norwegian fjord at sunrise. But in the play [Peer Gynt](peergynt) it is morning in the Moroccan desert, and Peer is sitting in a tree, fighting off monkeys.',
      more: `Peer has made a fortune, some of it in shameful ways. His friends have just stolen his yacht and left him on the beach without a coin.

Grieg later put the best pieces into two concert suites. There the tune plays without the actors, so the monkeys were forgotten and the fjords moved in. Films and advertisements have done the rest.`,
      source: 'https://en.wikipedia.org/wiki/Morning_Mood',
    },
    lantern: {
      name: 'The last train',
      icon: '🏮',
      difficulty: 'hidden',
      clue: 'Two people are waiting for the dark on the right side of the hill. They have brought a light. They may need it.',
      fact: 'When Edvard and Nina Grieg walked over from the troll hill to catch the train at Hop station, they carried a lantern to light the way. The museum still has it.',
      more: `The tune is Grieg’s March of the Trolls, from 1891. [Trolls](trolls) are creatures of the night, and the name Troldhaugen means “the troll hill”.

We have no evidence that anybody followed the Griegs to the station. Then again, we do not know that they ever turned round.`,
      source: 'https://kodebergen.no/en/collections/the-collection-at-troldhaugen',
    },
    cardigan: {
      name: 'Dressed in lice',
      icon: '🧶',
      difficulty: 'medium',
      clue: 'Washing day on a farm by the lake. Somebody woolly is keeping an eye on the clothes line.',
      fact: 'The striped Fana cardigan comes from here: checks at the bottom, stripes in the middle, flowers on the shoulders. The tiny dots on the stripes are called “lice”. Men in Fana wore it every day, and a white one for best.',
      more: `Women wore a plain-coloured one under the bodice of their folk dress. It was red until about 1900, and then green until about 1930.

Between the two world wars the striped one became the thing to wear on skis in the east of the country. There it is called a Kleiva sweater, after a ski slope outside Oslo that was used in the Winter Olympics of 1952. In Fana they know where it is from.`,
      source: 'https://norwegiantextileletter.com/article/from-underwear-to-everywhere/',
    },
  },
  sights: {
    fanakirke: {
      name: 'Fana church',
      icon: '✝️',
      fact: 'A stone church from the 1100s. Legend says that its silver cross healed the sick, and that they left their crutches on a small hill outside. In 1546, it is told, the priest burned six horse-loads of them.',
      more: `Two fishermen are said to have found the cross in the sea. When they tried to take it one way it was too heavy to move. When they turned towards Fana it was light. One of them was blind, touched it, and could see.

The legend is hard to check, but the pilgrims were real enough. A letter from the Pope in 1228 mentions the Church of the Holy Cross in Fana, and a hospital beside it. The cross was taken away in 1537, when Norway became Protestant.

The real church stands about six kilometres further south, just off this map. Fana was a municipality of its own until 1972, when it became part of Bergen.`,
      source: 'https://en.wikipedia.org/wiki/Fana_Church',
    },
    lysoen: {
      name: 'Lysøen, the little Alhambra',
      icon: '🕌',
      fact: 'The star violinist [Ole Bull](olebull) bought the island Lysøen in 1872 and built a summer villa with an onion dome and a Moorish music hall. He called it his “little Alhambra”, after the palace in Spain.',
      more: `He drew it himself, with some help from an architect. It has carved dragons as well, since he saw no reason to choose. He laid out paths all over the island, and you can still walk on them for kilometres.

The real Lysøen is not in this lake but in a fjord further south. Ole Bull died there in 1880. The family kept it until his granddaughter, Sylvea Bull Curtis, gave the island to a Norwegian heritage society in 1973. As of 2026 the villa is closed for repairs, but the island is open.`,
      source: 'https://fortidsminneforeningen.no/en/museum/lysoen/',
    },
    villa: {
      name: 'The Griegs’ villa',
      icon: '🏡',
      fact: '[Edvard](grieg) and [Nina Grieg](nina) moved in here in 1885. On 11 June 1892 they celebrated their silver wedding, 25 years of marriage. His piano piece Wedding Day at Troldhaugen looks back on the party.',
      more: `The piece came four years later, and was first called The Well-Wishers Are Coming. You can hear them march up the hill.

One of the presents was a painted ale bowl, “For the Troll on the hill”. Another was a Steinway grand piano. It still belongs in the living room and is still played at concerts, which most museums would never dare. (The villa itself is closed for repairs until summer 2027.)

A cousin of Grieg’s, the architect Schak Bull, drew the house, with a tower for the view. After Edvard’s death Nina ran short of money. The house was sold and most of the furniture went to auction. Then a relative handed the house on to be a museum, friends tracked down many of the things, and it opened in 1928, while Nina was still alive to see it.`,
      source: 'https://en.wikipedia.org/wiki/Troldhaugen',
      at: [-2.5, 2.5, 5],
      size: [2, 2.4],
    },
    troldsalen: {
      name: 'Troldsalen, the hidden concert hall',
      icon: '🎼',
      fact: 'When the villa needed a concert hall in 1985, nobody wanted to spoil the garden. So Troldsalen, “the troll hall”, was tucked into the slope, and grass grows on its roof.',
      more: `Turf is an old idea. For centuries Norwegian farmhouses had grass on their roofs, on top of layers of birch bark that kept the rain out. It is heavy, warm and free. It does need a trim.

The hall seats about 200. The wall behind the pianist is made of glass, so that the audience looks past the piano to Grieg’s composing hut and the lake. In summer there is a concert here nearly every day.`,
      source: 'https://greatcomposers.nifc.pl/en/grieg/catalogs/places/264',
      at: [1.5, 1.6, 2.7],
      size: [2.6, 2.1],
    },
    grave: {
      name: 'A grave in the cliff',
      icon: '🕊️',
      fact: 'Grieg was out fishing with his best friend, Frants Beyer, when he pointed at this rock and said: “Here I want to rest for ever.” Edvard and [Nina](nina) both lie behind the stone, high above the water.',
      more: `He died in Bergen on 4 September 1907, aged 64. The urn with his ashes was placed inside the cliff, and closed with a plain slab bearing his name. Nina lived until 1935, and joined him the summer after.

Frants Beyer worked at the tax office, wrote a little music himself, and was Grieg’s neighbour. They kept up a lifelong stream of letters all the same.`,
      source: 'https://www.kodebergen.no/en/museums/troldhaugen',
      at: [-6.5, 3.95, 2],
      size: [1.4, 1.8],
    },
    fantoft: {
      name: 'Fantoft stave church',
      icon: '⛪',
      fact: 'A [stave church](stavechurch) from about 1150. In 1883 it was moved here in pieces to save it from being pulled down. In 1992 it was burned to the ground on purpose. The people of Bergen built it again.',
      more: `It first stood in Fortun, a village deep in the [Sognefjord](sognefjord). When the village got a new church, a merchant and consul called Fredrik Georg Gade bought the old one and had it shipped to his land near Bergen.

On 6 June 1992 it burned. It was the first of several church burnings in Norway by people from the early black metal scene. One musician was convicted of other fires, but the jury did not find him guilty of this one.

Craftsmen had to learn how builders worked in the Middle Ages, and the new church was finished in 1997. A crucifix survived the fire and hangs inside again.`,
      source: 'https://en.wikipedia.org/wiki/Fantoft_Stave_Church',
      at: [7.3, -12.8, 4.3],
      size: [2, 1.8],
    },
    gamlehaugen: {
      name: 'Gamlehaugen, the King’s house',
      icon: '👑',
      fact: 'This is where the King of Norway stays when he is in Bergen. The park is open to everyone, all year, and in summer people swim from the royal garden.',
      more: `It was built around 1900 for [Christian Michelsen](michelsen), a shipping man who became prime minister and led Norway out of its [union with Sweden](union) in 1905. He seems to have liked Scottish castles.

When he died in 1925 the state took over the house, and it became the royal residence in Bergen. Haakon VIII, king since August 2026, lived here while he was a student at the naval academy.`,
      source: 'https://www.royalcourt.no/the-royal-residences/gamlehaugen',
      at: [0.8, -12.6, 3.4],
      size: [1.6, 2.4],
    },
  },
  topics: {
    nina: {
      name: 'Nina Grieg',
      when: 'Singer, 1845–1935',
      text: 'Nina Hagerup was a gifted singer, and Edvard Grieg’s cousin. They knew each other as children in Bergen, met again in Copenhagen, and married in 1867. He wrote many of his songs with her voice in mind and said that nobody understood them better, and the two gave concerts together all over Europe. Their only child, Alexandra, died when she was one year old. Nina outlived Edvard by 28 years.',
      source: 'https://en.wikipedia.org/wiki/Nina_Grieg',
    },
    peergynt: {
      name: 'Peer Gynt',
      when: 'A play by Henrik Ibsen, 1867',
      text: 'Peer is a farm boy, a charmer and a terrible liar, who runs away from everything that is difficult. He meets trolls, gets rich, loses it all, is crowned emperor in a madhouse, and comes home as an old man to ask who he really was. [Ibsen](ibsen) wrote it to be read, then changed his mind and asked [Grieg](grieg) for music. The first night was in 1876, in what is now Oslo.',
      source: 'https://en.wikipedia.org/wiki/Peer_Gynt',
    },
    michelsen: {
      name: 'Christian Michelsen',
      when: 'Prime minister, 1857–1925',
      text: 'A lawyer and shipowner from Bergen who was in charge when Norway left the union with Sweden on 7 June 1905. The decision was tucked into a very long sentence about the King’s failure to appoint a government, almost in passing. It worked, and nobody fired a shot. He resigned in 1907 and went home to Gamlehaugen.',
      source: 'https://en.wikipedia.org/wiki/Christian_Michelsen',
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Grünerløkka',
  kind: 'area',
  tagline: 'Once for factory workers, now for flat whites. The river still runs past it all.',
  coords: [59.9229, 10.7583],
  pin: [3.9, -2.9, 0.35],
  secrets: {
    coffee: {
      name: 'The light roast',
      icon: '☕',
      difficulty: 'easy',
      clue: 'It is impossible to walk through here without smelling it.',
      fact: 'Norwegians are among the world’s biggest coffee drinkers, usually right behind the Finns, and Grünerløkka helped make the light Nordic roast famous. Tim Wendelboe, world barista champion in 2004, has his roastery here.',
      more: `Coffee became the national drink in the 1800s, after home distilling was banned and churches and temperance groups wanted something else in the cups. It is still what you offer when anybody comes to the door.

A light roast keeps more of the taste of the bean itself, so the coffee can be sour and fruity, almost like tea.`,
      source: 'https://en.wikipedia.org/wiki/World_Barista_Championship',
    },
    market: {
      name: 'Sunday treasures',
      icon: '🪑',
      difficulty: 'medium',
      clue: 'Among the junk in Birkelunden there is a gramophone with one more song in it.',
      fact: 'On Sundays the Birkelunden park fills with a flea market: lamps, records, skis, and chairs your grandmother threw away.',
      source: 'https://en.wikipedia.org/wiki/Birkelunden',
    },
    bees: {
      name: 'The densest housing in Oslo',
      icon: '🐝',
      difficulty: 'medium',
      clue: 'Two wooden towers on a roof by the food hall are humming.',
      fact: 'The architects [Snøhetta](snohetta) designed two beehives for the roof beside Mathallen in 2014. About 160,000 bees moved in, and the honey is sold downstairs.',
      more: `City bees do well, because parks, gardens and balconies flower from spring to autumn, with less spraying than on farmland. The hives are shaped like the wax cells inside: hexagons, the shape that holds the most honey for the least wax.

The building below is Mathallen, a food hall in an old iron workshop.`,
      source: 'https://www.snohetta.com/projects/vulkan-beehives',
    },
    chandelier: {
      name: 'A ballroom without walls',
      icon: '💡',
      difficulty: 'medium',
      clue: 'By the river someone hung a very grand lamp in a very scruffy alley. Wait until it is lit.',
      fact: 'Beside the river, by the jazz club Blå, a huge chandelier hangs in the open air over Ingens gate, an alley covered in graffiti. The street name means “Nobody’s Street”.',
      source: 'https://oslobyleksikon.no/side/Ingens_gate',
    },
    edvard: {
      name: 'The boy in the window',
      icon: '🖼️',
      difficulty: 'hidden',
      clue: 'One flat has a very small artist in it. Look for the orange curtain.',
      fact: 'This was the neighbourhood of [Edvard Munch](munch), who later painted The Scream. The family moved here in 1875 and lived at several addresses, and young Edvard drew the living room in Fossveien 7 several times.',
      more: `It was not an easy childhood. His father was an army doctor with little money, and the flats were cold and damp. In 1877 his sister Sophie died here of tuberculosis, aged 15. Munch came back to her sickbed again and again in his paintings, in The Sick Child.

“Illness, insanity and death were the black angels that watched over my cradle,” he wrote.`,
      source: 'https://munch.no/en/edvard-munch/see-how-edvard-munch-portrayed-his-own-childhood/',
    },
    fiddle: {
      name: 'The fairy-tale bridge',
      icon: '🎻',
      difficulty: 'medium',
      clue: 'Four bronze figures guard a bridge. One of them has a fiddle, and has been told not to play it.',
      fact: 'Ankerbrua has a fairy-tale figure on each corner, made by Dyre Vaa in 1937. The boy is Little Freddy, whose magic fiddle forces everybody who hears it to dance.',
      more: `The others are Kari Woodencoat, a girl who flees a cruel stepmother, King Valemon, who is a white bear by day, and [Peer Gynt](peergynt), a boaster on a reindeer, made famous by [Henrik Ibsen](ibsen).

Little Freddy worked three years for three pennies, gave them all away, and got three wishes. Later he was about to be hanged, and asked to play one last tune. The judge and the whole crowd danced until they dropped, and he walked home.

Two friends, [Asbjørnsen and Moe](moe), wrote down stories like these in the 1840s, as people told them on farms around the country.`,
      source: 'https://en.wikipedia.org/wiki/Ankerbrua',
    },
    barrels: {
      name: 'On tap',
      icon: '🥁',
      difficulty: 'medium',
      clue: 'The old brewery has been closed for years. So why are the barrels keeping time?',
      fact: 'Schous was Norway’s oldest working brewery when it closed in 1981. Music moved into the buildings instead. There are about fifty rehearsal rooms for bands and a national stage for folk music. Until 2025 there was a museum of pop too.',
      source: 'https://snl.no/Schous_Bryggeri',
    },
    march: {
      name: 'Please do not march',
      icon: '🥁',
      difficulty: 'medium',
      clue: 'A bridge that hangs in chains is a little nervous about soldiers.',
      fact: 'An iron plate on Åmodt bru says it can bear a hundred men, but gives way “under rhythmic marching”. If everybody steps in time, a hanging bridge begins to swing, a little more with each step. So soldiers have to stroll.',
      more: `The bridge was built in 1852 over a much bigger river, at Åmot in Modum, west of Oslo. It was one of the first chain bridges in Norway. A century later it was taken apart, moved here and hung up again over the Akerselva.

The warning is no joke. In 1850, just before this bridge was built, a hanging bridge in Angers in France broke while a battalion was crossing in a storm, and more than 200 people died.`,
      source: 'https://en.wikipedia.org/wiki/%C3%85modt_bro',
    },
  },
  sights: {
    mathallen: {
      name: 'Mathallen and Vulkan',
      icon: '🍽️',
      fact: 'This hall was built in 1908 for the iron foundry Vulkan, which made parts for bridges. Since 2012 it has been full of cheese, fish, sausages and people having lunch. The whole quarter kept the name of the foundry.',
      more: `Vulkan was the Roman god of fire, and the patron of smiths. Not a bad name for a place full of ovens, either.

“Mathallen” simply means the food hall. There are about thirty shops, counters and restaurants. Around it, where there were workshops and empty yards, there are now flats, hotels and a stage for dance.`,
      source: 'https://no.wikipedia.org/wiki/Mathallen_Oslo',
      at: [-9.1, 2.1, 1.3],
      size: [2.2, 1],
    },
    birkelunden: {
      name: 'Birkelunden',
      icon: '🎺',
      fact: '“The birch grove” is where the workers’ movement held its big meetings in the early 1900s. On other days there were concerts in the park. In 2006 the park and the blocks around it were protected, the first time Norway did that for a whole city quarter.',
      more: `Thorvald Meyer, who owned most of the land around here, had the park laid out in the 1860s and gave it to the city in 1882. The bandstand is from 1926.

Protected means that owners cannot simply change a front door or a window. The school, Paulus church and some fifteen blocks of flats are all part of it.

These days there are more prams than banners. On Sundays there is a flea market.`,
      source: 'https://no.wikipedia.org/wiki/Birkelunden',
      at: [3.7, -9.2, 1.6],
      size: [1.6, 1.6],
    },
    silo: {
      name: 'The grain silo',
      icon: '🌾',
      fact: 'The grain silo from 1953 was turned into student housing around 2001. The old cells became flats, so some students have to furnish a circle.',
      more: `It stood by the river for good reason: there had been mills by these falls since the Middle Ages, and the city needed bread. In 1953 it could hold grain in 21 tall concrete tubes. When it was no longer needed, architects cut windows in the tubes and put floors in.

The students get a view of the whole city, and the problem of finding a bed that fits a curved wall.`,
      source: 'https://www.tu.no/artikler/hybel-i-hoyden/269768',
    },
    freia: {
      name: 'The Freia chocolate factory',
      icon: '🍫',
      fact: 'Freia has made chocolate in this part of town since 1889, and on some days the streets around the factory smell sweet. In the early 1920s the owner had [Edvard Munch](munch) paint twelve large pictures for the women’s canteen.',
      more: `The owner, Johan Throne Holst, thought that people who are treated well do better work. The factory got its own doctor, a park with sculptures, and a 48-hour week before the law demanded it.

About two thirds of the workers were women, and it was in their dining room the paintings went up. Munch, known for The Scream, gave them trees, fruit picking and summer nights by the sea. For decades the pictures shared the room with cocoa dust and cigarette smoke.`,
      source: 'https://www.smithsonianmag.com/smart-news/edvard-munchs-lesser-known-chocolate-factory-friezes-head-to-exhibition-in-norway-180988634/',
    },
    tram: {
      name: 'The tram',
      icon: '🚋',
      fact: 'Trams have run to Grünerløkka since 1878, at first pulled by horses. In 1894 Oslo became the first city in Scandinavia with an electric tram.',
      more: `In 1960 the city decided to get rid of the trams and use buses and metro instead, as many cities did. Lines were closed one by one, but people protested, and in 1977 the politicians changed their minds.

Oslo is now the only Norwegian city with a whole network of trams. Trondheim has a single line, and Bergen has a modern light railway. Buy the ticket in an app before you get on.`,
      source: 'https://en.wikipedia.org/wiki/Trams_in_Oslo',
    },
    ryes: {
      name: 'Olaf Ryes plass',
      icon: '🌳',
      fact: 'This park is named after Olaf Rye, an officer who made the first ski jump anybody wrote down: 9.5 metres, in 1808. The record is now 254.5 metres, set in 2025.',
      more: `Rye was still a teenager, and jumped in front of other soldiers near a country church. He became a general and died in battle in Denmark in 1849, long before ski jumping was a sport with judges and medals.

Nobody trains here now. On the first warm day of spring there is hardly any grass left to sit on.

[Edvard Munch](munch) lived in one of the houses facing the park as a boy.`,
      source: 'https://en.wikipedia.org/wiki/Olaf_Rye',
      at: [-1.3, -1, 1.6],
      size: [3.2, 4.4],
    },
    blocks: {
      name: 'The workers’ blocks',
      icon: '🧱',
      fact: 'These houses went up in a hurry in the late 1800s, for people who came from the farms to work in the factories by [the river](akerselva).',
      more: `Three or four floors, shops at street level, and a yard behind with toilets and firewood. The flats were small, and many families were not. The houses had to be built of brick, because the city had burned too many times.

The merchant Thorvald Meyer bought the land in the 1860s and sold it off piece by piece, which made him very rich. In the 1970s many wanted to tear it all down. Instead the houses were repaired, students and artists moved in, and now few factory workers could pay the rent.`,
      source: 'https://snl.no/Gr%C3%BCnerl%C3%B8kka_-_boligstr%C3%B8k_i_Oslo',
      at: [3.5, 4.2, 2.5],
      size: [2, 1.8],
    },
    river: {
      name: 'The Akerselva',
      icon: '🏞️',
      fact: 'By tradition this river splits Oslo in two: factory workers to the east, money to the west. You could hear which bank people came from. To an eastern worker the sun was “sola”, to a western gentleman it was “solen”.',
      more: `The river is only about ten kilometres long, but it drops steeply the whole way. That gave power to sawmills from the 1500s, to a paper mill from the 1690s, and to spinning mills and iron works from the 1840s. Workers moved in from the countryside and settled close to the factories, bringing their country speech along. The upper classes, further west, spoke a language coloured by Danish, because Norway had been ruled from Copenhagen for centuries.

One of the easiest differences to hear is a tiny ending. “The book” is “boka” in the east and “boken” in the west. Both are correct, and both are in the dictionary. “The bridge” can be “brua” or “broen”, and the city has trouble deciding too: one bridge upstream was officially changed from Nydalsbrua to Nydalsbroen.

The line was never quite that sharp, as workers lived on both banks. Today the two ways of speaking are blending, and few factory workers could afford the old workers’ flats. “Hei”, which means hello, works on either side.`,
      source: 'https://journals.openedition.org/nordiques/1014',
      at: [-6.15, 3.1, 0.5],
      size: [1, 3],
    },
  },
})

import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Arendal & the white towns',
  kind: 'area',
  tagline: 'Harbour towns from the days of sail, from Grimstad to Risør. The paint is white, at least on this side.',
  coords: [58.46, 8.77],
  was: ['norway/kristiansand#whitetowns', 'norway/kristiansand#terje'],
  secrets: {
    fleck: {
      name: 'The spot that went into hiding',
      icon: '⚫',
      difficulty: 'easy',
      clue: 'Above the houses in Risør there is a big white patch on the rock. Two people with buckets look after it.',
      fact: 'The rock above Risør has been painted white since the 1600s, so that sailors can find the town from 20 kilometres out at sea. During the war with Britain, from 1807 to 1814, it was painted black, so that the enemy could not.',
      more: `It is called Risørflekken, “the Risør spot”. They say that Dutch sailors began it. The Dutch came here for timber in great numbers and were tired of sailing past. As early as 1641 the king told the landowner to keep the rock white, and let him collect harbour dues for the trouble.

It is still used, and still needs paint. Local clubs have taken turns with the brushes. From the top you see the whole town, the skerries, and anybody who might be looking for you.`,
      source: 'https://www.visitnorway.no/listings/risorflekken/26474/',
    },
    terje: {
      name: 'Three barrels of grain',
      icon: '🚣',
      difficulty: 'medium',
      clue: 'Off Grimstad: a man with an empty rowing boat, a hungry family, and Denmark on the other side.',
      fact: 'In 1809 Britain blockaded Norway and people starved. In a famous poem by [Henrik Ibsen](ibsen), the sailor Terje Vigen rows to Denmark for food, is captured on the way home, and years later saves the very man who took him.',
      more: `The poem is from 1862. Terje sits in an English prison until the war ends in 1814. When he comes home his wife and little daughter are dead. He becomes a pilot, a man who guides ships through dangerous waters, and one stormy day he rescues a yacht. On board is the officer who captured him, now with a wife and child of his own. Terje has him in his power, and lets them live.

Real people did make the trip, more than 100 kilometres of open sea in an open boat, rowing or sailing. Ibsen lived in [Grimstad](grimstad) as a young man and was friends with an old pilot, Svend Haaø, who had been stopped by the British several times. Some of his crew ended up as prisoners in Britain.`,
      source: 'https://en.wikipedia.org/wiki/Terje_Vigen',
    },
    catiline: {
      name: 'Pills by day, plays by night',
      icon: '🕯️',
      difficulty: 'medium',
      clue: 'The chemist’s shop in Grimstad has closed, but a candle is still burning. The apprentice should be in bed.',
      fact: '[Henrik Ibsen](ibsen) came to [Grimstad](grimstad) at 15 to learn to mix medicine. At night he secretly wrote his first play, Catiline. A friend paid for 250 copies in 1850. Hardly any were sold. Many of the rest went as waste paper, to buy food.',
      more: `He was poor, lonely and short of sleep, and wrote rude verses about the better families of the town. The play is about a rebel in ancient Rome. No theatre wanted it, and no publisher, so his friend Ole Schulerud spent his own money on it.

The two of them shared a room in the capital. One evening, when there was nothing left to eat, they sold a pile of plays to a man who could use the paper. Ibsen told the story himself, 25 years later. By then he was famous, and Catiline came out again.

The shop is a museum now, with the room where he sat. The fish is our own idea.`,
      source: 'https://ibsensociety.org/ibsen-life-and-works/',
    },
    codbabies: {
      name: 'Good luck, all of you',
      icon: '🐠',
      difficulty: 'medium',
      clue: 'By a red house on the shore south of Arendal, a man is saying goodbye to a bucket.',
      fact: 'There were too few cod on this coast. So in 1882 Captain Dannevig founded a hatchery at Flødevigen, and soon newborn cod were let out in the sea by the million. It went on until 1971. Nobody has ever been able to say for certain if it helped.',
      more: `Gunder Mathisen Dannevig was a sea captain, not a professor, and he was sure of his case. The professors were not, and they quarrelled about it for decades. A baby cod is a few millimetres long and looks like every other baby cod, so it is hard to ask one where it comes from.

The quarrel did some good. The hatchery turned into a research station, and it is still there. Every autumn since 1919 the scientists have pulled the same kind of net to the same beaches along the coast, and counted what is in it. Few places know their fish so well. Sadly the cod are few again.`,
      source: 'https://www.uia.no/english/research/research-news/engineering-and-science/southern-norway-fishermen-seek-release-of-millions.html',
    },
    fredensborg: {
      name: '265 people',
      icon: '🕯️',
      difficulty: 'hidden',
      clue: 'On the outer side of the big island, where the waves break, a small boat is lying still. It has divers down.',
      fact: 'In December 1768 a storm wrecked the ship Fredensborg here. That year she had carried 265 people from Africa to be sold as slaves in the Caribbean. The crew got ashore. Three divers found her in 1974.',
      more: `Norway and Denmark were one kingdom, and it took part in the slave trade like other sea powers in Europe. Fredensborg took people from the Gold Coast, now Ghana, to the island of St. Croix. Twenty-nine of them were children. Twenty-four people died at sea and more in the first days ashore. The others were sold to the plantations. The ship was on her way home to Copenhagen when she went down.

The log book was saved, so we can follow the voyage day by day. The divers also found elephant tusks from the cargo. So we know more about her than about most ships of her kind.

What the log does not give is the names of the 265. There is an exhibition about them in Arendal, at the museum Kuben.`,
      source: 'https://snl.no/Fredensborg_-_dansk-norsk_slaveskip',
    },
  },
  sights: {
    whitetowns: {
      name: 'Risør and the white towns',
      icon: '🏘️',
      fact: 'Risør, Arendal, [Grimstad](grimstad) and Lillesand are the best known of a string of white wooden harbour towns. Houses here used to be red, because white paint was expensive. When white came into fashion, many people painted only the side that others could see.',
      more: `That was often the side facing the sea. The back stayed red. These towns lived from sailing ships, so the sea was where people looked from.

Risør burnt down in 1861, and most of what you see was built just after that. Then steamships took over, and there was no money to pull it down and build something modern. That is why it is so pretty.

Now white is what everybody expects of a house down here. In summer the harbours fill with boats, and everybody walks up and down the quay with an ice cream to look at them. In the first days of August the boats in Risør have to be made of wood. The festival has been held since 1984.`,
      source: 'https://snl.no/s%C3%B8rlandshus',
    },
    arendal: {
      name: 'Arendal, one week a year',
      icon: '🎤',
      fact: 'For one week every August this small town fills with politicians. They stand in the street, and anybody may walk up and ask. Arendalsuka began in 2012 with 50 events, and now has around 2,000. All of them are free.',
      more: `The prime minister, the people who want the job, charities, companies and school classes all squeeze in around the inner harbour, Pollen. A debate may be on a stage, in a tent or on a boat. Hotel rooms are booked a year ahead. Critics say there are too many people in suits talking to other people in suits, and they come and say so there, too.

The town has some practice. The Labour Party, which has governed Norway for longer than any other, was founded here in 1887.

The tall white house by the water was built by a merchant in 1815, when Arendal was rich from [ships](skerries) and timber. It is one of the biggest wooden houses in the country, and later became the town hall. The oldest streets are just behind it, on Tyholmen.`,
      source: 'https://www.arendalsuka.no/om-arendalsuka/dette-er-arendalsuka/welcome-to-arendalsuka/about-arendalsuka',
    },
    torungen: {
      name: 'Torungen, one light too many',
      icon: '🗼',
      fact: 'Two lighthouses, a kilometre apart, were built here in 1844. A lamp could not blink in those days, so one light looked like the next along the coast. Two side by side could only mean one thing: Arendal.',
      more: `Guessing wrong at night among these rocks was the last mistake you made. The light to the west was one tower, and the light to the east was one tower. So Arendal got a pair, and was soon known as the town with the two lights.

In 1914 lamps had learnt to blink. The big one, Store Torungen, got a new iron tower, 34 metres high, and the little one was put out. It was left standing because everybody was used to it.

Nobody has had to live at the big one since 2004, but you can. There is a hut for walkers, if you find somebody with a boat.`,
      source: 'https://snl.no/Torungen_fyr',
    },
    lyngor: {
      name: 'Lyngør, where the street is wet',
      icon: '🛶',
      fact: 'A village on four small islands, without a bridge and without a single car. About 75 people live here all year. The main street is the water, and whatever you need has to come by boat: the post, the plumber and the piano.',
      more: `In 1991 it was named the best kept village in Europe. It helps that nobody can park in front of the houses. In summer it fills with holiday people, and in winter it is very quiet.

It was not always peaceful. On 6 July 1812 a big British warship came right in among the islands after the Danish-Norwegian frigate Najaden, and destroyed her. More than 130 of her crew lost their lives. The wreck was found in the sound in 1957.

The old sailmaker’s workshop and the captains’ houses are from the days when ships from all over Europe waited here for the right wind.`,
      source: 'https://snl.no/Lyng%C3%B8r',
    },
    tvedestrand: {
      name: 'Tvedestrand, books and a thin house',
      icon: '📚',
      fact: 'The house where two streets meet is called Strykejernet, “the flat iron”. It is said to be the narrowest in Norway: just over a metre across at the thin end. In the steep streets around it the shops are full of old books.',
      more: `The town grew up around a harbour at the end of a fjord, where iron from the works at Nes was sent out into the world. There was little flat ground, so people built on whatever was left over. The thin house is from the years after a fire in 1858. You can walk in from the street on all three floors, since the hill is that steep.

In 2003 the town filled its empty shops with second-hand books. It was the second book town in Norway, after Fjærland by the [Sognefjord](sognefjord). If you buy a lot, ask yourself where you are going to put it.`,
      source: 'https://www.visitnorway.com/listings/strykejernet-norways-narrowest-building/260977/',
    },
  },
})

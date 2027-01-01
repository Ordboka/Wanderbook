import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Skien & Porsgrunn',
  kind: 'area',
  tagline: 'Two towns on one river: one made a playwright, the other made the plates.',
  coords: [59.185, 9.675],
  secrets: {
    duck: {
      name: 'The duck in the attic',
      icon: '🦆',
      difficulty: 'medium',
      clue: 'It is dark under the roof of the old farm in the north-west. Something up there needs a swim.',
      fact: 'In The Wild Duck, from 1884, a family keeps a wounded duck in a dark attic and pretends that it is a forest. [Ibsen](ibsen) is thought to have borrowed the attic from this farm, where he lived as a boy.',
      more: `Old Ekdal, once a proud hunter, goes shooting rabbits up there among dried-up Christmas trees. Everybody in the house has made up a small lie to live with. Then a friend arrives who believes in telling the truth, and it all goes wrong.

The sad old man is said to have a good deal of Ibsen’s father in him.

The play can be very funny for the first two hours. The duck survives, which is more than can be said for some others.`,
      source: 'https://ibsensociety.org/ibsen-life-and-works/',
    },
    odd: {
      name: 'An odd club',
      icon: '⚽',
      difficulty: 'easy',
      clue: 'They have been kicking that ball for a very long time. Some of the moustaches have come back into fashion.',
      fact: 'Skien has Norway’s oldest football club still in existence, from 1894. It is called Odd. They have won the cup twelve times, a record they share. There was a small pause between number eleven, in 1931, and number twelve, in 2000.',
      more: `The name has nothing to do with being strange. Odd is a common Norwegian man’s name, and this one is said to be Orvar-Odd, a hero in the old sagas who never missed with his arrows.

The sports club itself is even older, from 1885. It began with gymnastics and skiing. Football was a new English thing, and nobody was sure that it would last.

Yes, there are people in Norway called Odd, and some of them are called Even as well.`,
      source: 'https://en.wikipedia.org/wiki/Odds_BK',
    },
    fire: {
      name: 'Bricks, please',
      icon: '🧱',
      difficulty: 'medium',
      clue: 'In the middle of Skien there are men with buckets, and a wooden house that would like to be made of something else.',
      fact: 'In August 1886 a fire that began in a carpenter’s yard burned for two days and took about 244 houses, the church and the town hall. Afterwards the centre had to be built in brick. That is why old Skien looks so new.',
      more: `Skien was a timber town, and had done well out of it for centuries. It was also made of timber, stood close together, and had burned before.

The new plan had wider streets, a park, and a church with two towers at the end of a long view. It was ready in 1894.

One corner on the hill, Snipetorp, was spared, so there you can still see what the wooden town was like. [Ibsen’s](ibsen) family lived in one of the houses. The house he was born in, by the square, was not so lucky.`,
      source: 'https://lokalhistoriewiki.no/wiki/Bybrannen_i_Skien_1886',
    },
    mother: {
      name: 'With the necessary exaggerations',
      icon: '🎭',
      difficulty: 'hidden',
      clue: 'A bronze man in a park looks very serious. He has not noticed who is sitting on the roof behind him.',
      fact: 'When [Peer Gynt](peergynt) wants to run off to a party, he puts his mother on a roof so that she cannot stop him. [Ibsen](ibsen) admitted that he had used his own mother, Marichen from Skien, as the model, “with the necessary exaggerations”.',
      more: `He used most of his family. His father Knud, who was rich, gave big parties and lost everything, turns up in several plays under other names.

It may explain something that he left Skien at 15 to work in a chemist’s shop on the coast, and hardly ever came back. He wrote to his sister Hedvig, and not much to the others.

Skien has forgiven him completely. It has an Ibsen house, an Ibsen park, a theatre called Ibsen, and a boat on the canal.`,
      source: 'https://en.wikipedia.org/wiki/Marichen_Altenburg',
    },
  },
  sights: {
    venstop: {
      name: 'Venstøp, where Ibsen was a boy',
      icon: '🏡',
      fact: '[Henrik Ibsen](ibsen) was born in Skien in 1828, in a wealthy family. When he was seven the money was gone, and they moved out to this farm. He made his own puppets and gave shows for the neighbours.',
      more: `It must have been a long way to fall. But a farm has room for a boy with ideas. He did magic tricks as well as puppets, and you may guess which of the two he learned most from.

At 15 he left. The rest of the world got the plays: about money, secrets, and families who are not what they seem.

This is the only one of his childhood homes in Skien that still stands. The museum is closed for repairs, and plans to open again in 2028, when he turns 200.`,
      source: 'https://www.telemarkmuseum.no/en/?p=9447',
    },
    porcelain: {
      name: 'The porcelain factory',
      icon: '🍽️',
      fact: 'Since 1887 the plates in Norwegian cupboards have come from Porsgrunn. The blue “straw pattern” is still painted by hand here, one brush stroke at a time. It takes years to learn.',
      more: `A local businessman and some experts from Germany: that is how it began, in 1885, because Norway was tired of importing its cups. The first plates came out of the kiln two years later.

The pattern is older than the factory. The Germans in Meissen drew it around 1740, inspired by Chinese porcelain. The flowers have been travelling ever since.

Look under your plate the next time you eat in Norway. Many people do, even when they are guests. A small anchor means Porsgrunn.`,
      source: 'https://www.visitnorway.com/listings/the-straw-painters-at-porsgrund-porcelain-factory/208844/',
    },
    cloister: {
      name: 'Klosterøya, nuns and newspapers',
      icon: '🏭',
      fact: 'The island in the middle of the river has had two lives. In the 1100s it got what may have been Norway’s first convent. From the 1800s it had paper mills, and logs floated here from all over Telemark until 2006.',
      more: `The convent was founded by a man who had been to Jerusalem with the crusading king Sigurd. His daughter became abbess. After the [Reformation](reformation) the nuns had to go, and the buildings burned down in 1546.

Then it was all timber. When the last mill, Union, closed, 385 people lost their jobs, and so did the last log drivers in the country.

Now people live and go to school among the old factory halls, and there is a theatre. Next to the island is the first [lock](locksandboats) of the canal. The drawbridge opens for tall boats.`,
      source: 'https://en.wikipedia.org/wiki/Gims%C3%B8y_Abbey',
    },
    brevik: {
      name: 'The factory that holds its breath',
      icon: '🫧',
      fact: 'Making cement lets out a great deal of CO₂. In 2025 the works at Brevik became the first in the world to catch it on a large scale: up to 400,000 tonnes a year, about half of what it makes. The rest of the plan is to bury it under the [North Sea](northsea).',
      more: `Cement is limestone that has been heated until the carbon dioxide lets go. No clean power can change that, since the gas comes out of the stone itself. Cement causes several per cent of all the CO₂ that people let out.

At Brevik the smoke is washed in a liquid that grabs the gas. It is cooled until it becomes liquid too, and loaded on ships like any other cargo. They sail round the coast to a place near Bergen, where it goes into a pipe and down into sandstone, about 2,600 metres under the seabed.

It is expensive, and people argue about whether it is worth it. The smoke, in any case, is a good deal thinner.`,
      source: 'https://www.regjeringen.no/en/aktuelt/longship-goes-into-operation-a-global-breakthrough-for-carbon-capture-and-storage/id3109272',
    },
  },
  topics: {
    reformation: {
      name: 'The Reformation',
      when: '1537 in Norway',
      text: 'The year the Danish king, who also ruled Norway, left the Pope and made the country Lutheran. The Crown took over the land of the monasteries, and monks and nuns had to find something else to do. Most of their houses were left to fall down or were used as quarries. Almost nobody in Norway had asked for it.',
      source: 'https://en.wikipedia.org/wiki/Reformation_in_Denmark%E2%80%93Norway_and_Holstein',
    },
    locksandboats: {
      name: 'Skien lock',
      when: 'First step of the Telemark Canal, 1861',
      text: 'One chamber that lifts a boat five metres, from the level of the sea to the level of a lake. There are 17 more to come before you reach the mountains. In summer two old passenger boats, Victoria and Henrik Ibsen, leave from here in the morning.',
      source: 'https://www.visitnorway.com/listings/skien-lock/198382/',
    },
  },
})

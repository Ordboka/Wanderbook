import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Blekinge',
  kind: 'area',
  tagline: 'The garden of Sweden: oaks down to the water, a thousand small green islands and a city built for the navy. It is early in May, early in the morning, and the cherry trees are out.',
  coords: [56.27, 15.2],
  sights: {
    ropewalk: {
      name: 'Karlskrona, and the long way to a rope',
      icon: '🪢',
      fact: 'Karlskrona was built from 1680 as a whole city for the navy, on islands. Ships had sails, and sails need rope. So in came a ropewalk, a workshop 300 metres long. The ropemakers walked through it forwards and backwards. It is Sweden’s longest wooden building.',
      more: `Until 1679 the main island belonged to a farmer called Vittus Andersson. Then the king wanted it for his fleet, and the farmer had to sell. Where he had his fields there are now wide streets, two big churches and a naval base. The navy never left, and the old city and its shipyard are on UNESCO’s list of world heritage.

The ropewalk is from 1692. A rope cannot be longer than the place where it is twisted, which is why it had to be so long. It started as hemp, a plant. The hemp was spun to yarn, the yarn twisted to strands and the strands laid to a rope. In 1726 there were 75 people working here, and on some days 250 men from the navy came to help.

A big sailing warship was a hungry customer. HMS Victory, the British one, needed 50 kilometres of rope.

The last piece was made here on 30 December 1960. The building is still there, on the island of Lindholmen, and now and then somebody shows visitors how it was done.`,
      source: 'https://en.wikipedia.org/wiki/Ropewalk_(Karlskrona)',
    },
    brunn: {
      name: 'Ronneby Brunn: breakfast is at nine',
      icon: '⛲',
      fact: 'At this spa the day began at six, with iron water. You had two to six glasses, sucked through a glass tube to save your teeth, and walked for ten minutes after each. A guest in 1879 rather liked it, but noticed the ladies making faces. Breakfast was at nine.',
      more: `Somebody found the spring in 1705. The water tasted of iron, and in those days that was a good sign. It took a while before anybody came, since the only way out here was in a rowing boat down the river.

By the end of the 1800s it was the largest spa in Sweden, with close to 3,000 guests a year. There were large wooden villas, a band, a ballroom and a doctor who told you when to go to bed. The poorest and the sickest could drink for free, as long as they were done by six, before the others came.

The guests stopped coming in the 1930s, and in 1959 the great wooden hotel burnt down. The park, the villas and the little temple over the spring are still here. You can still taste the water.`,
      source: 'https://journals.lub.lu.se/rig/article/download/4522/4116',
    },
    rock: {
      name: 'Norje has visitors',
      icon: '🤘',
      fact: 'Norje is a village of some 650 people, with fields, a beach and not a lot of noise. Then comes June. For four days about 40,000 fans of hard rock move in, from more than 60 countries, to hear over 90 bands. It is called Sweden Rock, and then it is quiet again.',
      more: `It began in 1992 as a small festival in Olofström, up in the forest, with nine bands on one day. It moved to Karlshamn, and in 1998 to the fields here. Iron Maiden, Kiss and Motörhead have all played in Norje.

In spite of the leather and the spikes, people behave. “It is a very calm festival,” a mother told Swedish television in 2019. She sat by the stage with her family, eating ice cream.

Norje sounds exactly like Norge, which is what Norwegians call their country. It has nothing to do with it. The name is thought to come from an old word for a narrow sound.`,
      source: 'https://swedenrock.com/en/about-sweden-rock-festival',
    },
  },
  secrets: {
    rosenbom: {
      name: 'Lift my hat yourself',
      icon: '🎩',
      difficulty: 'easy',
      clue: 'Outside a red church in Karlskrona stands somebody who never puts his hand out. He would like you to do it.',
      fact: 'Rosenbom is a beggar made of wood. His board asks you to lift his hat and drop in a coin, and it goes to people who need it. In a famous old children’s book the bronze king of Karlskrona stamps through the night after [Nils](nils), a very small boy. Guess where he hides.',
      more: `He has stood outside the Admiralty Church at least since the late 1700s. This one is a copy from 1956. The old one has moved into the church, where it is warmer. In 2010 he was making 50,000 to 60,000 kronor a year.

The king is Charles XI, who founded the city. In [Selma Lagerlöf](selma)’s book the boy has been rude to his statue, which climbs down and comes after him with a stick. Rosenbom puts the boy under his hat, keeps a straight face and sends the king to look in the shipyard.

The king is not a man to go alone. Rosenbom has to come along, with the boy on his head, and the two old gentlemen get so interested in ships that they forget what they came for. When the sun comes up, both of them are gone.`,
      source: 'https://standardebooks.org/ebooks/selma-lagerlof/the-wonderful-adventures-of-nils/velma-swanston-howard/text/karlskrona',
    },
    submarine: {
      name: 'Whiskey on the rocks',
      icon: '⚓',
      difficulty: 'easy',
      clue: 'Something long and dark sits on a rock south-east of Karlskrona. It is not a whale, and it is not supposed to be here.',
      fact: 'One night in October 1981 people on the islands heard engines roaring. A naval exercise, they thought, and went to bed. In the morning a fisherman found a Soviet submarine on a rock, ten kilometres from Sweden’s naval base. The captain had thought he was near Poland.',
      more: `The type of submarine is called Whiskey, and it was sitting on a rock. Nobody had to think long about what to call this.

The captain blamed his instruments. The Swedes found it a remarkable way to get lost, past all the rocks and islands of a closed military area. One officer said it belonged in the Guinness Book of Records. Whether it really was a mistake has been argued about ever since.

It was more serious than it sounds. Soviet warships gathered outside, and the Swedes measured that there were probably nuclear weapons on board. For ten days a very small boat and a very large quarrel kept each other in place. Then a storm came, the Swedes pulled the submarine off the rock before it broke, and on 6 November they followed it to the border and said goodbye. Nobody was hurt.`,
      source: 'https://sv.wikipedia.org/wiki/U_137',
    },
    runestone: {
      name: 'Please do not touch the stone',
      icon: '⚡',
      difficulty: 'medium',
      clue: 'Three tall stones among the trees. One of them has something to say, and it means it.',
      fact: 'Whoever breaks this stone, it says in runes from the 600s, will die by treachery. In August 1946, the story goes, a tourist raised a small hammer to knock off a souvenir. Lightning hit the hammer and threw him metres into the air. When he woke up, he hurried off.',
      more: `The Björketorp stone is 4.2 metres high, and only one rune stone in Sweden is taller. Two bare stones keep it company. On one side somebody wrote that he had hidden powerful runes here, and what will happen to those who break them. On the other side it says: I foresee ruin.

[Runes](runes) usually say who somebody was, or who put up the stone. A curse is rare. There are only three more stones with runes just like these, and all of them come from Blekinge. Nobody has found out what this one guards. When archaeologists dug here in 1914, they found nothing at all.

The people nearby have more stories about it, and in most of them it ends worse than for the man with the hammer. After some 1,300 years there is still no piece missing.`,
      source: 'https://sagobygden.blog/tag/bjorketorpsstenen/',
    },
  },
  topics: {
    nils: {
      name: 'Nils Holgersson',
      text: 'A lazy farm boy who is rude to a gnome and is made as small as a thumb for it. He sees all of Sweden from the back of a goose, and learns some manners. The book is from 1906, and was written to teach children geography.',
      source: 'https://en.wikipedia.org/wiki/The_Wonderful_Adventures_of_Nils',
    },
    selma: {
      name: 'Selma Lagerlöf',
      when: 'Writer, 1858–1940',
      text: 'A teacher from Värmland who became one of Sweden’s best loved writers. In 1909 she was the first woman to win the Nobel Prize in Literature.',
      source: 'https://en.wikipedia.org/wiki/Selma_Lagerl%C3%B6f',
    },
    runes: {
      name: 'Runes',
      text: 'The letters people used in the north before the Latin alphabet came with the church. They are made of straight lines, which are easy to cut in wood and stone.',
      source: 'https://en.wikipedia.org/wiki/Runes',
    },
  },
})

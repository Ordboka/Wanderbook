import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Gløshaugen',
  kind: 'area',
  tagline: 'A castle for engineers, a round red house for everything else.',
  coords: [63.4185, 10.4020],
  pin: [6.2, -7.2, 1.34],
  secrets: {
    racecar: {
      name: 'Homework, very fast',
      icon: '🏎️',
      difficulty: 'easy',
      clue: 'Somebody is waving a flag at a very low, very quiet car.',
      fact: 'Students here design and build an electric racing car, year after year. One of them went from 0 to 100 km/h in 2.2 seconds. The brakes are homework too.',
      more: `The team is called Revolve NTNU. It started in 2010, and takes its cars to Formula Student, a contest where universities from many countries drive against the clock and have to explain their engineering to a jury.

The cars weigh about as much as two grown-ups, and have a motor in each wheel. The newer ones can also find their way around the track with nobody inside.

Another group, Propulse, builds rockets, and takes them to a contest in Portugal. One was called Bifrost, after the rainbow bridge of the Norse gods.`,
      source: 'https://www.tu.no/elbil/ntnu-studentenes-elektriske-racerbil-gjor-0-til-100-pa-22-sekunder-kapret-internasjonal-pallplass/231596',
    },
    lost: {
      name: 'Which way is out?',
      icon: '🗺️',
      difficulty: 'easy',
      clue: 'A student with a map stands outside the round house. It is not a very good map.',
      fact: 'The round house and its wings hold 329 rooms on about 40 different levels. The exact number was only settled in 2025. Getting from one room to another can take 15 to 20 turns, and most people get lost.',
      more: `Attempts to draw the whole building on a computer have reportedly failed, because the pieces did not fit together.

With the roof off you can see how it is laid out: the round entrance hall, the long stair going east from it, the dining room and the club on each side, and the little stage called Knaus at the far end. The great hall sits on top of the entrance hall. In truth these rooms are on different floors.

About a thousand students run the place for free. They book the bands, mix the sound, cook, pour the beer and fix the lights, in some twenty groups called “gangs”. New members are easy to spot: they are the ones opening cupboards to see if they are corridors.`,
      source: 'https://no.wikipedia.org/wiki/Studentersamfundet_i_Trondhjem_(bygning)',
    },
    echo: {
      name: 'The echo in your pocket',
      icon: '📱',
      difficulty: 'medium',
      clue: 'On the lawn to the left of the castle door, somebody has been trying to say hello since 1987. The hills keep answering.',
      fact: 'Radio signals bounce off mountains and arrive in a muddle. A small team in Trondheim taught a phone to untangle the echoes, and in 1987 beat some of Europe’s biggest companies. It became the base of GSM, the digital mobile network.',
      more: `Torleiv Maseng and Odd Trandem drove round and round a nearby fjord to measure how signals bounced off its steep sides. Maseng compared it to singing in a big church, where the echoes turn the tune into porridge.

In February 1987 eight systems were driven around the narrow streets of Paris, to see which one lost the least. Some had companies like Philips, Bosch or Ericsson behind them. The Norwegians had a laboratory, no factory, and one of the fastest computers around. They won.

GSM spread to most of the world. If you ever sent a text message in the 1990s, a bit of Norwegian fjord probably helped it along.`,
      source: 'https://norwegianscitechnews.com/2004/06/inventor-of-the-gsm-system/',
    },
    grades: {
      name: 'Four point oh!',
      icon: '🎓',
      difficulty: 'medium',
      clue: 'Two people on the lawn look at the same report card. Only one of them is pleased.',
      fact: 'Ivar Giaever left this school with 4.0 in maths and physics. The best mark was 1.0 and the worst 6.0, so he had only just passed. In America, 4.0 is the top mark, and he got the job. In 1973 he won the Nobel Prize in Physics.',
      more: `He told the story himself. The man at General Electric congratulated him on his fine marks. Giaever did not like to lie, so he mumbled something.

He had studied mechanical engineering here until 1952. The company gave him courses, and he moved over to physics. There he showed how electrons slip straight through a barrier they should not be able to cross, between two pieces of metal so cold that electricity flows without resistance.

Please do not show this text to anybody who has an exam tomorrow.`,
      source: 'https://nobelprize.org/prizes/physics/1973/giaever/interview',
    },
    cabin: {
      name: 'Room for one more',
      icon: '🛖',
      difficulty: 'medium',
      clue: 'A very small cabin in the woods, with a very long queue of skis.',
      fact: 'The students’ sports club has 23 little cabins in the woods and mountains around Trondheim, and volunteers look after them. No running water, usually a stream. Members can borrow one for about the price of a coffee.',
      more: `A cabin like this is called a koie (say “koy-eh”), an old word for the huts of lumberjacks. You fetch the key on campus, ski or walk in, light the stove, and write a few lines in the cabin book.

There is one strict rule: take all your food home. Otherwise the mice move in, and they never book.`,
      source: 'https://koiene.org.ntnu.no/engelsk.php',
    },
    stone: {
      name: 'As high as they had got',
      icon: '👑',
      difficulty: 'hidden',
      clue: 'One stone in the castle wall is paler than the others, and wears something royal.',
      fact: 'On the day in 1906 when King Haakon was crowned in Trondheim, the builders put a memorial stone in the wall. It sits exactly as high as the wall had reached that day.',
      more: `Norway had become fully independent [only a year earlier](union), and had chosen a Danish prince as king. He came back in 1910 to open the school. The main building was finished a few years after that.

So the new country got a king and a school for engineers almost at once. It needed railways, bridges and power stations, and people who could build them.`,
      source: 'https://www.ntnu.edu/history',
    },
    sparks: {
      name: 'A bad hair day',
      icon: '⚡',
      difficulty: 'hidden',
      clue: 'The big metal ball on the hill is only a ball by day. The cat knows better.',
      fact: 'In 1936 the school showed off a Van de Graaff generator, a machine that gathers static electricity on a metal ball until it sparks. It was the first particle accelerator in the Nordic countries.',
      more: `Inside, a belt carries electric charge up to the ball, the way your socks collect it on a carpet. The high voltage can then fling tiny particles at things, to find out what atoms are made of.

Touch a small one, and every hair on your head gets the same charge. Hairs with the same charge push each other away, so they all try to leave at once. Do not try it with a big one.`,
      source: 'https://www.ntnu.edu/history',
    },
    names: {
      name: 'The secret name',
      icon: '🤫',
      difficulty: 'medium',
      clue: 'There is a covered sign beside the round house. The cover comes off at midnight.',
      fact: 'Every second year the student festival [UKA](uka) gets a new, odd name. It is kept secret, and then revealed at midnight outside the round house. The best ones have three syllables and mean several things at once.',
      more: `It began with Baccarat in 1917. Since then there have been Jazz, Bing Bang, Dek-e-du, Krakatitt, Laugalaga, Lurifax and Sprækk!

They are hard to translate, sometimes even into Norwegian. Glasur, the name from 2003, means icing on a cake. Split it in the middle and it says “happy, sad”. The people who write the festival’s comic stage show choose the name, and are very good at looking innocent.`,
      source: 'https://en.wikipedia.org/wiki/UKA_(festival)',
    },
    chip: {
      name: 'A brain for everything',
      icon: '🐜',
      difficulty: 'medium',
      clue: 'On a blue table by the main road lies something flat and black with ten little legs. Did it just blink?',
      fact: 'Two students here, Alf-Egil Bogen and Vegard Wollan, thought the tiny computers inside machines were far too hard to use. So they designed their own, the AVR. It became the brain of the first Arduino boards.',
      more: `A chip like this does one small job at a time. It reads a button, turns on a lamp or keeps an oven at the right heat, and it never gets bored. The two started in the early 1990s, and the first one was sold in 1996, by the American company Atmel.

Arduino is a cheap circuit board for people who like to build things. School classes and artists use it, and so do people who want their pot plants to send a message when they are thirsty. The first thing nearly everybody makes is a light that blinks.

What do the letters AVR stand for? The company said: nothing in particular. Many people think of Alf and Vegard.`,
      source: 'https://spectrum.ieee.org/chip-hall-of-fame-atmel-atmega8',
    },
  },
  sights: {
    castle: {
      name: 'The castle on the hill',
      icon: '🏰',
      fact: 'No king ever lived here. It is the main building of Norway’s school for engineers, in heavy granite. The king opened the school in 1910, and it is now [a university](ntnu). In August thousands of new students are welcomed on the lawn. In 2026 it rained.',
      more: `The country was young, and wanted to look old and solid. The architect Bredo Greve gave it thick walls and towers, in a style that borrowed from the Middle Ages to feel Norwegian.

Parliament decided in 1900 that the school should be in Trondheim, and people have been explaining ever since why the hill was the obvious place for it.

About 10,000 new students came to the welcome in 2026, most of them under umbrellas. The prime minister gave them five pieces of advice. Many of the best rooms for late-night reading are up here, and before exams the lights stay on.`,
      source: 'https://www.ntnu.edu/history',
      at: [-0.4, -1.1, 5.5],
      size: [8, 1.8],
    },
    samfundet: {
      name: 'The round red house',
      icon: '🎪',
      fact: 'In 1912 the students bought an old circus building. It was so much fun that when they built this house, opened in 1929, they asked for a round one again. Nearly everything in it is run by students, for free.',
      more: `Its name is Studentersamfundet, “the student society”. The big hall still has the shape of a circus ring, and the Sex Pistols, Iggy Pop and Motörhead have been in it.

The crown prince laid the first stone, and a lottery helped to pay for the walls. The plot next door used to be a prison. In 2024 the students opened a large new wing there.

It is home to the festivals [UKA](uka) and [ISFiT](isfit). On the society’s first birthday, in 1911, its chairman explained the idea: “The School wants to make you a learner, we at the Student Society want to make you a student.”`,
      source: 'https://www.samfundet.no/en/information/history',
      at: [4.7, 7.7, 2.9],
      size: [3.8, 3.6],
    },
    valley: {
      name: 'The Valley of Death',
      icon: '🎸',
      fact: 'A football pitch with a terrible name. Every second autumn students put up a tent for more than 6,000 people here, and world stars come to play. Then they take it down, and somebody gets their pitch back.',
      more: `Nobody knows for sure why it is called Dødens dal, “the Valley of Death”. The name was in use in the 1930s, and one theory is that boys from different parts of town met here to fight. There is no sign that anybody died.

The concerts belong to [UKA](uka). In 2023 the festival sold more than 100,000 tickets, and 2,000 students worked for it without pay. Muse, Lorde and 50 Cent are among those who have come to play.`,
      source: 'https://uka.no/en/arena',
      at: [-9.9, -3.6, 1.3],
      size: [4.2, 3.4],
    },
    tank: {
      name: 'The longest bath in Norway',
      icon: '🚢',
      fact: 'In this basin model ships are pulled through the water before anyone dares to build the real ones. One of the very first was a little Viking ship. Since then more than 3,000 models have had their bath, and engineers have tested ideas for the giant gas platform Troll A.',
      more: `The towing tank is at Tyholt, just east of the hill, and is about 250 metres long. We made it shorter, so that you would not have to walk.

It opened on 1 September 1939. The same day Germany attacked Poland and the Second World War began, and three members of parliament had to race back to Oslo. In the photo from the party you can see their empty chairs. During [the occupation](war) the Germans used the tank as a store, for potatoes, it is said.

Engineers in Trondheim also helped to work out how [Troll A](trolla) could stand on concrete legs in deep water. More recently, floating wind turbines have been for a swim.`,
      source: 'https://norwegianscitechnews.com/2014/09/the-towing-tank-turns-75/',
      at: [-12.1, 1.5, 1.5],
      size: [5.6, 1.1],
    },
    moholt: {
      name: 'Bedrooms made of wood',
      icon: '🪵',
      fact: 'At Moholt, a student village east of the hill, five towers of nine floors are built of wood, not concrete. When they opened in 2016 they were among the largest buildings of their kind in Europe.',
      more: `The walls and floors are thick boards, made by gluing layers of planks crosswise. They came from the factory ready cut, and were lifted into place like a very large set of building blocks.

Wood is light, quick to build with, and stores carbon for as long as the house stands. Rules about fire are strict, and thick wood chars slowly on the outside instead of collapsing.

There is a library and a kindergarten between the towers, so the smallest neighbours get up just as some of the others go to bed.`,
      source: 'https://architizer.com/projects/moholt-timber-towers',
      at: [-10.6, -10.3, 3],
      size: [4, 4.2],
    },
    hospital: {
      name: 'St. Olav’s hospital',
      icon: '🏥',
      fact: 'In 2006 this hospital got 21 robots, the first of their kind in a Scandinavian hospital. They carry food, clean sheets and rubbish, and talk like people from Trondheim: “Pass dæ, robottralle på vei!” Move over, robot trolley coming!',
      more: `The lifts have a polite voice. The robots do not, and one of them once ordered a nurse and a patient out of a lift, because it needed it.

When something is in the way they stop, and say so. Then they say so again. Researchers at [the university](ntnu) found that people who hear them talk see them as funny animals more than as machines. Children at the hospital school were once given the task of finding them all and telling them apart.

The houses are joined by bridges. Future doctors study here too, a short walk from the engineers on the hill.`,
      source: 'https://norwegianscitechnews.com/2021/05/an-automated-robot-box-on-wheels-with-personality/',
      at: [12, 3.6, 2.1],
      size: [4, 5],
    },
  },
  topics: {
    ntnu: {
      name: 'NTNU',
      when: 'Norway’s largest university',
      text: 'The Norwegian University of Science and Technology began as NTH, a school for engineers, in 1910, and was joined with other schools into a university in 1996. Students belong to a club for their subject. It throws parties, invites companies to dinner and has its own songs, and many clubs have boiler suits in their own colour, for occasions when ordinary clothes would suffer.',
      source: 'https://www.ntnu.edu/history',
    },
    uka: {
      name: 'UKA',
      when: 'Every second October since 1917',
      text: 'The word means “the week”, and it lasts for more than three. Students started it in 1917 because their society was short of money, and put on a comic stage show to earn some. It is now Norway’s largest cultural festival, with concerts, talks and that same show, and everyone who works there is a student volunteer. During the war there was no UKA in 1941 and 1943.',
      source: 'https://en.wikipedia.org/wiki/UKA_(festival)',
    },
    isfit: {
      name: 'ISFiT',
      when: 'Student festival, since 1990',
      text: 'The International Student Festival in Trondheim is held every second winter. Students from around a hundred countries come to talk about a big question, such as peace or climate, and are looked after by student volunteers. In 1999 it began giving out a Student Peace Prize, to students who have stood up for democracy and human rights.',
      source: 'https://en.wikipedia.org/wiki/International_Student_Festival_in_Trondheim',
    },
    trolla: {
      name: 'Troll A',
      when: 'Gas platform in the North Sea',
      text: 'It is 472 metres from foot to top, and most of that is four hollow concrete legs under the water. It was finished near the coast and towed out to sea in 1995, standing up. No taller thing has ever been moved by people. Before that, engineers in Trondheim tested models of it against the waves.',
      source: 'https://snl.no/Troll_-_petroleumsfelt',
      coords: [60.646, 3.726],
      across: 500,
    },
  },
})

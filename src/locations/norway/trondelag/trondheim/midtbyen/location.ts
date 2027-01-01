import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Midtbyen',
  kind: 'area',
  tagline: 'A Viking’s town in a bend of the river, with streets as wide as a fire is long.',
  coords: [63.4305, 10.3951],
  pin: [-2.2, 2.3, 0.36],
  secrets: {
    sundial: {
      name: 'The king who tells the time',
      icon: '🕛',
      difficulty: 'easy',
      clue: 'The man on the column in the square has had the same job every sunny day since 1930.',
      fact: 'The column on the main square is the pointer of a giant sundial, laid out around it in 1930. The shadow of [Olav Tryggvason](tryggvason), who founded the city, shows the hour. In summer it is an hour behind your phone.',
      more: `The statue went up in 1921. The column is 14.5 metres tall, and the sculptor was Wilhelm Rasmussen. Nine years later the city marked 900 years since the death of the other famous Olav, [the saint](olav), and turned the square into a clock.

The dial keeps Norwegian winter time all year. When the rest of the country puts its clocks forward in spring, the king does not join in.

For many years the column stood in the middle of a busy roundabout. Since 2020 the square belongs to people on foot.`,
      source: 'https://snl.no/Trondheim_torg',
    },
    crown: {
      name: 'No crown, thank you',
      icon: '👑',
      difficulty: 'easy',
      clue: 'A red carpet, an empty chair and something shiny on a cushion, right in front of the cathedral.',
      fact: 'Norway has a crown, but its kings do not wear it. The last coronation was here in the cathedral in 1906. Two years later the rule was dropped. Kings since then have been blessed instead, with bare heads and the crown looking on.',
      more: `The crown was made in Stockholm in 1818 for [King Carl Johan](karljohan), a former French general who had become king of Sweden and Norway. Norway had no crown jewels at the time, so he paid for them himself.

It has been used at four coronations: 1818, 1860, 1873 and 1906. In 1958 [King Olav V](olav5) asked for a blessing in the cathedral instead, and his son [Harald V](harald5) did the same in 1991.

The crown jewels are on show next door, in the Archbishop’s Palace.`,
      source: 'https://www.nidarosdomen.no/en/attractions/riksregaliene',
    },
    oars: {
      name: 'Mind the oars, Your Majesty',
      icon: '🗡️',
      difficulty: 'medium',
      clue: 'The king by the dragon ship has far too much energy. Give his crew something to do.',
      fact: 'According to the sagas, [King Olav Tryggvason](tryggvason) could run along the oars, outside the ship, while his men were rowing. He could also juggle three daggers, and always caught them by the handle.',
      more: `This is from Heimskringla, the great book of Norwegian kings, written in Iceland by [Snorri Sturluson](snorri) around 1230. That is more than 200 years after the king died, so feel free to raise an eyebrow.

His ship was the Long Serpent, said to be the biggest of its day. In the year 1000 he was ambushed at sea by several enemies at once. When the battle was lost he jumped overboard and was never seen again.`,
      source: 'https://www.gutenberg.org/files/598/598-h/598-h.htm',
    },
    leif: {
      name: 'Slightly off course',
      icon: '🍇',
      difficulty: 'medium',
      clue: 'A small ship is ready to leave for Greenland. The signpost is perfectly clear. The wind has other plans.',
      fact: 'One saga says the Viking [Leif Erikson](leiferikson) spent a winter here with King Olav, who sent him home to Greenland as a missionary. He was blown off course, and found a land of wild wheat and grapevines: North America.',
      more: `That would be around the year 1000, almost 500 years before Columbus. The Vikings called the place Vinland, “wine land”.

There are two sagas about it and they do not agree. In the other one somebody else sees the coast first, and Leif goes looking for it on purpose. But in the 1960s archaeologists dug out real Viking houses at L’Anse aux Meadows in Newfoundland, Canada. So the Vikings did get there, one way or another.`,
      source: 'https://en.wikipedia.org/wiki/Saga_of_Erik_the_Red',
    },
    mint: {
      name: 'The archbishop’s own money',
      icon: '🪙',
      difficulty: 'hidden',
      clue: 'Tap, tap, tap. Beside the Archbishop’s Palace somebody small is making something round.',
      fact: 'In the Middle Ages the archbishop was so powerful that he made his own coins. Archaeologists found the remains of three mints in his palace, and one is on show as it was found. A year’s work was perhaps 60,000 coins, hammered by hand.',
      more: `A blank piece of silver was laid on one stamp, a second stamp was held on top, and somebody hit it with a hammer. Next, please.

The digging in the 1990s turned up traces of every step of the job. The right to make money was a gift from the king, and kings change their minds: the archbishop lost it in 1281 and had to wait until 1483 to get it back.`,
      source: 'https://norwegianscitechnews.com/2011/02/the-archbishops-mint/',
    },
    well: {
      name: 'The spring under the church',
      icon: '💧',
      difficulty: 'hidden',
      clue: 'Among the trees beside the cathedral there is a bucket on a rope. It is a long way down.',
      fact: 'King [Olav the saint](olav) was first buried in secret in the river bank here. When he was dug up a year later, a spring is said to have burst out of the ground. The sick came to drink from it, in hope of a miracle.',
      more: `The cathedral grew up close to the spot. Inside it, near the high altar, a small well is built into the wall, where a bucket could be let down to the water.

The spring itself is hidden today. Its water is led through a pipe to a small fountain below the cathedral, by the river. Whether it is still the same spring, nobody can say for certain.`,
      source: 'https://snl.no/Olavskilden',
    },
    olavsfest: {
      name: 'A concert at the archbishop’s',
      icon: '🎸',
      difficulty: 'medium',
      clue: 'There is a stage in the palace courtyard, but nobody is playing. It will take darkness, and perhaps an unusual guest.',
      fact: 'For a week from 28 July, the town celebrates [Saint Olav](olav) with Olavsfest. There are church services, debates and a medieval market, and big concerts inside the walls of the Archbishop’s Palace.',
      more: `The king died on 29 July 1030, and that day is still called Olsok, “Olav’s vigil”. The festival has been held since the 1960s.

The monk on top of the crowd is a guest from the cathedral. He is Trondheim’s best known ghost, and he does not get out much. That he likes loud guitars is our own guess.`,
      source: 'https://en.wikipedia.org/wiki/Olavsfestdagene',
    },
    readers: {
      name: 'The quietest readers in town',
      icon: '💀',
      difficulty: 'hidden',
      clue: 'Some of the people at the library were here long before the books. Look in front of the building, a little lower down.',
      fact: 'When the city library was extended, archaeologists found a medieval churchyard and the remains of a stone church, probably [Saint Olav](olav)’s. The ruins became part of the library. A few of the skeletons are on show there too, below the books.',
      more: `They were townspeople, and lived here in the Middle Ages. The digging began in 1973, and scientists still learn from them. Bones remember what you eat.

The people buried by this church seem to have been fairly well off, and ate a good deal of seafood. Perhaps they were traders. That they like to read is our own idea. If you visit, say hello quietly.`,
      source: 'https://www.eurekalert.org/news-releases/1151600',
    },
  },
  sights: {
    westfront: {
      name: 'The wall of statues',
      icon: '🗿',
      fact: 'The west front of Nidaros Cathedral carries 76 large statues: saints, kings, bishops and people from the Bible. Only five have survived from the Middle Ages. The others are from the 1900s, and it took until 1983 to finish them.',
      more: `Fire and neglect had left the front a stump, and nobody knew for certain what had stood there. The sculptors had a print from 1661, a few broken pieces and their own imagination.

Look for the saint who carries his own head. That is Denis, the patron saint of Paris, who was beheaded and, says the legend, picked it up and walked on.

It is one of the biggest art projects Norway has ever had, and it lasted through two world wars. The cathedral still has a workshop of its own, started in 1869. Stonemasons, blacksmiths and glaziers replace what the weather eats. It is a job that will never be done.

High up on the left tower stands an angel with a very well-known face. You can meet him on the Trondheim map.`,
      source: 'https://en.wikipedia.org/wiki/Nidaros_Cathedral_West_Front',
      at: [3, 7.5, 5],
      size: [4.8, 5.1],
    },
    palace: {
      name: 'The Archbishop’s Palace',
      icon: '🏰',
      fact: 'For centuries the head of the church in Norway ruled from here, almost like a second king. The last archbishop, [Olav Engelbrektsson](engelbrektsson), sailed away at Easter 1537 with church treasures on board. He never came back.',
      more: `The king in Copenhagen, Christian III, had won a civil war and was turning his countries [Protestant](reformation). The archbishop was the strongest man standing in his way.

He hoped to return with an army. Instead he died the next year in Lier, in today’s Belgium. The church lost its lands and its silver, and Norway lost the last leader with the power to say no to Copenhagen. It would be nearly 300 years before the country ran its own affairs again.

Today the palace holds the crown jewels and a museum with some of the cathedral’s original statues.`,
      source: 'https://en.wikipedia.org/wiki/Olav_Engelbrektsson',
      at: [0.9, 11.5, 2.2],
      size: [4.4, 2.8],
    },
    streets: {
      name: 'Streets against fire',
      icon: '🔥',
      fact: 'In April 1681 a fire destroyed most of the town, which was built of wood in narrow lanes. The new plan came from [Cicignon](cicignon), a general from Luxembourg: very wide, straight streets, so that flames could not jump across.',
      more: `He drew it the same year, with his assistant Anthony Coucheron, and the king approved it in September. The widest street runs from the cathedral, through the square and straight down to the fjord.

It did not stop every fire, and people went on building in wood. But the plan was good enough to keep, and you still walk around in it today. In between, a few crooked medieval alleys have slipped through.`,
      source: 'https://en.wikipedia.org/wiki/1681_Trondheim_fire',
      at: [-4.7, -5.1, 1.5],
      size: [3.6, 4.4],
    },
    stift: {
      name: 'Stiftsgården, the wooden palace',
      icon: '🏛️',
      fact: 'One of the largest wooden buildings in the Nordic countries: about 140 rooms. A rich widow, Cecilie Christine Schøller, had it built in the 1770s, and then hardly used it. Now the king stays here when he is in town.',
      more: `Mrs Schøller was among the wealthiest people in Trondheim, and wanted a town house that nobody could overlook. When it was finished she was often abroad, her son-in-law lived in it instead, and in 1783 she moved to Copenhagen for good.

The state bought the house in 1800. It has been the royal residence in Trondheim since 1906, the year of the last coronation.`,
      source: 'https://www.royalcourt.no/artikkel.html?tid=28705',
      at: [0.6, -6.4, 1.9],
      size: [2.2, 4.2],
    },
    ravnkloa: {
      name: 'Ravnkloa',
      icon: '🐟',
      fact: 'The old fish market at the end of the main street. Fish was sold here for hundreds of years, first from boats and stalls, later in a hall, which closed at the end of 2021. “Meet you by the clock” means this clock.',
      more: `To be exact, the clock is a copy of the old one. Do not tell the people who are waiting under it.

Next to it stands a bronze fisherman looking out at the fjord, by the sculptor Nils Aas. He is called “The Last Viking”, after a novel by Johan Bojer about the men who sailed north to Lofoten every winter in open boats, to fish for cod.

Boats to the island of Munkholmen leave from here in summer.`,
      source: 'https://snl.no/Ravnkloa',
      at: [-3.2, -10.3, 1.6],
      size: [2.9, 2.6],
    },
    synagogue: {
      name: 'The station that became a synagogue',
      icon: '🚂',
      fact: 'Trondheim’s first railway station opened here in 1864. Twenty years later the trains moved down to the harbour, and the building was left without a job. In 1925 it became a synagogue, one of the northernmost in the world. It still is.',
      more: `The station was drawn by Georg Andreas Bull, and served a narrow line south to Støren. The Jewish families of Trondheim, many of them from Lithuania and Poland, later turned it into their place of worship.

During the war the Nazis took the building. In 1942 and 1943 the Jews of the town were arrested and deported, most of them to Auschwitz. Very few of those came back. The survivors opened the synagogue again in 1947.

It is still in use, and since 1997 it has also held a Jewish museum.`,
      source: 'https://en.wikipedia.org/wiki/Trondheim_Synagogue',
      at: [-4.4, 10, 1.7],
      size: [1.8, 2.4],
    },
    varfrue: {
      name: 'Vår Frue, the open church',
      icon: '☕',
      fact: 'The Church of Our Lady goes back to the 1100s and has been through five town fires. On one of its stones is written: “Holy Mary owns me. Bjørn Sigvardsson made me.” Since 2007 it has been an open church, with coffee for anybody who needs a rest.',
      more: `The fires came in 1531, 1598, 1651, 1681 and 1708. Each time the walls were left standing, and each time somebody put a new roof on.

The Church City Mission runs it today. You can light a candle, listen to music or just sit down where it is warm. Nobody will ask what you believe, or whether you have a home to go to.`,
      source: 'https://snl.no/V%C3%A5r_Frue_kirke_-_Trondheim',
      at: [4.6, -0.5, 2.6],
      size: [3, 1.6],
    },
  },
  topics: {
    tryggvason: {
      name: 'Olav Tryggvason',
      when: 'Viking king, about 965–1000',
      text: 'The king who founded Trondheim in 997, and one of the first to push Christianity in Norway, often by force. The sagas say pirates caught him as a small child and sold him as a slave, first for a ram and then for a fine cloak, until an uncle found him six years later. Do not mix him up with Saint Olav, who became king 15 years after his death. Norway has had five kings called Olav, so it happens to everybody.',
      source: 'https://en.wikipedia.org/wiki/Olaf_Tryggvason',
    },
    leiferikson: {
      name: 'Leif Erikson',
      when: 'Explorer, about 970–1020',
      text: 'Son of Erik the Red, who had started a settlement in Greenland after being thrown out of Iceland. Leif is thought to be the first European to set foot on the mainland of North America. The United States marks Leif Erikson Day every year on 9 October.',
      source: 'https://en.wikipedia.org/wiki/Leif_Erikson',
    },
    cicignon: {
      name: 'Johan Caspar von Cicignon',
      when: 'Officer and town planner, about 1625–1696',
      text: 'A soldier from Luxembourg who made his career in the Danish-Norwegian army. After the fire of 1681 he planned the new Trondheim. He also designed its fortress, Kristiansten, on the hill across the river, which was finished in 1685.',
      source: 'https://en.wikipedia.org/wiki/Johan_Caspar_von_Cicignon',
    },
    engelbrektsson: {
      name: 'Olav Engelbrektsson',
      when: 'Archbishop, about 1480–1538',
      text: 'The last Catholic archbishop in Trondheim, and the leader of Norway’s royal council. He tried to keep both the old church and an independent Norway, and lost both. Before he fled he had built himself a castle on a small island in the fjord, Steinvikholm. It is a ruin now, and since 1993 it has been the stage for an opera about his last days in Norway.',
      source: 'https://en.wikipedia.org/wiki/Olav_Engelbrektsson',
    },
    reformation: {
      name: 'The Reformation',
      when: 'In Norway from 1537',
      text: 'In the 1500s much of Northern Europe broke with the Pope in Rome and followed the ideas of the German monk Martin Luther. In Norway the change was ordered by the king in Copenhagen. Monasteries were closed, pilgrimages were banned, and silver and land went to the crown. The language of the church became Danish.',
      source: 'https://en.wikipedia.org/wiki/Reformation_in_Denmark%E2%80%93Norway_and_Holstein',
    },
  },
})

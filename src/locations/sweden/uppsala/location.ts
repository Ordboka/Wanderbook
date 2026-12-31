import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Uppsala län',
  kind: 'area',
  also: ['Uppsala'],
  tagline: 'A flat plain, a very old university, and one evening a year when everything is on fire and nobody minds.',
  coords: [60.204, 17.971],
  secrets: {
    scream: {
      name: 'Ten o’clock',
      icon: '😱',
      difficulty: 'easy',
      clue: 'West of Uppsala stand the tall blocks where the students live. Wait until ten in the evening.',
      fact: 'At ten every evening the students in Flogsta open their windows and scream. Nobody knows quite who began, or when. The university calls it “a much-needed safety valve”. Then they close the windows, and it is quiet again.',
      more: `Some say that it started in the 1970s, others that it was during the exams some time in the 1980s. By now it is a sight of its own, although there is nothing to see.

Other Swedish student towns have picked it up. The one who takes no notice is Ingefära, “Ginger”, a cat who lives among the blocks, sleeps on their radiators in winter and is known as the King of Flogsta.`,
      source: 'https://www.uu.se/en/about-uu/academic-traditions/student-traditions.html',
    },
    linnaeus: {
      name: 'The flower general',
      icon: '🥁',
      difficulty: 'medium',
      clue: 'South-east of Uppsala somebody has gone out to look at flowers. He has brought a drum.',
      fact: 'Carl Linnaeus, who gave plants and animals their Latin names, taught out of doors. In the 1740s up to 200 students followed him, in loose clothes, with a French horn and kettledrums. Then came a letter from the highest level: this was indecent.',
      more: `Everybody had a job. One wrote things down, one carried a pair of scissors with nets on it, for insects, one shot birds, because there were no good binoculars yet, and one saw to it that the others behaved. They spread out over the fields, and every half hour he called them together to hear what they had found.

In the evening they marched back into town with flowers in their hair, the professor in front, and cheered outside his house: “Vivat Linnaeus!”, long live Linnaeus. After the letter the walks went on, more quietly and better dressed. Eight of his routes are marked, and you can still walk them. Drums are not included.`,
      source: 'https://linnestigarna.se/?p=605',
    },
    tools: {
      name: 'The day the builders went home',
      icon: '🔨',
      difficulty: 'hidden',
      clue: 'In the white castle by the lake in the south, somebody is late for work. By about 350 years.',
      fact: 'The count who was building Skokloster Castle died in 1676, before it was ready. When the news came, the builders put down their tools in the great hall and left. The hall is still not finished, and the tools are still there.',
      more: `It was going to be a banqueting hall of 325 square metres. Now it is known as the Unfinished Hall, with bare brick and the first rough plaster. There is no other building site from the 1600s in Europe that has come down to us so complete: several hundred tools, and a dozen books on how to build.

The heir had other castles and did not need another ballroom. In 1701 it was decided that the things in the castle must never be split up, so nobody tidied. The rooms that did get finished were named after cities, with a picture of the city over the door, so that guests could find their way back to bed.`,
      source: 'https://shm.se/?p=876',
    },
  },
  sights: {
    rafts: {
      name: 'The last of April',
      icon: '🛟',
      fact: 'In 1975 two students bet that they could get down the river in Uppsala in a rubber dinghy. The prize was a sandwich and a hot chocolate. Now some 120 home-made rafts try it every 30 April, and tens of thousands come to watch.',
      more: `They had no canoe, so they borrowed a very small dinghy from a girlfriend, and made wetsuits out of plastic bags and tape. Four or five people were watching. The next year ten pairs took part. They expected a hundred spectators, came round the bend, and there were over four thousand.

The rafts are made of foam plastic and planks, and have been volcanoes, cars and saunas. The day has more to it. At exactly three o’clock the head of the university raises a white cap, and everybody puts on theirs: that is spring. In the evening the plain is full of bonfires. Two hundred years ago students already climbed the hill by the castle to look at them and sing.`,
      source: 'https://www.forsranningen.utn.se/en/river-rafting/about-the-river-rafting',
    },
    mounds: {
      name: 'The royal mounds, or Atlantis',
      icon: '🔱',
      fact: 'These three mounds were raised for kings some 1,400 years ago. In the 1670s Professor Olof Rudbeck announced that they were rather more: the capital of Atlantis. He needed four thick volumes to prove it. Nobody else has found it yet.',
      more: `He was no fool. As a young man he had found out how lymph runs through the body. He laid out Uppsala’s first botanical garden and put a dome with an anatomy theatre on the roof of the university. Then he read Plato, looked out of the window, and thought that it all fitted. He also worked out that Adam and Eve had spoken Swedish.

One thing he got right. He looked at which layer of earth a thing lay in, to tell how old it was. That was well before its time, and every archaeologist does it now.

In 1702 most of Uppsala burnt. Rudbeck, past 70, stood on a roof and shouted orders to the firefighters while his own house went up in flames.`,
      source: 'https://www.uu.se/en/about-uu/history/olof-rudbeck',
    },
    bruk: {
      name: 'Lövstabruk',
      icon: '⚒️',
      fact: 'In the 1700s the best iron in England came from these woods. An L in a ring, stamped into the bar, meant that it was from here. It was shipped from the small port of Öregrund, and English buyers made that into “Oregrounds iron”.',
      more: `It went into the steel for knives and forks in Sheffield. The ore from the mine at Dannemora was unusually pure, and the smiths knew a method from Wallonia, in what is now Belgium. The owner, Louis De Geer, had brought them here in the 1600s.

There is a dark side to it too. Steel from this iron became the machetes that enslaved people had to work with in Jamaica, and De Geer had himself helped to start Sweden’s own slave trade.

In 1719 the Russian navy burnt the whole place down. It was built up again on the same plan: a manor, a pond, and one long straight street. Around 1,300 people lived here then, and fewer than a hundred do today. It looks like a painting. It was not quite one: the workers were paid in housing and grain, and nearly all of them were in debt to the owner.

The last iron was made in 1926. At Österbybruk, to the south, one Walloon forge still works, the only one there is.`,
      source: 'https://en.wikipedia.org/wiki/Oregrounds_iron',
    },
  },
})

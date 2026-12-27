import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Frogner',
  kind: 'area',
  tagline: 'Fine villas, small dogs, and a park full of naked people made of bronze and granite.',
  coords: [59.927, 10.7005],
  pin: [-7.6, -0.6, 0.3],
  secrets: {
    sinnataggen: {
      name: 'Sinnataggen',
      icon: '😡',
      difficulty: 'easy',
      clue: 'The smallest person on the bridge has the biggest temper.',
      fact: 'The Angry Boy is Oslo’s most famous toddler, made by [Gustav Vigeland](vigeland). His left hand shines because so many visitors hold it. He was stolen on New Year’s Eve 1991, and found again soon after.',
      source: 'https://vigeland.museum.no/en/news/sinnataggens-historie',
    },
    juggler: {
      name: 'Man versus babies',
      icon: '👶',
      difficulty: 'medium',
      clue: 'One of the bronze men on the bridge has his hands full. And his feet.',
      fact: 'A naked man fights off, or perhaps juggles, four flying babies. The sculptor, [Gustav Vigeland](vigeland), did not like to explain his work. So: tired father? Unborn children? You decide.',
      source: 'https://en.wikipedia.org/wiki/Frogner_Park#Vigeland_installation',
    },
    sonja: {
      name: 'The ice queen',
      icon: '⛸️',
      difficulty: 'medium',
      clue: 'Someone in white is practising next to the park.',
      fact: 'Sonja Henie from Oslo won Olympic figure skating gold in 1928, 1932 and 1936, then became one of the best paid film stars in Hollywood.',
      more: `She was only 11 at her first Olympics, in 1924, and came last. Then she won almost everything for ten years. She was the first to turn skating into a kind of dance, with short skirts and white boots, and Hollywood made her a star.

Her story has a dark side. In 1936 she greeted Hitler with a Nazi salute and had lunch with him, and many Norwegians never forgave her. She later gave her art collection to the public, in a museum outside Oslo.`,
      source: 'https://en.wikipedia.org/wiki/Sonja_Henie',
    },
    ibsen: {
      name: 'You could set your watch by him',
      icon: '🎩',
      difficulty: 'hidden',
      clue: 'A gentleman with impressive whiskers walks the villa streets. He is never late.',
      fact: 'This is [Henrik Ibsen](ibsen), the playwright. He lived in Arbins gate from 1895, and walked to the Grand Café at the same time each day. They say people could set the time by him.',
      more: `At the café he had his own chair, a beer and a small glass of brandy, and read the newspapers. Tourists came to stare. He also kept a small mirror in the bottom of his hat, to check his hair.

His last words are famous. When his nurse told a visitor that he was feeling better, he said “On the contrary”, and died the next day. The flat is now a museum.`,
      source: 'https://www.visitoslo.com/en/articles/a-walk-with-henrik-ibsen/',
    },
    dods: {
      name: 'Do not try this one at home',
      icon: '💦',
      difficulty: 'easy',
      clue: 'Next to the park, someone in red shorts is standing very high up, thinking it over.',
      fact: 'This is “døds”, or death diving. You leap from the tower flat as a starfish, hold it as long as you dare, and curl up just before the water. It began here at Frognerbadet, the open-air pool beside the park.',
      more: `The credit goes to Erling Bruno Hovden, a guitarist in a rock band. The year depends on whom you ask: 1972 or 1982. Perhaps too many landings have blurred the memory.

In 2008 the pool held the first world championship, and most of them since. The tallest platform is 10 metres up. Judges look at how long you stay stretched out, your style, and the splash. In ordinary diving a big splash is a mistake. Here it is rather the point.

The pool opened in 1956. As of 2026 it is closed for rebuilding, and at least three summers will be lost. Bring a towel, but not yet.`,
      source: 'https://en.wikipedia.org/wiki/D%C3%B8ds_diving',
    },
    fair1914: {
      name: 'The summer of 1914',
      icon: '🎡',
      difficulty: 'medium',
      clue: 'An old poster by the gate is still advertising something.',
      fact: 'Before the statues, there was a fair. In 1914 Norway celebrated 100 years of its constitution here, with over 100 buildings, a Ferris wheel and a 700-metre roller coaster. It drew more than 1.5 million visits, in a country of about 2.5 million people.',
      more: `It opened in May. In August the First World War broke out, but the fair stayed open until October, and about 100,000 people came on the last day. Then nearly everything was pulled down. The bridge stayed for some years. Then it began to fail, and was rebuilt to look much the same. [Gustav Vigeland](vigeland) filled the new one with bronze people.

One part is remembered with shame. In a so-called Congo village, 80 Africans, most likely from Senegal, had to live on display for five months while visitors looked at them. Such shows were common in Europe at the time. Oslo still discusses how to tell the story.`,
      source: 'https://en.wikipedia.org/wiki/1914_Jubilee_Exhibition',
    },
    labyrinth: {
      name: 'The long way round',
      icon: '🌀',
      difficulty: 'medium',
      clue: 'Look down. Those black and white stones around the fountain are not just decoration.',
      fact: 'The ground around the fountain is a labyrinth of black and white granite. You go in on one side and come out on the other. The path is about 3,000 metres long, all packed into one square by [Gustav Vigeland](vigeland).',
      more: `The square measures 1,800 square metres, so the path has to turn, and turn again, to fit.

Most labyrinths lead you to something in the middle. This one goes around the fountain and out again. Whether that says something about life, or only about [Vigeland](vigeland), is up to you.`,
      source: 'https://snl.no/Vigelandsparken',
    },
    surprised: {
      name: 'Surprised',
      icon: '📖',
      difficulty: 'hidden',
      clue: 'By the lower pond stands a young woman of bronze. She has a name, and she kept a diary.',
      fact: 'Ruth Maier, a Jewish refugee from Vienna, was one of two models for “Surprised” by [Vigeland](vigeland). In November 1942 she was deported from Oslo, and murdered in Auschwitz. She was 22. Her diaries were saved, and became a book in 2007.',
      more: `She came to Norway alone in 1939, aged 18, and learned the language in a year. The story goes that somebody walked in while she was posing, and that she tried to cover herself. The sculptor kept the movement.

Norwegian police arrested her on 26 November 1942, and the ship left the same day. Her partner, the poet Gunvor Hofmo, kept the diaries. In 1953 she offered them to a publisher, who said no. They were found among Hofmo’s papers after her death.

The figure was finished in 1942, but not cast in bronze and put up here until 2002. In 2012 the prime minister apologised for what Norwegians had done that day.`,
      source: 'https://en.wikipedia.org/wiki/Ruth_Maier',
    },
  },
  sights: {
    monolith: {
      name: 'The Monolith',
      icon: '🗿',
      fact: 'The Monolith is carved from a single block of granite, with 121 figures winding towards the sky. Three stone carvers worked on it for about 14 years.',
      more: `Around it, on the steps, sit 36 groups of people in granite, from small children to old couples: a whole life, in a circle. The people in the column seem to be pulling each other upwards. Some see hope in it, others the resurrection.

[Gustav Vigeland](vigeland) modelled it in clay in less than a year. The carvers then needed until 1943. He died that spring, just before it was done.`,
      source: 'https://vigeland.museum.no/en/vigelandpark/monolith',
    },
    bridge: {
      name: 'The bridge',
      icon: '🌉',
      fact: '58 bronze sculptures stand along this bridge: people running, dancing, quarrelling, playing with their children. It is a family album of everybody.',
      more: `This is the start of the Vigeland Park, with more than 200 sculptures, all by one man: [Gustav Vigeland](vigeland). It is free and never closes. It is 100 metres long, and its sculptures went up in the summer of 1940, a few months after the German invasion, when people needed something to look at.

Nobody wears clothes, on purpose. Clothes would tell you when they lived and how rich they were.`,
      source: 'https://vigeland.museum.no/en/vigelandpark',
      at: [0, 2.6, 1.9],
      size: [2.3, 3],
    },
    fountain: {
      name: 'The fountain',
      icon: '⛲',
      fact: 'Six giants carry a heavy bowl of water. Around the edge stand 20 bronze trees with people in them. They follow a whole life, from small children to a skeleton.',
      more: `This is where the whole park began. Vigeland planned the fountain for a square in front of the parliament, but the project grew and grew, until the city offered him a park instead. The six giants are of different ages, and some say the bowl is the weight of life itself. Under the trees, 60 small bronze pictures go around the basin: children playing, people in love, old age, death. Then it starts again with new life.`,
      source: 'https://vigeland.museum.no/en/vigelandpark/the-fountain',
      at: [0, -3.6, 1.75],
      size: [3, 3],
    },
    manor: {
      name: 'Frogner Manor',
      icon: '🕰️',
      fact: 'The park was once the fields of this farm. In the 1790s it belonged to Bernt Anker, the richest man in Norway, who gave a party every week. The little tower stood over the gate then. When that wing was pulled down, the tower moved up on the roof.',
      more: `One of the guests in 1799 was Thomas Malthus, the English thinker who worried that there would soon be too many people in the world. He danced.

A later owner lost it all in the crisis of 1848. The city bought the farm in 1896 and wanted the land. But the last owner was allowed to stay in the house for the rest of his life, and so nobody could pull it down. He died in 1909. By then people had seen what they had, and it became a museum of the city’s history.`,
      source: 'https://en.wikipedia.org/wiki/Frogner_Manor',
    },
    studio: {
      name: 'The Vigeland Museum',
      icon: '🔨',
      fact: 'The city built this brick palace as a studio and home for one man. [Gustav Vigeland](vigeland) moved in in 1923. The people in the park were born here, in clay and white plaster, and many of the plaster ones never left.',
      more: `He lived in a flat upstairs, where he also designed the lamps and the cushions. The figures were then cast in bronze or carved in granite by others.

He is still here. His ashes stand in the tower, in an urn that he made himself. The house became a museum in 1947. In winter it is the best way to see the park without gloves.`,
      source: 'https://en.wikipedia.org/wiki/Vigeland_Museum',
    },
    colosseum: {
      name: 'The Colosseum cinema',
      icon: '🎬',
      fact: 'In 1928 this was the largest cinema in Scandinavia, under a dome 40 metres wide. In 1963 it burned, just before a test run of the sea film Mutiny on the Bounty. Smoke divers saved the film reels. Minutes later the dome fell in.',
      more: `Everybody who worked there got out. The next year it opened again with a new and larger dome, planned by Sverre Fehn, later one of Norway’s most famous architects. He wanted bronze on it, but that was too expensive, so it was painted white. People call it the hard-boiled egg.

The first film under the new roof was Lawrence of Arabia: nearly four hours of desert. After the fire, perhaps that felt safer than the sea.`,
      source: 'https://lokalhistoriewiki.no/wiki/Colosseum_kino',
    },
    villas: {
      name: 'The west side',
      icon: '🏡',
      fact: 'Fine villas and tall apartment houses from around 1900, with towers, balconies and stucco. This was, and is, the expensive side of town.',
      more: `Oslo grew very fast in the late 1800s. Factories and workers’ flats filled the east, along [the river](akerselva). Those who could afford it moved west, away from the smoke.

The grandest street is Bygdøy allé. It was planned in 1889 as a boulevard like those in Paris, until the politicians saw the price and halved the width. The chestnut trees survived the cuts. When they flower in May, the blossoms stand up like white candles, and many Norwegians start humming an old waltz: “When the chestnuts bloom in Bygdøy allé”. It was first recorded in 1950.`,
      source: 'https://lokalhistoriewiki.no/wiki/Når_kastanjene_blomstrer_i_Bygdø_Allé',
      at: [-10.6, 8.4, 2],
      size: [4, 5],
    },
  },
})

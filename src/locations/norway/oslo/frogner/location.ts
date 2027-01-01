import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Frogner',
  kind: 'area',
  tagline: 'Fine villas, small dogs, and a park full of naked people made of bronze and granite. At the northern end is Majorstuen, where the trams, the trains and the shoppers meet.',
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
      fact: '[Sonja Henie](henie) from Oslo won Olympic figure skating gold in 1928, 1932 and 1936, then became one of the best paid film stars in Hollywood.',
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
    valkyrie: {
      name: 'The next train will not stop',
      icon: '🚇',
      difficulty: 'hidden',
      clue: 'There is a small square off Bogstadveien with a snack bar in an odd little building. The sign says more than the menu does.',
      fact: 'Under Valkyrie plass there is an underground station where no train has stopped since 1985. It was too short for the new, longer trains, and too close to the next one. The trains still pass through it. It even gets cleaned.',
      more: `It was never meant to be here at all. In 1912 the workers were digging a tunnel when the street above them fell in and left an enormous hole. Since there was a hole anyway, it was made into a station. It opened with the tunnel in 1928.

The way down is a snack bar now, but the stairs are still there in case of an emergency. The platform is dark, so you have to be quick to see it from the train: look out just after Majorstuen, on the way to the centre.

In 2017 it became famous. In the TV series Valkyrien a doctor runs a secret hospital in the closed station.`,
      source: 'https://www.nrk.no/stor-oslo/valkyrien_-oslos-underjordiske-hemmelighet-1.13299440',
    },
    ticket: {
      name: 'Too fast for Kristiania',
      icon: '👮',
      difficulty: 'medium',
      clue: 'A policeman in Bogstadveien keeps looking at his watch. Something blue should be here soon. Too soon.',
      fact: 'The first person in Norway to get a speeding ticket was not driving a car. In 1894, the year the electric tram came to Bogstadveien, one of its drivers went faster than the limit. The limit was 18 kilometres an hour.',
      more: `Until then the trams in the city, then called Kristiania, had been pulled by horses, and a horse knows when it has had enough. The new line ran from Majorstuen to the eastern railway station, down this street and through Briskeby. It was the first electric tramway in Scandinavia.

The trams were painted blue, and people called the company Blåtrikken, “the blue tram”. Trams still run in Bogstadveien, and they are blue again. They get stuck behind delivery vans, so the police can relax.`,
      source: 'https://en.wikipedia.org/wiki/Briskeby_Line',
    },
    major: {
      name: 'The major’s little house',
      icon: '🏠',
      difficulty: 'medium',
      clue: 'By the station hangs an old inn sign with an officer on it. But where is the inn?',
      fact: 'Majorstuen means “the major’s cottage”. Michael Wilhelm Sundt, an officer with the title of major, had a small house here around 1750, when this was countryside. Later there was an inn on the spot. Now 5 metro lines meet here.',
      more: `The major’s own house was probably pulled down by the next man who rented the land. He built a larger one between 1812 and 1818, and the name stayed. Townspeople came out here to eat and drink, a comfortable distance from their neighbours.

In 1913 a new railway needed the space. The inn was taken apart and moved to Husebyveien, some way further out. It is still there, although it lost its upper floor on the way and has been much rebuilt. So the major’s cottage is not the major’s, and is not at Majorstuen.

You will see both Majorstuen and Majorstua on signs and maps. Both are fine. Norwegians have argued about smaller things.`,
      source: 'https://lokalhistoriewiki.no/wiki/Majorstua',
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
      fact: 'Fine villas and tall apartment houses from around 1900, with towers, balconies and stucco. This was, and is, the expensive side of town. The flags show where [embassies](embassies) have moved in.',
      more: `Oslo grew very fast in the late 1800s. Factories and workers’ flats filled the east, along [the river](akerselva). Those who could afford it moved west, away from the smoke.

The grandest street is Bygdøy allé. It was planned in 1889 as a boulevard like those in Paris, until the politicians saw the price and halved the width. The chestnut trees survived the cuts. When they flower in May, the blossoms stand up like white candles, and many Norwegians start humming an old waltz: “When the chestnuts bloom in Bygdøy allé”. It was first recorded in 1950.

The flags in the gardens here are those of Denmark, Finland and Sweden. All three have their [embassy](embassies) in Frogner, and so do most other countries that have one in Norway.`,
      source: 'https://lokalhistoriewiki.no/wiki/Når_kastanjene_blomstrer_i_Bygdø_Allé',
      at: [-10.6, 8.4, 2],
      size: [4, 5],
    },
    bogstadveien: {
      name: 'Bogstadveien',
      icon: '🛍️',
      fact: 'One of Oslo’s busiest shopping streets, with a shop or a café in almost every house. Twice a year, in spring and autumn, the cars have to stay away and the whole street becomes a market.',
      more: `It was once the country road to Sørkedalen, a valley in the forest, and was called Sørkedalsveien. In 1879 it was named after Bogstad, a large manor out that way. The old name is still in use further out, where the road leaves Majorstuen.

The first houses were small and made of wood. The poet Aasmund Olavsson Vinje lived in one of them when he was newly married. It was pulled down in 1932. By then the street had got its tall stone houses, with shops below and flats above.

Market day is for bargains. Shops put out what they did not manage to sell, and people carry home what they did not know they needed.`,
      source: 'https://lokalhistoriewiki.no/Bogstadveien',
    },
    majorstuen: {
      name: 'Majorstuen station',
      icon: '🚉',
      fact: 'In 1898 a railway opened from here up towards Holmenkollen, and it is now the oldest part of the Oslo metro. All five metro lines stop at Majorstuen. In winter you will meet people here on their way to the forest, with skis on their shoulders.',
      more: `The line first went to Besserud, just below the ski jump. Down here it simply ended, and if you were going into town you changed to the blue tram.

In 1928 the trains got a tunnel to the National Theatre. It was the first underground railway in Scandinavia. There was even a station halfway. That is another story, and you may find it at a small square nearby.`,
      source: 'https://en.wikipedia.org/wiki/Majorstuen_station',
    },
  },
  topics: {
    embassies: {
      name: 'The embassies',
      when: 'A little bit of everywhere, in Frogner',
      text: 'Nearly all the embassies in Oslo are in the Frogner district. Norway was in a union with Sweden until 1905, and only then could other countries open embassies here. By 1910 nine had come, among them Denmark, Russia, Cuba, and Sweden itself. Most countries still have none: their ambassador looks after Norway from Stockholm, Copenhagen, London or Berlin.',
      source: 'https://lokalhistoriewiki.no/wiki/Ambassader_i_Oslo',
    },
  },
})

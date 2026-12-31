import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Åndalsnes & Romsdalen',
  kind: 'area',
  tagline: 'The tallest cliff in Europe, a road that climbs like a ladder, and a small town at the end of the railway.',
  coords: [62.55, 7.72],
  was: ['norway/alesund#trollstigen'],
  secrets: {
    chapel: {
      name: 'All aboard for heaven',
      icon: '⛪',
      difficulty: 'easy',
      clue: 'One carriage at the station has not left for years. The passengers sing.',
      fact: 'This old railway carriage is a church. It was a present from the Norwegian State Railways, still has its train seats, and was consecrated by a bishop in 2003, with the king and queen among the guests.',
      more: `It stands at the end of the platform, so people come in between two trains, with a suitcase in one hand. In summer the door is open.

Several churches in the area run it together. They believe it is the only train chapel in the world. If you know of another, they would probably like to hear about it.`,
      source: 'https://www.fjordnorway.com/en/see-and-do/andalsnes-train-chapel',
    },
    selfie: {
      name: 'One step further, please',
      icon: '📸',
      difficulty: 'easy',
      clue: 'Above the town a steel plank sticks out of the mountain, and there is a queue for the end of it.',
      fact: 'Rampestreken is a steel viewpoint that sticks out of the mountainside, 537 metres above the fjord. The last few metres have nothing but air underneath. People queue to stand there and look relaxed.',
      more: `“Rampestrek” is Norwegian for a prank, the sort of thing a naughty child does.

The path up from the town is steep, and takes about an hour and a half. The worst parts have stone steps built by [sherpas](sherpas) from Nepal. If you have knees to look after, take the gondola to the top and walk down to the viewpoint in about 15 minutes.`,
      source: 'https://www.visitnorway.com/listings/rampestreken-og-romsdalstrappa/236134/',
    },
    salmon: {
      name: 'Home from the bank',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'A tank lorry has stopped by the river. What it delivers is alive.',
      fact: 'A tiny [parasite](gyro) nearly emptied the river Rauma of salmon. So the river was treated to kill it, twice, and then filled again with the young of its own old salmon family, which had been kept safe in a “gene bank”.',
      more: `A salmon is born in a river, grows big in the sea, and swims back to the same river to have its own young. Each river has its own family, a little different from the next. If one is lost, you cannot simply borrow from the neighbours.

So before the treatments in 2013 and 2014, parent fish were caught and moved to safety. Their eggs and young went back into the river in the years after. In 2019 the Rauma was declared healthy.

The salmon are still fewer than people hoped. Something seems to happen to them out at sea, and there is no bank for that.`,
      source: 'https://www.regjeringen.no/no/aktuelt/optimisme-etter-arets-gytefisktelling-i-raumavassdraget/id2890237/',
    },
    tailor: {
      name: 'The tailor who measured mountains',
      icon: '🧵',
      difficulty: 'medium',
      clue: 'The tailor in town is not at the sewing machine. Look a little higher.',
      fact: 'Arne Randers Heen was a tailor in Åndalsnes who could not stay on the ground. He climbed the mountain Romsdalshorn 233 times, the last time in 1985, when he was 80.',
      more: `On the flat top of the mountain he built a stone hut, and planted a small flower garden.

During the war he was in the resistance. In 1958, at 53, he climbed the great pillar of Trollryggen together with Ralph Høibakk, who was 21.

He also collected old ropes, ice axes and boots from everybody who had been up here before him. The collection is now in [Norsk Tindesenter](tindesenter), the tall building by the fjord.`,
      source: 'https://lokalhistoriewiki.no/wiki/Arne_Randers_Heen',
    },
    belay: {
      name: 'Somebody has to hold the rope',
      icon: '🪢',
      difficulty: 'medium',
      clue: 'The pointed tower by the fjord looks like a mountain with snow on it. Its front is not quite shut.',
      fact: 'The climbing wall at [Norsk Tindesenter](tindesenter) has about 60 ways up. Slipping is part of it, because a friend below holds the rope. The friend has to show a card first, to prove that they know how.',
      more: `There are two cards. With the small one you may hold a rope that already hangs from the top. For the big one, “brattkort” (steep card), you also learn to hold somebody who brings the rope up with them.

Have you come without a friend? A few machines can hold the rope as well. They are strong and patient, but they do not shout “well done”.

The front of the real building does not open. You have to use the door.`,
      source: 'https://www.tindesenteret.no/klatrevegg',
    },
    littleman: {
      name: 'Any minute now',
      icon: '⏳',
      difficulty: 'medium',
      clue: 'Far up the valley people sit in camping chairs with their backs to the river. They are waiting for a mountain.',
      fact: 'Veslemannen, “the Little Man”, was a piece of mountain that was about to fall, for five years. The people below had to leave home 16 times, and 16 times it stayed up. In September 2019 it came down at last. Nobody was hurt.',
      more: `Instruments measured every move it made. When it sped up, usually after rain in late summer, a red alert went out and the families packed again. Reporters came, cameras were set up, and the Little Man thought better of it.

He finally let go on the evening of 5 September 2019: 54,000 cubic metres of rock. The neighbours watched from a safe distance, and some of them cried, mostly with relief.

He was only a small part of the big one, Mannen, “the Man”. That one is still up there, and still watched.`,
      source: 'https://link.springer.com/article/10.1007/s10346-020-01609-x',
    },
    gold: {
      name: 'The heaviest train in Norway',
      icon: '🪙',
      difficulty: 'hidden',
      clue: 'A tiny station hides under a horn of rock. In April 1940 a train stood here with very heavy boxes.',
      fact: 'When Germany attacked Norway in April 1940, the country’s gold, about 49 tonnes, was sent away by train. Bombs fell on Åndalsnes, so the train hid at this small station under the mountain, until ships and lorries could take the gold on.',
      more: `The first 200 boxes, about eight tonnes, left Åndalsnes on the British cruiser Galatea. On the night of 25 April about 24 lorries drove the rest to Molde, along roads that were bombed by day. From there it went north along the coast, partly on ordinary fishing boats, and in the end across the sea.

It was carried by hand many times, by soldiers, bank clerks and fishermen, in the middle of a war. When it was counted afterwards, there were about 300 coins missing out of 1,503 boxes and 39 barrels.

The town itself was badly damaged by the bombs, and much of it was built again after the war.`,
      source: 'https://snl.no/gulltransporten',
    },
    wedding: {
      name: 'The party that went on too long',
      icon: '👰',
      difficulty: 'hidden',
      clue: 'The stone needles on top of the great wall look stiff by day. Visit them after dark.',
      fact: 'The peaks above the Troll Wall are wedding guests. The [trolls](trolls) danced all night and forgot the time, the story goes, and when the sun came up the whole party turned to stone.',
      more: `You can still find them on the map: Brura, the Bride, and Brudgommen, the Groom, and next to them the bridesmaids. There is a Troll Couple, an Old Troll and a set of Troll Claws too.

All good trolls know that sunlight is dangerous. But the night is short up here in summer: around midsummer the sun is only gone for a few hours. A bad month for a troll wedding.`,
      source: 'https://www.fjordnorway.com/no/reiseinspirasjon/spor-etter-troll-i-more-og-romsdal',
    },
  },
  sights: {
    trollstigen: {
      name: 'Trollstigen, the troll’s ladder',
      icon: '🚌',
      fact: 'Eleven hairpin bends climb a mountainside, with a waterfall thundering down between them. It took eight years to build the road, and King Haakon opened it in 1936. When a bus meets a motorhome, somebody has to reverse.',
      more: `Each bend has a name, mostly after the men whose teams built it. One is called after Nikka, who cooked for them. There is a warning sign with a [troll](trolls) on it, and it may be the most photographed road sign in Norway.

In winter the road lies under metres of snow and is closed. It normally opens in May, when the snowploughs have dug their way through. The waterfall is called Stigfossen, and the road crosses it on a bridge built of stone.

The mountain does not always want visitors. In June 2024 the road was shut after rocks hit a car, and it stayed shut until July 2025. Work to secure the slope goes on, so look up whether it is open before you drive.`,
      source: 'https://en.wikipedia.org/wiki/Trollstigen',
      at: [1.85, -16, 3.6],
      size: [3.4, 5],
    },
    trollwall: {
      name: 'Trollveggen, the Troll Wall',
      icon: '🧗',
      fact: 'The tallest vertical rock face in Europe: about 1,100 metres from foot to top, and the top leans out almost 50 metres further than the foot. In 1965 two teams raced up it by different routes. The Norwegians won by one day.',
      more: `Many had said it could not be climbed at all. The four Norwegians and the three British climbers slept on ledges on the way, tied to the rock.

Later people came to go down instead. [BASE jumpers](base) threw themselves off the top with a parachute. After several deaths, and 11 rescues in three years, it was forbidden in 1986, and it still is.

From the valley you can look straight up at it. When the light is right, and somebody lends you binoculars, you may find a coloured dot that moves.`,
      source: 'https://en.wikipedia.org/wiki/Troll_Wall',
      at: [-3.7, -6.6, 7.6],
      size: [4.4, 1.8],
    },
    horn: {
      name: 'Romsdalshorn',
      icon: '🏔️',
      fact: 'This 1,550-metre horn was said to be impossible to climb. In 1881 the Danish climber Carl Hall got to the top, after six failed attempts, and found a big pile of stones. Two local men had been there for a bet, some 50 years earlier.',
      more: `They were Christen Smed and Hans Bjermeland, and it was around 1828. They told people about it, and few believed them. So the cairn stood up there for half a century, being right.

Climbing for fun was a new idea then, and most of those who did it were visitors with money. The farmers, who knew every ledge because their sheep did, were hired to show the way.

Many people climb the horn today. Nobody has done it more often than a tailor from the town.`,
      source: 'https://summitpost.org/romsdalshorn/617536',
      at: [-11.23, -3.27, 7.9],
      size: [2, 2],
    },
    gondola: {
      name: 'Romsdalsgondolen',
      icon: '🚠',
      fact: 'From the edge of the fjord a cable car goes to the top of Nesaksla, 708 metres up. Two cabins share the work: when one goes up, the other comes down. It opened in 2021, only nine months after the first lines were drawn.',
      more: `Everything for the station on the top was flown in by helicopter, in pieces of up to four tonnes.

The ride takes a few minutes and ends at a restaurant. It is called Eggen, “the ridge”, since that is what it stands on. The view goes over the town, the fjord and both valleys, and there is cake.

Those who would rather suffer can take the [sherpa](sherpas) stairs.`,
      source: 'https://www.tu.no/artikler/sjekk-attraksjonen-romsdalsgondolen-bygget-pa-rekordtid/512117',
      at: [4.4, 14.8, 3.6],
      size: [2.4, 1.6],
    },
    railway: {
      name: 'Raumabanen, the Rauma Line',
      icon: '🚆',
      fact: 'The railway from Dombås drops 655 metres to the sea on 114 kilometres, past the Troll Wall. In 2009 it played the way to Hogwarts in a Harry Potter film. In 2023 Tom Cruise fought on the roof of a moving train here.',
      more: `The film with the fight is Mission: Impossible – Dead Reckoning. The Harry Potter one is the Half-Blood Prince, where the snow outside the windows is from here.

The line opened in 1924. Further up the valley the slope is too steep for a train, so the track runs back and forth in a double loop to lose height. The highest bridge, Kylling, stands about 60 metres above the river. The name means “chicken”, and you may look down if you dare.

The journey takes an hour and 40 minutes. Tickets are checked inside the train.`,
      source: 'https://www.visitnorway.com/places-to-go/mission-impossible-locations',
      at: [-8.55, -1.6, 0.9],
      size: [1.6, 5],
    },
    ridge: {
      name: 'Romsdalseggen',
      icon: '🥾',
      fact: 'A footpath follows the edge of the mountain for ten kilometres, with a valley on each side. A bus takes you to the far end in the morning. Then the only way home is along the ridge, and there is a cold drink in town.',
      more: `It takes most people between five and eight hours. The highest point is 1,329 metres above the sea, and in the narrow places you need your hands as well as your feet.

You walk towards Åndalsnes, so the best view is in front of you all day: the Troll Wall, Romsdalshorn, the green river, and at last the roofs of the town. The season is short, from about the middle of June to the beginning of October. After that the snow has it to itself.`,
      source: 'https://www.fjordnorway.com/en/attractions/romsdalseggen',
      at: [-2.74, 11.3, 5.6],
      size: [2.6, 2.6],
    },
  },
  topics: {
    sherpas: {
      name: 'Sherpas',
      when: 'Stair builders from the Himalayas',
      text: 'A people from the mountains of Nepal, known all over the world as climbers. They are also very good at building steps of heavy stones, without machines. Since 2005 teams of them have come to Norway in summer to make paths that can stand many boots and much rain. There are sherpa stairs in many places in this area.',
      source: 'https://www.fjordnorway.com/en/inspiration/sherpa-stairways-in-norway',
    },
    gyro: {
      name: 'Gyrodactylus salaris',
      when: 'Half a millimetre of trouble',
      text: 'A worm so small that you can hardly see it. It sits on the skin of young salmon and eats, and the salmon of western Norway have no defence against it. It came to Norway in the 1970s. To get rid of it a whole river has to be treated with a poison that kills every fish in it. Then one starts again. It does no harm to people.',
      source: 'https://en.wikipedia.org/wiki/Gyrodactylus_salaris',
    },
    tindesenter: {
      name: 'Norsk Tindesenter',
      when: 'The Norwegian Mountaineering Centre, since 2016',
      text: 'The pointed tower by the fjord in Åndalsnes. It is covered in small metal diamonds, bronze below and more and more silver towards the top, like snow on a mountain. Inside are a museum about climbing in Norway and an indoor climbing wall that is 21 metres high. So on days with rain, and there are some, you can be frightened indoors.',
      source: 'https://fjordnorway.com/en/see-and-do/norsk-tindesenter',
    },
    base: {
      name: 'BASE jumping',
      when: 'Parachuting without an aeroplane',
      text: 'The letters stand for Building, Antenna, Span (a bridge) and Earth (a cliff): the things people jump from. There is much less time to open the parachute than from a plane, and a wall right behind you. It is one of the most dangerous sports there are. It is legal in many places in Norway, but not from the Troll Wall.',
      source: 'https://en.wikipedia.org/wiki/BASE_jumping',
    },
  },
})

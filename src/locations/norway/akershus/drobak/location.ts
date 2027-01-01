import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Drøbak',
  kind: 'area',
  tagline: 'A small wooden town by the narrowest part of the fjord. It is always Christmas in one of the shops.',
  coords: [59.66, 10.675],
  sights: {
    julehus: {
      name: 'The Christmas house',
      icon: '🎅',
      fact: 'This shop sells Christmas all year, in July as well. It could hardly be anywhere else: in 1989 the town council decided, without one vote against, that Norway’s Santa Claus was born in Drøbak until somebody proves otherwise. Nobody has.',
      more: `Eva and Willy Johansen opened the shop in 1988, in an old prayer house on the square. In Norway Santa is a relative of [the nisse](nisse), the small man in the barn, and there are several theories about his birthplace. One says it was under a flat stone in the woods just outside town.

People come on hot summer days, in shorts, and leave with tinsel. The cat of the house is said to be the only one in town that is tired of the music. We made up the cat.`,
      source: 'https://visitgreateroslo.com/en/drobak-and-oscarsborg/see-and-do/holidays/christmas-in-drobak/drobak-the-proven-home-of-santa-claus/',
    },
    oscarsborg: {
      name: 'Oscarsborg',
      icon: '🏰',
      fact: 'Every big ship to the capital has to pass this island, so it has been a fortress since 1855. It guarded the fjord until 2003. Now there is a hotel, a museum and good crab fishing, and anybody may land.',
      more: `The first guns stood here as early as the 1640s. The present fort got its name after a visit by King Oscar I, who was king of both Sweden and Norway. Later in the century, when the two were getting on less well, it was Swedish ships people had in mind, and the fort was given three great guns and a hidden battery for torpedoes.

For most of its life nothing happened. Soldiers polished, painted and waited. It was needed once, on [one night in April 1940](war).

A small ferry crosses from Drøbak in a few minutes.`,
      source: 'https://en.wikipedia.org/wiki/Oscarsborg_Fortress',
    },
    april: {
      name: 'The night of 9 April',
      icon: '🕯️',
      fact: 'Before dawn on 9 April 1940 the German cruiser Blücher came up the dark fjord to take Oslo. The old fortress had been told nothing, and fired. The ship sank. The king, the government and the gold in the bank had time to get away.',
      more: `The commander, Birger Eriksen, was 64 and close to retirement. His guns were from the 1890s, most of his soldiers had been in uniform for a week, and cooks had to help with the loading. Somebody asked if he really meant to fire. “Either I will be decorated or I will be court-martialled,” he said. “Fire!”

Two shells and two torpedoes hit. The torpedoes were forty years old.

Between 650 and 800 people on board are thought to have died. Many were young men who had not been told where they were going. Many who got ashore were given first aid by Norwegians. Oslo was taken later that day, but the country’s leaders were gone, and carried on from London. Eriksen was decorated.

The wreck lies a little further north, at 90 metres. It is protected, and has been left in peace.`,
      source: 'https://en.wikipedia.org/wiki/Battle_of_Dr%C3%B8bak_Sound',
    },
    kirke: {
      name: 'The church in the park',
      icon: '⛪',
      fact: 'One couple paid for the whole church, in 1776: Martha Zachariasdatter and Niels Carlsen, who owned timber and ships. It says over the door that it is for the use of ordinary people. The family did keep a private box, with a good view.',
      more: `In the 1700s little Drøbak lived by its sailing ships, and Carlsen was one of the country’s biggest shipowners. Timber went out to Holland and England. Most other things came in.

Churches usually have the altar in the east. Here there was no room for that on the slope, so it is in the west, and the tower and the door are at the other end.

The couple gave the town a hospital too. The church clock has only one hand. That was thought to be accurate enough.`,
      source: 'https://lokalhistoriewiki.no/wiki/Dr%C3%B8bak_kirke_og_kirkeg%C3%A5rd',
    },
    bath: {
      name: 'The baths',
      icon: '🏊',
      fact: 'Around 1900 the doctor could send you to Drøbak. It was a fashionable bathing resort, with warm baths, cold baths, and one side for men and one for women. The bathing goes on, now with a diving tower and no walls.',
      more: `Sea water was supposed to be good for nearly everything. You could have it warm in a tub or cold in the fjord, and if that did not help, there was mud. Painters followed the guests, and some of them stayed.

The old men’s bath in the park has been restored. On a warm day in July the water is around 20 degrees. The rest of the year there is a sauna next to it, and people who say that it is not cold.`,
      source: 'https://visitgreateroslo.com/en/drobak-and-oscarsborg/articles/beach-guide-to-drobak',
    },
  },
  secrets: {
    sign: {
      name: 'Slow down for Santa',
      icon: '🚸',
      difficulty: 'easy',
      clue: 'Most warning signs in Norway show an elk. The one by the harbour does not.',
      fact: 'In 1991 the town asked the road authority for a warning sign with a running nisse on it, sack and all. The answer was yes. There had, the office wrote, been a particularly strong increase in the number of nisser in Drøbak.',
      more: `The [nisse](nisse) is the small bearded man in a red cap who brings the presents. The sign went up in the summer of 1991, and was celebrated with a Christmas party on the square.

So far nobody has run into one.`,
      source: 'https://visitgreateroslo.com/en/drobak-and-oscarsborg/see-and-do/holidays/christmas-in-drobak/drobak-the-proven-home-of-santa-claus/',
    },
    letters: {
      name: 'Julenissen, 1440 Drøbak',
      icon: '✉️',
      difficulty: 'medium',
      clue: 'Next to the Christmas shop is a letterbox that seems to be rather full.',
      fact: 'In 1989, 16,000 letters to Santa Claus lay unanswered at the City Hall in Oslo. Drøbak took over. Since 1990 he has had his own post office here, approved by the postal service, with his own postmark.',
      more: `Letters come from all over the world. Many have no more address than “Santa Claus, Norway”, and still arrive.

In 2019 a museum was given the archive: more than two and a half tons of wishes. Somebody will write a very interesting history of toys one day.`,
      source: 'https://visitgreateroslo.com/en/drobak-and-oscarsborg/see-and-do/holidays/christmas-in-drobak/drobak-the-proven-home-of-santa-claus/',
    },
    wall: {
      name: 'A wall nobody can see',
      icon: '🧱',
      difficulty: 'hidden',
      clue: 'South-west of the fortress the sea looks wide open. The gull seems to be standing on it.',
      fact: 'A stone wall a kilometre and a half long lies hidden just under the water between the fortress and the western shore. It was built in the 1870s, so that big ships had to take the other side of the island, past the guns.',
      more: `It took five years, and the blocks weighed up to two tons each. When the money ran out, the wall was very nearly finished, and that turned out to be enough.

It is still there. A gap of 50 metres has been opened for small boats. The others look at the chart, or learn about it in another way.`,
      source: 'https://en.wikipedia.org/wiki/Oscarsborg_Fortress',
    },
    winter: {
      name: 'The port with no ice',
      icon: '🐴',
      difficulty: 'medium',
      clue: 'A horse with a sledge is waiting on the quay. Not much use in this weather.',
      fact: 'Before there were icebreakers, the fjord often froze solid between here and the capital. Ships stopped at Drøbak, where the water stays open, and everything went on by horse and sledge, over land and across the ice.',
      more: `So for a few months a year this little town was the port of the capital, with sailors, customs officers and horses in the streets, and inns for all of them.

The cold was good for business in another way too. From about 1850 to 1900 blocks of ice from the lakes nearby were shipped to England and the Continent, packed in sawdust. Somebody in London had Norwegian ice in a drink.`,
      source: 'https://verneforeningen.no/walks-around-drobak/',
    },
    lutefisk: {
      name: 'A fish that has had a bath',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'By the aquarium somebody is having dinner. It wobbles.',
      fact: 'Lutefisk is dried cod that has been soaked in water, then in lye, a strong alkali, and then in water again until it is safe to eat. It comes out like jelly. Norwegians love it before Christmas. Not all Norwegians.',
      more: `The treatment takes about two weeks. The lye makes the dry fish swell and turn almost see-through. Cook it a minute too long, and it runs away.

It is eaten with bacon, peas, potatoes and a great deal of company. People say that it tastes of very little, and then argue all evening about whether it should be served with mustard, syrup or [brown cheese](brunost).

Behind the diners is an aquarium with fish from the fjord. They have not been soaked in anything but the fjord.`,
      source: 'https://en.wikipedia.org/wiki/Lutefisk',
    },
  },
})

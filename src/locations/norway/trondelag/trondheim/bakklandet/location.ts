import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Bakklandet',
  kind: 'area',
  tagline: 'Little houses, big hill, and hardly a right angle in sight.',
  coords: [63.4290, 10.4055],
  pin: [6.6, 3.45, 0.3],
  secrets: {
    jack: {
      name: 'A slight lean',
      icon: '🏚️',
      difficulty: 'easy',
      clue: 'Two carpenters are looking at a yellow house with their heads on one side.',
      fact: 'Old wooden houses by the river often stand on timber, and when it rots or sinks, the house goes with it. The cure is old too: lift the building with jacks, mend what is underneath and let it down again. Slowly.',
      more: `Bakklandet lay outside the grand city plan of 1681, so nobody told it to be straight. Houses and lanes went up where there was room.

Across the river, the warehouses stand on wooden piles in the water. Carpenters in Trondheim have been jacking them up and giving them new legs since the 1980s, and in 2015 the city held a seminar about it. One of the talks was about what may go wrong. It starts with the jack slipping.`,
      source: 'https://www.trondheim.kommune.no/globalassets/10-bilder-og-filer/10-byutvikling/miljoenheten/byantikvaren/kurs-i-pelefundamentering-og-jekking/torgeir-moslet---a-kommunisere-med-konstruksjoner.pdf',
    },
    salmon: {
      name: 'The one that did not get away',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'Someone in a straw hat is standing in the river. He thinks he is the one doing the fishing.',
      fact: 'Wild salmon swim right through the middle of Trondheim, past the cafés, on their way up from the sea to spawn. In 1951 somebody landed one of more than 30 kilos in this river. That is as heavy as a ten-year-old child.',
      more: `The river is called Nidelva. Salmon can only swim about ten kilometres up before waterfalls stop them, so most of their river is city.

British gentlemen came to Norway to fish in the 1800s and were known as “salmon lords”. The season is in summer. The rules change from year to year, because there are fewer wild salmon than there used to be. Catches here have dropped a lot since 2001, so 1951 is safe for now.`,
      source: 'https://snl.no/Nidelva',
    },
    bike: {
      name: 'Some parts may come loose',
      icon: '🚲',
      difficulty: 'medium',
      clue: 'A student with a full basket is about to try the cobbles.',
      fact: 'The streets here were first paved between 1772 and 1780. The university has about 37,000 students in Trondheim, and many of them cycle. A route guide kindly warns that the old cobbles are awkward, and that you may want to get off. So may your eggs.',
      more: `Cobblestones made sense for horses: a hoof gets a grip in the gaps, and rain runs away between the stones. A thin bicycle tyre meets every one of them in person.

The street is almost free of cars, so cyclists still love it. They just tend to stop talking until they reach the asphalt.`,
      source: 'https://ut.no/turforslag/111067249/grnne-sykkelruter-hjerterunden-i-trondheim-sentrum',
    },
    stove: {
      name: 'No cooking in town',
      icon: '🍲',
      difficulty: 'medium',
      clue: 'There is a ship by the town quay with something good in the pot. A man with a bucket does not like it.',
      fact: 'After too many fires, a rule from 1689 said that no ship with an open flame could dock on the town side of the river. So crews who wanted a hot dinner went across to Bakklandet, and the wharves here grew.',
      more: `Trondheim had burned down in 1681. The city was made of wood, and a spark from a ship’s stove was all it took.

By 1776 there were 160 houses and 14 wharves on this side. Skippers who traded with northern Norway tied up here, along with fish and herring merchants, craftsmen and innkeepers. What was too dangerous for the city was good for business in the suburb.`,
      source: 'https://lokalhistoriewiki.no/wiki/Bakklandet_(Trondheim)',
    },
    linie: {
      name: 'Twice across the line',
      icon: '🌍',
      difficulty: 'medium',
      clue: 'An oak barrel on the quay has been further away than most people in this street.',
      fact: 'The story goes that a ship left Trondheim in 1805 with barrels of [aquavit](aquavit) to sell in the tropics. Nobody wanted it. It came home in 1807, and somebody took a sip: the long trip in oak had made it better. So they kept sending it.',
      more: `The ship was real. It was called Trondhjems Prøve, had belonged to the Lysholm family, and sailed to what is now Jakarta. But the papers only show that it came back to Copenhagen, and nobody wrote down that famous sip. What we do know is that Jørgen B. Lysholm tried sending barrels to Brazil and back, and began to sell the result in the 1840s.

The brand is called Linie, “line”, after the equator. The barrels are old sherry casks, and to this day they spend months at sea on cargo ships and must cross the equator twice before the bottles are filled. The rolling of the ship and the changing heat do the work. It may be the only drink that has to go to Australia to taste of Trondheim.`,
      source: 'https://snl.no/linjeakevitt',
    },
    alarm: {
      name: 'The loudest fire alarm in town',
      icon: '🔥',
      difficulty: 'medium',
      clue: 'After dark, one old cannon on the hill is still on duty. It is not waiting for soldiers.',
      fact: 'When the fortress was retired in 1816, some of its cannons kept working as a fire alarm. If the watch saw flames in the wooden city, they fired, and everybody got out of bed with a bucket.',
      more: `It was not an idle worry. Trondheim has burned many times, and after the great fire of 1681 the streets across the river were made extra wide to stop the flames from jumping.

Bakklandet kept its narrow lanes. Here you simply had to know your neighbours, and hope they were quick.`,
      source: 'https://lokalhistoriewiki.no/wiki/Kristiansten_festning',
    },
    march: {
      name: 'The long way home',
      icon: '🕯️',
      difficulty: 'hidden',
      clue: 'Behind the wooden houses it is snowing on one single stone, and nowhere else. Stop there for a moment.',
      fact: 'In January 1719 a starving Swedish army left Trondheim’s region and tried to walk home across the mountains. A snowstorm caught them. Of some 6,000 men, around 3,000 died up there, and many more did not live long.',
      more: `The army had been sent to take Trondheim, and many of the soldiers came from Finland, which was then part of Sweden. In the south of Norway their king, [Charles XII](charles), was shot. The war was as good as over. General Armfeldt turned for home.

They had thin clothes and little food. On the first evening the storm came. The men burned their sledges and the wooden stocks of their guns to keep warm, and about 200 froze to death that night. The storm went on.

The mountains are at Tydal, some 100 kilometres from here. There are memorials along the route on both sides of the border, and people in both countries still remember them. You cannot see those mountains from Bakklandet, so we borrowed one for a moment.`,
      source: 'https://lokalhistoriewiki.no/wiki/Karolinernes_dødsmarsj',
    },
  },
  sights: {
    church: {
      name: 'Bakke church',
      icon: '⛪',
      fact: 'Bakke church, from 1715, was the only building left standing when Bakklandet burned in the war of 1718. It then survived a road in 1939: the whole church was jacked up and moved a few metres to the side.',
      more: `The new church was three years old when the Swedish army came. Everything around it was burned, 77 homes in all. The Swedes often get the blame, but it was the city’s own defenders who did it, so that the enemy would have nowhere to hide.

Some two hundred years later the road past the church was full of lorries, and there was talk of pulling it down. Moving it was a kinder idea. It opened again in 1941. The preacher only had to walk a little further.`,
      source: 'https://snl.no/Bakke_kirke_-_Trondheim',
    },
    skyds: {
      name: 'Baklandet Skydsstation',
      icon: '🧇',
      fact: 'A café in a house from the 1700s. They say farmers used to rest their horses here to avoid paying the toll on the bridge into town. Today people come for waffles, herring and a list of more than 350 kinds of [aquavit](aquavit).',
      more: `A “skydsstation” was a [coaching inn](coach). Nobody has found papers to prove that this ever was one, which does not stop anybody from calling it that. We do know that hats were made here from the 1860s, that milk was sold here from 1896 to 1944, and that the café opened in the 1990s.

Inside it looks like the living room of somebody’s grandmother, if she had an unusually well-stocked cupboard. Try the fish soup, or [bacalao](bacalao) if it is on the menu.`,
      source: 'https://www.skydsstation.no/',
      at: [10.25, 6.1, 2.05],
      size: [2.1, 1.5],
    },
    fort: {
      name: 'Kristiansten fortress',
      icon: '🏰',
      fact: 'The white tower was built in the 1680s so that no enemy could put cannons on the hill and fire down on the city. In 1718 a Swedish army came, looked at the 76 guns up here, and decided against it.',
      more: `The Swedes had held the hill before, in 1658, and nobody in Trondheim wanted a repeat. The same general who drew the city’s wide streets after the fire of 1681 planned the fortress too. Its walls form points like a star, so that attackers could be seen, and shot at, from two sides at once.

In November 1718 General Armfeldt arrived with a hungry army and no heavy guns. In the city stood almost 7,000 defenders, 1,000 of them up here. He waited for a while, crossed the river further up, and never attacked. What happened to his soldiers afterwards is a sad story: look for the stone where it is always snowing.

Look across the river from the tower. It stands exactly in line with the nave of the cathedral, 700 metres away.`,
      source: 'https://lokalhistoriewiki.no/wiki/Kristiansten_festning',
      at: [11.9, -3.6, 6.7],
      size: [2.6, 3.2],
    },
    memorial: {
      name: 'The names on the plaque',
      icon: '🌹',
      fact: '[During the war](war) the occupiers used the fortress as a place of execution. About 30 Norwegians were shot here, most of them from the resistance. There is a plaque in their memory, and a small chapel inside the walls.',
      more: `Others died here too: an unknown number of prisoners from other countries, whose names we do not have.

The chapel is one of the fortress’s old vaulted rooms, and was made into a place of remembrance in 1997. On most days the fortress is a park, with picnics in summer and sledges in winter. That was rather the point.`,
      source: 'https://lokalhistoriewiki.no/wiki/Kristiansten_festning',
      at: [9.6, -4.55, 5.1],
      size: [1.3, 1.2],
    },
    brygger: {
      name: 'The wharves from behind',
      icon: '🪝',
      fact: 'From the street they look like ordinary houses. From the river you see the legs, and the hatches where goods were hoisted in. Most of the wharves on Bakklandet are now homes. Moving in by hoist is optional.',
      more: `Merchants called them “sjøboder”, sea stores. The boat came in underneath, the goods went up on a rope, and the customer walked in from the street on the other side. Gravity was only a problem at one end.

When a new bridge opened further down in 1887, the trade slowly moved away, and Bakklandet became one of the poorer parts of town. From the late 1970s people began to repair the houses. Now a room with a river underneath costs rather more than a sack of flour.`,
      source: 'https://snl.no/Bryggene_i_Trondheim',
      at: [-4, 3.85, 2.8],
      size: [3.4, 1.8],
    },
    dock: {
      name: 'Solsiden, the sunny side',
      icon: '🏗️',
      fact: 'Ships were built next door to Bakklandet from the 1870s until 1983. The old dry dock is still there. It can be emptied for concerts, filled again, and in winter it becomes an ice rink.',
      more: `The shipyard was called Trondhjems mekaniske Værksted, TMV for short, and was once the largest employer in the city. A dry dock works like a bathtub in reverse: let the ship float in, shut the gate, pull the plug, and you can walk around under the hull with a paintbrush.

In 2000 a shopping centre opened in the old halls, followed by flats and a long row of restaurants. The name means “the sunny side”. One of the cranes was kept, because a harbour without a crane looks undressed.`,
      source: 'https://lokalhistoriewiki.no/wiki/Nedre_Elvehavn_(Trondheim)',
      at: [-12.2, -5.7, 1.1],
      size: [2.6, 2.9],
    },
  },
  topics: {
    aquavit: {
      name: 'Aquavit',
      when: 'Spirit with caraway, since about 1531',
      text: 'A strong spirit flavoured with caraway or dill. In Norway it is usually made from potatoes, and belongs with herring and heavy Christmas dinners. The oldest letter that mentions it here is from 1531, when the governor in Bergen sent a bottle to the archbishop in Trondheim as a cure for nearly every illness. The name comes from the Latin aqua vitae, “water of life”. Doctors have since changed their minds.',
      source: 'https://snl.no/akevitt',
    },
    bacalao: {
      name: 'Bacalao and klippfisk',
      when: 'Norwegian cod, Spanish idea',
      text: 'Klippfisk, “cliff fish”, is cod that is salted and then dried, in the old days on bare rocks by the sea. Women and children did much of that work: out with the fish every morning, into covered stacks every night. Ships took it to Spain, Portugal and Brazil. In the 1800s a Spanish recipe with tomato came back to Kristiansund, and Norwegians have called it bacalao ever since. The word is simply Spanish for cod.',
      source: 'https://lokalhistoriewiki.no/wiki/Bacalao',
    },
    coach: {
      name: 'Coaching inns',
      when: 'How people crossed Norway before trains',
      text: 'Until there were railways and buses, you crossed Norway with borrowed horses. Farmers along the main roads had a duty to drive travellers to the next stop. At a “skydsstation” you could change horses, eat and sleep. A “skyssgutt”, a boy or farmhand, came along to bring the horse and cart home again. The law about it was not dropped until 1951.',
      source: 'https://snl.no/skysstasjon',
    },
    charles: {
      name: 'Charles XII of Sweden',
      when: 'King and soldier, 1682–1718',
      text: 'He became king at 15 and was at war for most of his life. In 1718 he attacked Norway for the second time, and on a dark evening he was shot in the head while looking over a trench at the fortress in Halden. For three hundred years people argued about whether the bullet came from the Norwegians or from one of his own men. In 2022 Finnish researchers fired test shots, and put their money on the Norwegians.',
      source: 'https://sciencenorway.no/forensics-history-war/a-mystery-solved-who-killed-the-swedish-king-charles-xii/2142747',
    },
  },
})

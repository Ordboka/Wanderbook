import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Sagene',
  kind: 'area',
  tagline: 'Named after its saws. The river did the work, then the factory girls did.',
  coords: [59.9376, 10.7545],
  pin: [0.4, -5, 0.35],
  secrets: {
    saw: {
      name: 'It is in the name',
      icon: '🪵',
      difficulty: 'easy',
      clue: 'A big wheel by the river has not forgotten its first job.',
      fact: 'Sagene means “the saws”. Water-driven sawmills were built along the Akerselva from the 1500s, long before the textile factories came.',
      more: `A water-powered saw could do the work of many men with axes, and Norway had both forests and waterfalls. Planks became one of the country’s biggest exports. After the Great Fire of London in 1666 much of the city was rebuilt with Norwegian timber, and people said the Norwegians had warmed themselves well at the fire.`,
      source: 'https://en.wikipedia.org/wiki/Sagene',
    },
    hens: {
      name: 'Hønse-Lovisa’s house',
      icon: '🐔',
      difficulty: 'easy',
      clue: 'The little red house by the waterfall clucks.',
      fact: 'The red house by the falls was built for the master of a sawmill. It is named after Hønse-Lovisa, “Hen Lovisa”, a character in a play by [Oskar Braaten](braaten), who took care of the factory girls and their children. Today it is a café and culture house.',
      source: 'https://lokalhistoriewiki.no/H%C3%B8nse-Lovisas_hus',
    },
    girls: {
      name: 'Shoulder to shoulder',
      icon: '👭',
      difficulty: 'medium',
      clue: 'Four friends have been waiting on the bridge since 1986. Their shift is about to end.',
      fact: 'Beierbrua was “the factory girls’ bridge”, crossed by hundreds of young women on their way to the spinning mills. Ellen Jacobsen’s sculpture “Shoulder to shoulder” has stood there since 1986.',
      more: `They were often as young as 14 or 15, and came from the countryside. The day was ten to twelve hours long, in noise, heat and dust, and they earned about half of what the men did. But they had their own money, and each other.

They had a reputation for talking loudly and laughing a lot. In the mill nobody could hear anything else.`,
      source: 'https://snl.no/Beierbrua',
    },
    salmon: {
      name: 'Back in town',
      icon: '🐟',
      difficulty: 'medium',
      clue: 'Watch the pool below the falls. Somebody is trying to get upstairs.',
      fact: 'The Akerselva was once so polluted by factories that it was almost dead. Now it is clean enough for salmon and sea trout to swim up into the city to spawn.',
      more: `Salmon are born in rivers, grow up in the ocean, and years later find their way back to the same river by its smell. When they returned to the Akerselva, it was the best proof that the cleaning had worked.

In 2011 there was a setback, when chlorine leaked from a waterworks and killed nearly all fish in the lower part. The salmon were back by 2015. On their own they get as far as the falls at Grünerløkka, a little downstream, where they meet a wall of water.`,
      source: 'https://en.wikipedia.org/wiki/Akerselva',
    },
    torches: {
      name: 'Along the river by torchlight',
      icon: '🔥',
      difficulty: 'hidden',
      clue: 'Someone is standing on the river path after dark with a single flame. Ask for a light.',
      fact: 'On an evening near the autumn equinox the street lights along the [Akerselva](akerselva) are switched off, and tens of thousands of people walk the river by the light of more than 4,500 torches.',
      source: 'https://www.elvelangs.no/',
    },
    soap: {
      name: 'By-product: cleanliness',
      icon: '🧼',
      difficulty: 'easy',
      clue: 'Bubbles are drifting over the rooftops near the river. A sooty cat is standing much too close.',
      fact: 'Lilleborg began as a cloth factory here in 1812, then pressed oil for lamps. Soap can be made from oil too, so in 1842 it opened a soap works on the side. The side business won: Lilleborg became one of the best-known soap makers in Norway.',
      more: `Soap is made by boiling fat or oil with a strong alkali, such as lye made from ashes. The two turn into something that holds on to grease with one end and to water with the other, so the dirt leaves with the rinse.

Before soap, the owners had also tried vinegar, starch, bone meal and wallpaper. The old factory site by the river became part of a housing area around the year 2000.`,
      source: 'https://lokalhistoriewiki.no/wiki/Lilleborg_fabrikker',
    },
    paper: {
      name: 'Yesterday’s trousers',
      icon: '📰',
      difficulty: 'medium',
      clue: 'Somebody in spotted long johns is waiting for their trousers to dry. Next door they are short of rags.',
      fact: 'Norway’s first paper mill, Bentse Brug, started making paper by this river in 1696. The raw material was rags: worn-out linen and cotton, pounded to a pulp and dried into sheets.',
      more: `Ole Bentsen got the idea on a trip to the Netherlands, and the king gave him the sole right to make paper in Norway for 15 years. His partner Gerhard Treschow ended up with the mill.

Paper needed so many rags that they became hard to find. In the 1850s the mill began mixing in wood, ground to a pulp by the power of the river. It was among the first in Norway to do so, in a country with rather more trees than old shirts. By the 1880s it made nothing but newsprint. It closed in 1898.`,
      source: 'https://lokalhistoriewiki.no/wiki/Bentse_Brug',
    },
    garden: {
      name: 'A garden from a magazine',
      icon: '🌻',
      difficulty: 'medium',
      clue: 'Someone has left a very large magazine on the grass. It is worth opening.',
      fact: 'In 1912 the head of Hjemmet, “The Home”, a weekly magazine, rented farmland at Bjølsen and had it divided into small gardens for city people. The city took over in 1920. About 100 plots are still there, with little cabins to match.',
      more: `This is a kolonihage, an allotment garden: you rent the soil from the city and own the cabin on it. The idea was that families in cramped flats should have fresh air, potatoes and somewhere to sit.

The waiting lists in Oslo are long, and you must live in the city to join. Children of the 1980s may recognise this one: outdoor scenes for the TV series Portveien 2 were filmed here.`,
      source: 'https://lokalhistoriewiki.no/wiki/Hjemmets_kolonihager',
    },
    bull: {
      name: 'The Torshov bull',
      icon: '🐂',
      difficulty: 'medium',
      clue: 'He has stood still in the middle of a square since 1929, while red buses drive around him all day. Surely he wants to join in.',
      fact: 'The bull fountain, Oksefontenen, has been the heart of Torshov since 1929. It stands on Hegermanns plass, an eight-sided square in the middle of the homes the city built here. The sculptor, Asbjørg Borgfelt, was still in her twenties. Bus 20 drives right around him.',
      more: `Around 1920 there were far too few homes in the city, so it built its own: 1,762 flats at Torshov, meant for about 7,000 people. The architect, Harald Hals, laid them out around green courtyards and open squares. The square with the fountain and the bull holds it all together.

Borgfelt won the competition for the fountain in 1926.

The red number 20 crosses the city between Skøyen and Galgeberg. From the bull it goes on over the river to Sagene church.`,
      source: 'https://snl.no/Torshovkomplekset',
    },
    syver: {
      name: 'Two hundred kiosks ago',
      icon: '🌭',
      difficulty: 'easy',
      clue: 'There is a queue at the little kiosk in the south-west. The shortest customer has no money, but a plan.',
      fact: 'Syverkiosken is one of the last of its kind. Around 200 little kiosks like this sold hot dogs, “pølser”, in Oslo in the 1950s to 70s. This one measures about 12 square metres, and is in a photo from as early as 1936.',
      more: `The name comes from Asbjørn and Ellen Syversen, who ran it for about 30 years. Several dozen kiosks were still around in the 1980s, but one after another they have closed.

This one has its own sausages, made to the owner’s recipe. It is even in a song: Lillebjørn Nilsen, one of Oslo’s best-loved singers, mentions it in “Alexander Kiellands plass” from 1985.`,
      source: 'https://lokalhistoriewiki.no/wiki/Syverkiosken',
    },
  },
  sights: {
    mill: {
      name: 'The mills',
      icon: '🏭',
      fact: 'Norway’s industrial revolution began here. In the 1840s and 50s spinning and weaving mills rose along the falls, one above the other.',
      more: `Cotton came in by the bale and left as cloth: blue cloth, dress material, calico, even fabric for roller blinds. The machines came from England, and so did many of the engineers. Halvor Schou built Hjula, one of the biggest weaving mills, in 1855, right by the waterfall that powered it. By the 1880s it was the country’s largest textile company, with about 800 employees. Many were women on low wages.

The last mills closed after the [Second World War](war), when cloth could be made more cheaply elsewhere. The buildings are now offices, studios and flats.`,
      source: 'https://en.wikipedia.org/wiki/Hjula_V%C3%A6verier',
      at: [-6.45, 2.8, 4.1],
      size: [3.4, 2.2],
    },
    church: {
      name: 'Sagene church',
      icon: '⛪',
      fact: 'A red-brick church from 1891, nicknamed “the cathedral of the north side”. It was opened the day before Christmas Eve, and its German organ is as old as the church.',
      more: `Factory work had filled the fields around here with people, and they needed a church with about 800 seats. The architect Christian Fürst built it in neo-Gothic style, with pointed arches that look back to the Middle Ages. A big church in a poor area also had a message: people were moving to the city, and the church did not want to lose them.

The organ was made by Albert Hollenbach from Neuruppin, near Berlin. In the days before electric blowers, an organ needed somebody to pump air into it all through the service. If that person dozed off, so did the music.`,
      source: 'https://lokalhistoriewiki.no/wiki/Sagene_kirke',
      at: [-7.51, -8.22, 6.1],
      size: [2.9, 2.5],
    },
    falls: {
      name: 'The waterfall',
      icon: '💧',
      fact: 'No waterfall, no Sagene. The [Akerselva](akerselva) drops over a string of falls here, and every one of them was put to work. Below the dye works the water changed colour with the cloth of the day.',
      more: `At first the water turned big wooden wheels. Later it drove turbines, and long leather belts carried the power through the factory to hundreds of machines. When the river ran low in a dry summer, everybody had to stop and wait for rain.

At the Hjula mill the river ran right through the building where the cloth was dyed, and came out in whatever colour they were using. It made a cheerful sight and a sick river. Today the water is much cleaner, and the ducks keep their own colour.`,
      source: 'https://no.wikipedia.org/wiki/Hjula_V%C3%A6verier',
      at: [-3.4, 6.2, 2],
      size: [2.4, 1.2],
    },
    park: {
      name: 'Torshovparken',
      icon: '🎺',
      fact: 'When the city built homes for thousands of people at Torshov, it kept the top of the hill for everybody. The park opened in 1931 with a music pavilion, wide lawns and a view over the city and the fjord.',
      more: `The blocks with the big courtyards below the park are from 1917 to 1925: 1,762 flats, most of them with one or two rooms, and light, air and greenery just outside. They were grey when they were new. The colours came later.

In summer there are concerts up here, often by school bands. Nearly every Norwegian neighbourhood has one: children in uniform who practise all winter, and march through the streets on the national day, [17 May](may17). When the snow comes, the lawns are for sledging.`,
      source: 'https://lokalhistoriewiki.no/wiki/Torshovparken',
      at: [11.2, -4, 4.5],
      size: [5.4, 5],
    },
    soria: {
      name: 'Soria Moria',
      icon: '🏰',
      fact: 'Soria Moria is a golden castle far, far away in a Norwegian fairy tale. In 1928 the people of Torshov got their own: a cinema with about a thousand seats, opened on the day after Christmas Day.',
      more: `A local factory owner, Wilhelm Arnt Blystad, paid for it. His workers made gloves and leather jackets. It was built to look like a temple, because ordinary people deserved one too. For children the film show was the high point of the week, and the library in the same building lent them thousands of books in the Christmas holidays.

Today it is a stage for theatre and for concerts with music from all over the world. In the fairy tale a poor boy, Halvor, has to defeat trolls to find the castle. Here you can take the tram.`,
      source: 'https://lokalhistoriewiki.no/wiki/Soria_Moria_(Torshov)',
      at: [3.7, -4.1, 3.4],
      size: [2.2, 2.2],
    },
    flour: {
      name: 'Bjølsen flour mill',
      icon: '🌾',
      fact: 'The cotton mills are quiet, but this one still grinds. It started in 1884 with a new idea from Hungary: steel rollers instead of millstones. By 1896 it was the biggest rye mill in Norway.',
      more: `Millstones crush the whole grain in one go. Rollers open it little by little, so the white middle can be sifted from the brown shell. That is how you get fine, pale flour, and lots of it.

Grain comes in, and flour, oats and mixes go out. The silo is almost 38 metres tall, and in 1938 it was one of the highest buildings in Oslo.

Some of it ends up as waffles. The Norwegian kind is soft, shaped like five hearts in a ring, and eaten with jam and sour cream, or with [brown cheese](brunost). You find them at football matches, school fairs and on ferries.`,
      source: 'https://www.lokalhistoriewiki.no/wiki/Bjølsen_Valsemølle',
      at: [7.2, -10.1, 4.6],
      size: [3, 2],
    },
  },
  topics: {
    braaten: {
      name: 'Oskar Braaten',
      when: 'Writer, 1881–1939',
      text: 'Braaten grew up here in Sagene with a mother who raised her children alone, and wrote novels and plays about the people he knew: young women at the mills, and children who had to manage by themselves. Hardly anybody had put such people in a book before, and the plays are still performed.',
      source: 'https://lokalhistoriewiki.no/wiki/Oskar_Braaten',
    },
  },
})

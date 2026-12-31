import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Malmö',
  kind: 'city',
  tagline: 'Sweden’s third city, flat, windy and full of bicycles. From the beach you can see Denmark.',
  coords: [55.605, 13.0],
  sights: {
    torso: {
      name: 'Turning Torso',
      icon: '🌀',
      fact: 'A tower with 147 flats, 190 metres tall, that turns 90 degrees on its way up. It began as a marble sculpture of a twisting body. In 1999 the head of a housing association saw it in a brochure, and went to ask the sculptor for one to live in.',
      more: `The sculptor was Santiago Calatrava from Spain, who is an architect and an engineer as well. The sculpture is called Twisting Torso: white cubes stacked round a spine, each turned a little further than the one below. The tower does exactly the same with nine blocks of five storeys. Every floor has five sides, and the top one looks out a quarter of a turn away from the ground floor.

The brochure was not even about houses. Calatrava had entered the competition for the bridge to Denmark, and it was meant to show what else he could do. Somebody else got the bridge.

It opened in August 2005, where ships had been built until not long before. For 17 years it was the tallest building in the Nordic countries. People in Malmö mostly use it to find the way home.`,
      source: 'https://en.wikipedia.org/wiki/Turning_Torso',
    },
    castle: {
      name: 'Malmöhus and its guest',
      icon: '🏰',
      fact: 'A red castle with a moat, built for the kings of Denmark, who owned this side of the water too. Its best-known guest was the Earl of Bothwell, husband of Mary, Queen of Scots. He came in velvet, was given a large vaulted room, and could not leave.',
      more: `Bothwell had fled from Scotland by ship in 1567, and was stopped on the coast of Norway without the right papers. They took him to Bergen. As luck would have it, a woman lived there whom he had once promised to marry. She went to court.

He was sent on to King Frederik II, who saw at once what he had: something to trade with. Scotland wanted the earl back, again and again, to put him on trial. The king hoped to get Orkney and Shetland for him, and always said no.

By 1573 it was clear that Mary would never be queen again, and nobody would give anything for her husband any more. He was moved to a much harder prison, Dragsholm in Denmark, and died there in 1578.

In the 1800s the castle was a real prison. Since 1937 it has been a museum, and everybody can leave.`,
      source: 'https://maryqueenofscots.net/?p=735',
    },
    bridge: {
      name: 'The Öresund Bridge',
      icon: '🌉',
      fact: 'Sixteen kilometres to Denmark, with cars on top and trains below. After eight of them the bridge lands on an island made for it, and dives into a tunnel. A bridge all the way would have been in the way of the planes to Copenhagen, and of ships.',
      more: `The tunnel is four kilometres long, and so is the island. There was an island called Saltholm, “salt island”, next to it already. So the new one was named Peberholm: “pepper island”.

Nobody may live there, and hardly anybody may visit. It was left bare on purpose, to see what would come by itself. Seeds arrived with the wind and the birds. In 2007 biologists counted 454 kinds of plants. Rare green toads are thought to have swum over from Saltholm. Hares came across the ice. One kind of spider seems to have taken the train.

The bridge opened on 1 July 2000. The tallest towers stand 204 metres above the sea.`,
      source: 'https://en.wikipedia.org/wiki/Peberholm',
    },
    kallis: {
      name: 'The bath house that moved',
      icon: '🧖',
      fact: 'A bath house on poles in the sea, with hot saunas and cold stairs: men on one side, women on the other, all year round. It was built in the harbour in 1867. In 1898 it was in the way there, so the whole house moved here, to the beach.',
      more: `It was the idea of a man who made walking sticks. Four years later, at Christmas 1902, a hurricane smashed the bath house. A shipowner helped to pay for it to be built again, on the same spot.

Officially it is Ribersborgs kallbadhus. Older people say Kallbadhuset, younger ones say Kallis, from “kall”, which is cold. The beach is Ribban. People in Malmö are fond of their city but not of long words.

Swimsuits stay at home. In 1914, when Malmö held a great exhibition, there were swimming races and water polo here too. History does not say what they wore.`,
      source: 'https://sv.wikipedia.org/wiki/Ribersborgs_kallbadhus',
    },
  },
  secrets: {
    statue: {
      name: 'A stone of the right size',
      icon: '🪨',
      difficulty: 'easy',
      clue: 'On the market square in the south some people have been carrying the same thing since 1931. Nobody has offered to help.',
      fact: 'On Möllevångstorget a group of people in bronze lift a huge granite block with the skyline of Malmö on it. The first block was too small. The sculptor ordered a bigger one, which was far too big, so he had to carve it down until it was just right.',
      more: `The statue is called Arbetets ära, “the honour of work”, and Axel Ebbe made it in 1929, when this was a district of factories. On the stone you can count the chimneys.

It was not easy to decide where such a thing should stand. So somebody built a copy in wood, put it on wheels, and pushed it around the square until everybody agreed.

The square, which people call Möllan, has a market with fruit and vegetables, and more places to eat than anybody can count. It is a good spot for [falafel](falafel), the dish of the city.`,
      source: 'https://sv.wikipedia.org/wiki/Arbetets_%C3%A4ra',
    },
    crane: {
      name: 'The tears of Malmö',
      icon: '🏗️',
      difficulty: 'medium',
      clue: 'By the sea, not far from the twisted tower, a man on a bench is looking up at something that is no longer there.',
      fact: 'For 28 years one of the largest cranes in the world stood here, 140 metres tall. It built some 75 ships. Then the shipyard was gone, and a yard in Korea bought it for one dollar. There they call it “the tears of Malmö”, for people wept when it left.',
      more: `The crane was finished in 1974 for the Kockums shipyard. It ran on rails 710 metres long and could lift 1,500 tonnes, and most of what it lifted became oil tankers. You could see it from all over the city.

Orders stopped coming. The last ships were built in the 1980s, and the last thing the crane did here, in 1997, was to lift parts of the bridge to Denmark. A yard in Copenhagen had bought it, but went bankrupt before it could be fetched. In 2002 it was taken apart and shipped to Ulsan.

There it was painted red and went to work again. One dollar was a price for show, of course. Taking it down and sailing it round the world cost a good deal more.`,
      source: 'https://sv.wikipedia.org/wiki/Kockumskranen',
    },
    mice: {
      name: 'Open for mice',
      icon: '🧀',
      difficulty: 'hidden',
      clue: 'In a street north of the market square there is a restaurant that you can only visit on your knees.',
      fact: 'One morning in December 2016 two tiny places had opened at the foot of a wall in Bergsgatan: a restaurant, Il Topolino, and a shop with nuts. Both were for mice, with menus and lamps. For eight years nobody knew who had built them.',
      more: `Noix de Vie, the shop, means “nuts of life”. More followed, always overnight: a funfair, a barber, a pharmacy, a record shop, a detective agency with a case to solve. They were signed AnonyMouse, and they turned up in other towns and other countries too.

In February 2025 the two artists behind it said who they were, and that it was over. They had begun with a plan to paste mice into photographs. Then they thought of what they would have loved to find themselves when they were small.

This one is open again, only here.`,
      source: 'https://en.wikipedia.org/wiki/Anonymouse_(collective)',
    },
    court: {
      name: 'A pitch made of shoes',
      icon: '👟',
      difficulty: 'medium',
      clue: 'Between tall blocks of flats in the south-east there is a small football pitch. The ground has played before.',
      fact: 'Zlatan Ibrahimović learnt to play football in this yard in Rosengård. In 2007, when he was a star, he gave it a new pitch, made of old sports shoes. At the gate it says: “Here is my heart. Here is my history. Here is my game. Take it further.”',
      more: `[Zlatan](zlatan), as everybody calls him, grew up among these blocks as the child of parents from Bosnia and Croatia. There was a yard, there were bigger boys, and whoever wanted to keep the ball had to do something with it that nobody expected.

The pitch is small, for five against five, and it is lit after dark. At the edge his footprint is pressed into a star in the ground. Most who come here put a foot in it. It is too big for nearly all of them, so far.`,
      source: 'https://en.wikipedia.org/wiki/Zlatan_Court',
    },
  },
  topics: {
    falafel: {
      name: 'Falafel',
      when: 'What Malmö eats',
      text: 'Balls of ground chickpeas and herbs, fried and rolled up in flat bread with salad and sauce. People who had left Lebanon and Israel brought it here in the 1980s. It was cheap, times were hard, and Malmö fell in love with it. Everybody knows where the best one is, and no two agree.',
      source: 'https://www.thelocal.com/20181025/introducing-malm-lunch-exploring-swedens-international-food-capital',
    },
    zlatan: {
      name: 'Zlatan Ibrahimović',
      when: 'Footballer, born 1981',
      text: 'He began in small clubs in Malmö and went on to the biggest ones in Europe. He is tall, and scored with kicks that look more like taekwondo, which he had also learnt. The best known came in 2012, against England: a bicycle kick from more than 30 metres away.',
      source: 'https://en.wikipedia.org/wiki/Zlatan_Ibrahimovi%C4%87',
    },
  },
})

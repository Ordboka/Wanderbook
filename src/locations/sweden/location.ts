import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Sweden',
  kind: 'country',
  within: 'europe',
  code: 'SE',
  tagline: 'Red cottages, more lakes than anybody has time for, and a good deal of forest in between. Pick a county in colour: the pale ones are waiting for their turn.',
  coords: [62.2, 15.2],
  secrets: {
    dagenh: {
      name: 'Everybody change sides',
      icon: '↔️',
      difficulty: 'easy',
      clue: 'On a quiet road in the south of Dalarna, the traffic cannot quite make up its mind.',
      fact: 'Swedes drove on the left until Sunday 3 September 1967. At ten to five that morning every vehicle on the road had to stop, move carefully to the right-hand side, and wait. At five o’clock they were allowed to go on.',
      more: `The day is called Dagen H, H for “höger”, right. The neighbours already drove on the right, and more than nine in ten Swedish cars were built for it, with the wheel on the left. But people had been asked in 1955, and 83 per cent had said no.

So the government spent four years getting them used to it. The H was printed on milk cartons and underwear, drivers were given gloves in two colours to tell their hands apart, and television held a contest for the best song. The winner was “Håll dig till höger, Svensson”: keep to the right, Svensson.

It went well. Everybody drove so carefully that there were fewer accidents than usual for a while.`,
      source: 'https://en.wikipedia.org/wiki/Dagen_H',
    },
    number: {
      name: 'Call a Swede',
      icon: '☎️',
      difficulty: 'medium',
      clue: 'A telephone is ringing in the forest north-west of Siljan. Any Swede will do.',
      fact: 'In 2016 Sweden got a telephone number of its own. Whoever rang it was put through to an ordinary Swede, picked at random, to talk about whatever they liked. Nearly 200,000 calls came in.',
      more: `“You are calling Sweden,” a voice said. “You will soon be connected to a random Swede somewhere in Sweden.” Anybody in the country could sign up to answer, and nobody told them what to say.

The tourist association thought of it, to mark 250 years since Sweden stopped censoring the press. Most of the calls came from the United States, Turkey and Britain.`,
      source: 'https://en.wikipedia.org/wiki/The_Swedish_Number',
    },
  },
  topics: {
    vasa: {
      name: 'Gustav Vasa',
      when: 'King of Sweden, 1523–1560',
      text: 'A young nobleman who escaped from captivity in Denmark, raised an army among the farmers of Dalarna, and threw the Danish king out of Sweden. He was elected king on 6 June 1523, and that date is now Sweden’s national day.',
      source: 'https://en.wikipedia.org/wiki/Gustav_Vasa',
    },
  },
})

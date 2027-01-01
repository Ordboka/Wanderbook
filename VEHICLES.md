# Trains, trams, buses and boats

What runs in each part of the map, in the colours it has in real life. Changed in December 2026.
The colours and shapes live in one file, [src/locations/norway/vehicles.ts](src/locations/norway/vehicles.ts). Change a colour there and it changes in every scene that uses it.
Shapes are approximate: right kind of front, window band, stripes, number of cabs and deck layout, not exact models.

## Changes

### Trains
| Where | Before | Now |
|---|---|---|
| Oslo (overview, Bjørvika, Grønland, Ekeberg), Akershus, Drammen, Kongsberg, Vestfold, Gjøvik (Mjøsa page), the Skien line in Telemark, Bergen, Voss | red, or grey with a red stripe; Bjørvika and Telemark had plain green ones | Vy: dark green with sloping fronts |
| Bjørvika, second train | grey with an orange stripe | Flytoget: silver, long nose |
| Buskerud, the train over the mountain to Bergen | red | silver engine, dark green carriages |
| Agder and Telemark, Oslo–Stavanger | red and grey / red | Go-Ahead: deep blue |
| Rogaland and Stavanger, the Jæren line | orange / white and red | silver with a green band, orange doors |
| Innlandet, Mjøsa and Dovrefjell, Oslo–Trondheim | red | SJ: pale, blue front, red slash |
| Innlandet, Elverum and Røros, the Røros line | red or blue | SJ: dark blue |
| Trondheim and Hell, local trains | red | SJ: dark, bright blue front, pink doors |
| Trøndelag, Nordland, Helgeland and Bodø, the Nordland line | all red, or red with grey | red engine, pale and navy carriages with a slash |
| Åndalsnes, the Rauma line (also its landmark) | red with yellow doors | pale with a dark blue front |
| Narvik, ore train engines | orange | dark blue with orange |
| Agder, steam train to Setesdal | green cab | black cab |

### Trams and metro
| Where | Before | Now |
|---|---|---|
| Oslo, Frogner, Majorstuen, Bjørvika, Sagene, Sentrum, Grünerløkka, St. Hanshaugen | different blues, square ends | the new Oslo tram: bright blue, black front, yellow doors |
| Majorstuen, Holmenkollen | white with a red stripe | Oslo metro: white with a black front, no red |
| Bergen, Troldhaugen | white with a thin orange stripe | Bybanen: orange front and roof, light sides. The clue about "the white tram" now says "white and orange" |

### Buses
| Where | Before | Now |
|---|---|---|
| Oslo (all pages) | red boxes | red, with a proper front and wheels |
| Setesdal | red | white and green |
| Valdres | a red car | a bus: white with green |
| Bergen | red | Skyss: orange front and roof, light sides |
| Åndalsnes | yellow | FRAM: white with a blue rear |
| Trondheim (Bakklandet, Midtbyen, Gløshaugen) | grey and green / green | AtB: lime and dark grey |
| Narvik | blue-green | lime with a dark roof |
| Kvaløya, Senja | green / a yellow car | Svipper: white with an orange-red mark |
| Finnmark, North Cape, Karasjok | red / blue | Snelandia: yellow with black |

### Ferries and ships
| Where | Before | Now |
|---|---|---|
| Kiel ferry (Oslo, the islands, Østfold), Denmark ferry (Agder, Kristiansand) | white hull | Color Line: navy hull under a white ship |
| Moss–Horten (Østfold, Vestfold) | white with green / blue | dark blue hull, same at both ends, bridge in the middle |
| Oslo, the islands, Sentrum, Nesodden | blue, red or cream details | white with one dark window band |
| Møre og Romsdal, Molde, Geiranger, Vestland, Sogn, Nordfjord | blue or green | Fjord1: dark hull, white above, blue details |
| Hardanger, Lysefjord | green / blue and red | dark hull and white above, or all white for the sightseeing boat |
| Nordland, Lofoten, Troms, Senja | green, blue, red funnels | dark blue hull, white above |
| Beffen in Bergen (Bryggen, Nordnes) | white / red | green hull; the Bryggen one also has its red cabin |
| Skibladner (Mjøsa, Innlandet) | black funnel, red paddle boxes on the overview | cream funnel with a black top, yellow paddle boxes |
| Fæmund II (Røros) | white hull | black hull |
| Bitihorn (Valdres) | red stripe, red funnel | white, brown cabin roof, yellow and black funnel |

### Cable cars and planes
| Where | Before | Now |
|---|---|---|
| Ulriken | red | black with yellow edges |
| Tromsø | red | yellow and dark |
| Voss | red and white | red and yellow |
| Åndalsnes, Loen | red trim | black |
| Planes at Tromsø, Ålesund, Værnes, Narvik, Longyearbyen, Haugesund | red tails | dark blue tails; Haugesund also has a red nose |

## Looked at and left alone
- **Already right:** the Flåm train (dark green), Hurtigruten (black, red and white), Sundbåten in Kristiansund, the two Krossobanen cabins (one red, one blue), the red Fløibanen car, Widerøe's green tails, the Telemark canal boats.
- **Right for their story:** the red and grey tram at Ekeberg (the old Ekeberg colours, as its text says), the red train on the map of Norway (the slow TV ride of 2009), steam trains, wartime ferries, old trams.

## The journeys
The ship to go aboard is `coastalShip`: black, red and white, like the coastal ships elsewhere on the map. She is no ship in particular. Her times are those of [Havila Voyages](https://www.havilavoyages.com/en/itinerary), without the summer and autumn detours into the fjords.

The ferry has the colours of the company that sails there: Fjord Line between Stavanger and Bergen (red, with a white top). The trains have the colours of the company that runs the line. Where the times come from is the `source` of each journey in `voyages.ts`.

The first two trains are those of the Bergen Line and the Nordland Line above, with the times of one day train each way on a weekday in winter: [Vy, train 63 and 62](https://www.vy.no/files/eyx1eny7/vyno-production/09e6e6a3d4d1e1c74e58bc087d1f98387dbcb1a3.pdf) and [SJ Nord, train 471 and 472](https://www.sj.no/wp-content/uploads/2026/10/nordland-line.pdf). Both timetables began on 13 December 2026. In Bergen and Voss it is the Bergen train that runs through the town. On the map of Oslo four tracks are in use: the trains to Trondheim and Stockholm and the airport train go [east](https://en.wikipedia.org/wiki/Oslo_Central_Station), those to Gothenburg south through [the Follo line](https://en.wikipedia.org/wiki/Follo_Line), and those to Bergen and Stavanger go west into [the tunnel under the town](https://en.wikipedia.org/wiki/Oslo_Tunnel). They come out again at Skøyen, the same train each time, stop there and go on along the motorway. The airport trains and the silver local ones use that line too. The airport train is silver, or [since 2023](https://no.wikipedia.org/wiki/Type_78_(motorvognsett)) darker with an orange line, and the old red and grey local trains (type 69) and the silver ones (type 72) still run, because [the new ones are years late](https://www.vy.no/vygruppen/presse-og-nyheter/2026/3479236). None of these takes anybody on a journey. Two trains of the same type are never at the station together, except those to the airport.

The types differ in shape too, not only in colour (`FORMS` in [src/locations/norway/vehicles.ts](src/locations/norway/vehicles.ts), after the photographs in the articles on each [type](https://no.wikipedia.org/wiki/Norske_tog)): the Flirt is upright with boxes on its roof, the expresses and the airport trains have long noses, the type 69 is flat with two windows in front, and carriages behind an engine have window after window.

In Trondheim every other train is the one to Bodø. In Drammen the trains to the west are those to Bergen and Stavanger, in turns.

Only a train that looks like the one on the journey can be tapped. Where others use the same rails they take turns, so a local train may go by first. Grong is not on the map of Namdalen, so its station stands in a corner there.

The trams run in their own towns: line 12 in Oslo, line 1 of Bybanen in Bergen and the Gråkallen line in Trondheim. Their times are those of a weekday in January 2027, from the open data of [Entur](https://developer.entur.org/). Their tickets are drawn after the apps of [Ruter](https://apps.apple.com/no/app/ruter/id993620197), [Skyss](https://apps.apple.com/no/app/skyss-billett/id589500678) and [AtB](https://apps.apple.com/no/app/atb/id1502395251). Skibladner sails between Hamar and Lillehammer by [her own timetable](https://www.skibladner.no/travel-with-us/departure-times-and-prices-2027), in the snow, although the real one only sails in the summer.
One of the journeys is by metro. Line 1 in Oslo is ridden where it is in the open air, from Majorstuen up to Frognerseteren. The times come from the same place as those of the trams. Its ticket follows no app: it is the hill in winter.

## Names, signs and patterns
A vehicle has on it what the real one has. Most trams and buses have only a logo on the side, and then there is no name here either: `text` and `name` take a mark such as `@sl` as well as words. The patterns are those of the real ones (`art`), such as the wave of Innlandstrafikk. Words, marks and signs share one sheet ([letters.ts](src/locations/norway/letters.ts)), so more of them cost next to nothing.

The fronts are drawn type by type (`form` and `face`): the round face of Oslo's SL18 with its smile, and the two round lamps of the old local trains. They were drawn after photographs on Wikimedia Commons, such as [this one of the SL18](https://commons.wikimedia.org/wiki/File:Grefsen_SL18.jpg); the rest are linked beside each type in the code.

The bright sign says a line and a place, and the vehicle is on its way there. The lines come from the timetables at [Transitous](https://transitous.org), looked up for January 2027.
- `to: '701 Kvam'` is for one that only goes one way.
- `to: [there, back]` is for one that goes both ways. A train that backs out again needs no help, for each end has its own sign. A bus, or a train that turns round, is told with `says(g, 0 | 1)`, or by the way its nose points with `bound(g, x, z)`.
- On a journey the vessel is told whether it is the way home (`home`), and `bounds` picks the place.
- Only trains with a sign in front (`sign` in the livery) show one. The long-distance trains have none.

Around Oslo the kind of train tells how far it goes. The red and silver ones (types 69 and 72) are the local trains, L1 and L2. The green Flirts (types 74 and 75) run [the longer lines](https://www.norsketog.no/en/lines/ostlandet), such as Skien–Eidsvoll, Drammen–Lillehammer and Gothenburg. The trains on the map of Oslo share one timetable ([railway.ts](src/locations/norway/oslo/railway.ts)), with the lines in about the proportions of a weekday in January 2027; Flytoget is about one train in six west of the city. Most trains go on under the town to Skøyen. Those of the Gjøvik, Halden and Rakkestad lines, and some to Drammen, turn back at Oslo S.

Less certain: L1 was not in the timetable data that week, so no train says it. The trains to Stockholm and on the Bratsberg line (Porsgrunn–Notodden) say only the place, and no source was found for which type Vy uses to Stockholm. On the map of Oslo the trains to Ski share the tracks of the Follo line; the real L2 follows the old line along the fjord.

## Not confirmed
No good source was found for these, so they keep their old look: the Trondheim tram's current colours, the boats on Gjende, the city ferry in Fredrikstad, and the small ferries at Drøbak, Haugesund, Kirkenes and outside Stavanger.
Less certain than the rest:
- Which company sails a given ferry route changes with each contract. The ferries show the look of a company common in that region, not a checked operator for each route.
- The plane colours come from general knowledge, not from a source looked up for this.
- Narvik's bus uses the colours seen on the buses in Bodø, in the same county.

## Sources
Mostly photographs on these pages:
- Trains: [Norske tog, lines](https://www.norsketog.no/en/lines), [Vy trains](https://mirrors.nic.funet.fi/index/railways/Norway/Vy/index.html), [SJ trains](https://mirrors.nic.funet.fi/index/railways/Norway/sj/index.html), [Railcolor News](https://railcolornews.com/?p=73338), [LKAB's ore engines](https://en.wikipedia.org/wiki/IORE), [Flåm Line](https://en.wikipedia.org/wiki/Fl%C3%A5m_Line)
- Trams: [Norwegian trams](https://rsync.nic.funet.fi/pub/pics/railways/Norway/trams/index.html)
- Buses: Wikipedia on [Ruter](https://en.wikipedia.org/wiki/Ruter), [Skyss](https://en.wikipedia.org/wiki/Skyss), [AtB](https://en.wikipedia.org/wiki/AtB), [Snelandia](https://no.wikipedia.org/wiki/Snelandia), [Innlandstrafikk](https://no.wikipedia.org/wiki/Innlandstrafikk), [Agder Kollektivtrafikk](https://no.wikipedia.org/wiki/Agder_Kollektivtrafikk) and [Fram Ekspress](https://no.wikipedia.org/wiki/Fram_Ekspress); [iTromsø on Svipper](https://www.itromso.no/nyheter/s/3M4dn0/her-er-bussen-i-ny-drakt-naa-kan-du-bruke-den-nye-reiseappen); [the electric buses in Bodø](https://klimapartnere.no/losninger/elektrisk-stemning-for-bybusser-i-arktis/)
- Boats: Wikipedia on [Color Fantasy](https://en.wikipedia.org/wiki/MS_Color_Fantasy), [Fjord1](https://en.wikipedia.org/wiki/Fjord1), [Norled](https://en.wikipedia.org/wiki/Norled), [Torghatten Nord](https://no.wikipedia.org/wiki/Torghatten_Nord), [Skibladner](https://en.wikipedia.org/wiki/Skibladner); [Bitihorn](https://jvb.no/en/boat-mb-bitihorn/)
- Cable cars: Wikipedia on [Ulriksbanen](https://no.wikipedia.org/wiki/Ulriksbanen), [Fjellheisen](https://no.wikipedia.org/wiki/Fjellheisen), [Voss Gondol](https://no.wikipedia.org/wiki/Voss_Gondol), [Loen Skylift](https://no.wikipedia.org/wiki/Loen_Skylift)

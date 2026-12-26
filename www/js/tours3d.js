// The helicopter tours, a menu for each scene (v1345, asked: "For each scene (London, SF, Boston, New York, etc) we can design
// a menu of tours"). A scene's tours fly the Birdseye helicopter (birdheli3d.js) along its course (data/rivers/<scene>.json),
// from one place to another, naming the sights on either side as she comes to them. To give another scene its own: a course
// for it, `river: true` in regions3d.js (or `course: true`, where it's over open water: San Francisco), and its entry here. Every scene's menu has its bridges tour too (flyover.js).
// fleet (v1354, asked: "Can we have 2 or 3 helicopters simultaneously, so we can visually choose which one to hitch a ride on?"): one
// helicopter for each of [the tour she flies to and fro, where she is when you open the scene, 1 on toward its end or -1 back].
// Without it, one helicopter flies up and down the whole range from `start`. San Francisco first; the other cities if it's liked
// tours: { id, name, about, from: [lon, lat], to: [lon, lat], y: metres up, speed: index into HELI_SPEEDS }
// sights: [name, lon, lat, a few words said of it, and where on the course to say it, if not at its nearest: [lon, lat]]; which side it's on is worked out as she flies
export const TOURS = {
  london: {
    start: [-0.1246, 51.4950],   // (where she is when you open the scene: on her way down to Westminster)
    range: [[-0.2870, 51.4869], [0.0480, 51.4960]],   // (and the stretch she flies by herself: Kew to just past the Barrier)
    fleet: [['sights', [-0.1246, 51.4950], 1], ['docklands', [-0.0560, 51.5040], 1], ['kew', [-0.1840, 51.4660], 1], ['city', [-0.1525, 51.5026], 1]],   // (v1357; the city's own after)
    // a course over the land, like San Francisco's: design/london/build_city_course.py. Its heights are above the ground
    courses: { 'london-city': { sights: [
      ['Kensington Palace', -0.1877, 51.5050, 'where Queen Victoria was born'], ['the Albert Memorial', -0.1777, 51.5025, ''], ['the Royal Albert Hall', -0.1774, 51.5009, 'opened in 1871'], ['the Serpentine', -0.1650, 51.5055, 'the lake in Hyde Park'],
      ['Wellington Arch', -0.1508, 51.5025, ''], ['Buckingham Palace', -0.1419, 51.5014, 'the King\'s London home'], ['Trafalgar Square', -0.1281, 51.5080, 'with Nelson on his column'],
      ['the British Museum', -0.1269, 51.5194, 'with a glass roof over its Great Court'], ['Saint Paul\'s Cathedral', -0.0984, 51.5138, 'built by Christopher Wren'], ['the Monument', -0.0860, 51.5101, 'to the Great Fire of 1666'], ['the Tower of London', -0.0761, 51.5081, 'begun by William the Conqueror'],
    ] } },
    tours: [
      { id: 'sights', name: 'Westminster to Tower Bridge', about: 'Parliament, the London Eye, St Paul\'s, the Tower', from: [-0.1262, 51.4860], to: [-0.0690, 51.5045], y: 105, speed: 1 },
      { id: 'east', name: 'Battersea to the Thames Barrier', about: 'All of central London, Canary Wharf and Greenwich', from: [-0.1795, 51.4697], to: [0.0420, 51.4965], y: 140, speed: 2 },
      { id: 'docklands', name: 'Tower Bridge to Greenwich', about: 'The Tower, Canary Wharf, the Cutty Sark', from: [-0.0850, 51.5070], to: [-0.0020, 51.4860], y: 120, speed: 2 },
      { id: 'kew', name: 'Battersea up to Kew', about: 'The green river: Fulham, Putney, Hammersmith', from: [-0.1795, 51.4697], to: [-0.2850, 51.4865], y: 105, speed: 2 },
      { id: 'city', course: 'london-city', name: 'Over the city to the Tower', about: 'Hyde Park, Buckingham Palace, the British Museum, St Paul\'s', from: [-0.1890, 51.5070], to: [-0.0740, 51.5080], y: 115, speed: 1 },
    ],
    sights: [
      ['Kew Gardens', -0.2956, 51.4787, ''], ['Fulham Palace', -0.2158, 51.4709, 'once home to the Bishops of London'], ['Craven Cottage', -0.2217, 51.4749, 'the home of Fulham Football Club'],
      ['the Royal Hospital Chelsea', -0.1579, 51.4870, 'home of the Chelsea Pensioners'], ['Battersea Power Station', -0.1447, 51.4821, 'with its four white chimneys'],
      ['the MI6 building', -0.1245, 51.4873, ''], ['Tate Britain', -0.1278, 51.4911, ''], ['Lambeth Palace', -0.1199, 51.4957, 'the London home of the Archbishop of Canterbury'],
      ['the Houses of Parliament and Big Ben', -0.1246, 51.4995, ''], ['the London Eye', -0.1197, 51.5033, '135 metres tall'], ['Somerset House', -0.1174, 51.5110, ''],
      ['Saint Paul\'s Cathedral', -0.0984, 51.5138, 'built by Christopher Wren'], ['Tate Modern', -0.0993, 51.5076, 'once a power station'], ['Shakespeare\'s Globe', -0.0972, 51.5081, 'a modern rebuilding of his theatre'],
      ['the Shard', -0.0865, 51.5045, 'the tallest building in Britain'], ['H M S Belfast', -0.0813, 51.5066, 'a cruiser of the Second World War'], ['the Tower of London', -0.0761, 51.5081, 'begun by William the Conqueror'],
      ['Tower Bridge', -0.0754, 51.5055, 'opened in 1894'], ['Canary Wharf', -0.0195, 51.5049, ''], ['the Cutty Sark', -0.0096, 51.4827, 'a tea clipper launched in 1869'], ['the Old Royal Naval College', -0.0059, 51.4833, 'at Greenwich'],
      ['the O2', 0.0032, 51.5030, 'built as the Millennium Dome'], ['the Thames Barrier', 0.0367, 51.4972, 'which holds back the highest tides'],
    ],
  },
  // New York (chosen from five proposed: "Build East River", "Build the Hudson"). One course for both rivers, joined off the
  // Battery: design/nyc/build_course.py
  'new-york-harbor': {
    start: [-74.0160, 40.6975],   // (off the Battery, in the opening shot)
    range: [[-73.9385, 40.8715], [-73.9090, 40.7930]],
    // (v1359, asked: "Maybe more helicopters") three in the air; the harbor's has a course of its own, over the water: design/nyc/build_harbor_course.py
    fleet: [['east', [-74.0130, 40.6975], 1], ['hudson', [-74.0230, 40.7080], 1], ['nyc-harbor', [-74.0260, 40.6945], 1], ['nyc-manhattan', [-73.9995, 40.7240], 1]],
    courses: { 'nyc-harbor': { sights: [
      ['Governors Island', -74.0168, 40.6912, 'an Army post for nearly two hundred years'], ['the Statue of Liberty', -74.04452, 40.68926, 'a gift from France, dedicated in 1886', [-74.0415, 40.6845]],
      ['Ellis Island', -74.03944, 40.6991, 'where twelve million immigrants landed', [-74.0423, 40.6946]], ['the old Jersey Central railroad terminal', -74.0354, 40.7077, 'where many of them took a train west'],
      ['One World Trade Center', -74.0131, 40.7130, 'the new tower, opened in 2014, the tallest building in the country', [-74.0261, 40.7093]], ['the Battery', -74.0168, 40.7032, 'where the Dutch settled in the sixteen twenties'],
    ] }, 'nyc-manhattan': { sights: [   // (v1360) over the land: design/nyc/build_manhattan_course.py
      ['the Brooklyn Bridge', -73.9985, 40.7068, 'opened in 1883'], ['City Hall', -74.0060, 40.7127, 'in use since 1812'], ['SoHo', -74.0003, 40.7230, 'known for its cast iron fronts'],
      ['Washington Square', -73.9975, 40.7308, 'with its marble arch'], ['the Flatiron Building', -73.9897, 40.7411, 'finished in 1902'],
      ['the Empire State Building', -73.9857, 40.7484, 'opened in 1931', [-73.9892, 40.7460]], ['Bryant Park', -73.9836, 40.7536, 'behind the Public Library'], ['Rockefeller Center', -73.9787, 40.7587, 'built in the Depression'],
      ['Saint Patrick\'s Cathedral', -73.9760, 40.7585, ''], ['Central Park', -73.9731, 40.7672, 'two and a half miles long, and every bit of it laid out by hand', [-73.9742, 40.7635]], ['the Lake', -73.9727, 40.7760, 'with Bow Bridge across it', [-73.9724, 40.7708]],
      ['the Metropolitan Museum of Art', -73.9632, 40.7794, ''], ['the Reservoir', -73.9625, 40.7856, 'more than a mile and a half around'], ['the Harlem Meer', -73.9522, 40.7965, 'at the top of the park', [-73.9573, 40.7925]],
    ] } },
    tours: [
      { id: 'east', name: 'East River Bridges', about: 'Six great bridges, the Midtown skyline, Roosevelt Island, Hell Gate', from: [-74.0215, 40.6966], to: [-73.9180, 40.7870], y: 115, speed: 2 },
      { id: 'hudson', name: 'Up the Hudson', about: 'Lower Manhattan, Hudson Yards, the Intrepid, Riverside Church, the George Washington Bridge', from: [-74.0235, 40.7000], to: [-73.9415, 40.8655], y: 125, speed: 2 },
      { id: 'nyc-harbor', course: 'nyc-harbor', name: 'Round the Statue of Liberty', about: 'The harbor, Liberty, Ellis Island, and back to the foot of Manhattan', from: [-74.0165, 40.6961], to: [-74.0200, 40.6995], y: 85, speed: 1 },
      { id: 'nyc-manhattan', course: 'nyc-manhattan', name: 'Up Manhattan to Central Park', about: 'SoHo, the Empire State Building, Fifth Avenue, and the park end to end', from: [-73.9977, 40.7036], to: [-73.9541, 40.7961], y: 120, speed: 2 },
    ],
    sights: [
      ['Governors Island', -74.0168, 40.6912, 'an Army post for nearly two hundred years'], ['One World Trade Center', -74.0131, 40.7130, 'the new tower, opened in 2014, the tallest building in the country', [-74.0007, 40.7029]],
      ['the Brooklyn Bridge', -73.99673, 40.70600, 'opened in 1883'], ['the Manhattan Bridge', -73.9906, 40.70697, 'opened in 1909'], ['the Brooklyn Navy Yard', -73.9710, 40.7020, 'where the battleship Missouri was built'],
      ['the Williamsburg Bridge', -73.97212, 40.71369, 'opened in 1903'], ['the old Domino sugar refinery', -73.9678, 40.7146, ''], ['Con Edison\'s power station', -73.9740, 40.7282, 'on Fourteenth Street'], ['Newtown Creek', -73.9620, 40.7375, 'the line between Brooklyn and Queens'],
      ['the Empire State Building', -73.9857, 40.7484, 'opened in 1931'],
      ['the United Nations', -73.9680, 40.7489, ''], ['the Chrysler Building', -73.9755, 40.7516, 'for a few months the tallest in the world'], ['Roosevelt Island', -73.9577, 40.7540, 'two miles long'],
      ['the Queensboro Bridge', -73.95697, 40.75802, 'opened in 1909'], ['the Roosevelt Island lighthouse', -73.9403, 40.7728, 'built in 1872'], ['Gracie Mansion', -73.9432, 40.7761, 'the official home of the city\'s mayors'],
      ['the Triborough Bridge', -73.92680, 40.77969, 'opened in 1936'], ['Hell Gate Bridge', -73.92202, 40.78248, 'built for the railroad in 1916'],
      // the Hudson's, from the Battery up
      ['Ellis Island', -74.0396, 40.6993, 'where twelve million immigrants landed', [-74.0236, 40.7035]], ['One World Trade Center', -74.0131, 40.7130, 'the new tower, opened in 2014, the tallest building in the country'],
      ['Hoboken Terminal', -74.0279, 40.7349, 'where the railroad met the ferries'], ['Little Island', -74.0101, 40.7420, 'a park on concrete stilts'],
      ['the Empire State Building', -73.9857, 40.7484, 'opened in 1931', [-74.0190, 40.7290]], ['Hudson Yards', -74.0010, 40.7539, 'built over a railroad yard'], ['the Intrepid', -73.9996, 40.7645, 'an aircraft carrier of the Second World War, now a museum'],
      ['Riverside Park', -73.9830, 40.7900, 'four miles long'], ['Riverside Church', -73.9632, 40.8119, '', [-73.9715, 40.8137]], ['Grant\'s Tomb', -73.9631, 40.8134, 'where President Grant and his wife lie', [-73.9694, 40.8169]],
      ['Riverbank State Park', -73.9560, 40.8262, 'built on the roof of a sewage plant'], ['the Palisades', -73.9650, 40.8450, 'cliffs two hundred million years old'],
      ['the George Washington Bridge', -73.9516, 40.8513, 'opened in 1931'], ['the Cloisters', -73.9319, 40.8649, 'part of the Metropolitan Museum', [-73.9439, 40.8616]],
    ],
  },
  // (v1347) the course is over the water: design/sf/build_course.py. Only sights that are drawn here, or are the land itself
  'sf-bay': {
    start: [-122.3808, 37.7780],   // (coming up to the Bay Bridge, in the opening shot)
    range: [[-122.3795, 37.7655], [-122.5190, 37.7690]],
    fleet: [['waterfront', [-122.3808, 37.7780], 1], ['gate', [-122.4000, 37.8080], 1], ['shore', [-122.3880, 37.7975], 1], ['city', [-122.3900, 37.7870], 1]],
    // (v1355) a course of its own, over the land: design/sf/build_city_course.py. Its heights are above the ground
    courses: { 'sf-bay-city': { sights: [
      ['the Bay Bridge', -122.3870, 37.7885, 'opened in 1936'], ['Salesforce Tower', -122.39693, 37.78978, 'the tallest building in the city'], ['City Hall', -122.41927, 37.77929, 'its dome is taller than the one on the Capitol in Washington'],
      ['Alamo Square', -122.4347, 37.7763, 'with its row of painted Victorian houses'], ['the Panhandle', -122.4460, 37.7722, 'the way in to Golden Gate Park'], ['Sutro Tower', -122.4528, 37.7552, 'on its hill to the south'],
      ['Golden Gate Park', -122.4560, 37.7712, 'three miles long, planted on sand dunes'], ['the Academy of Sciences', -122.4661, 37.7699, 'under a garden for a roof'], ['the de Young Museum', -122.4687, 37.7715, 'its copper tower twisting as it rises'], ['the Dutch Windmill', -122.5094, 37.7705, 'built in 1903 to water the park'], ['Ocean Beach', -122.5112, 37.7697, 'on the open Pacific'],
    ] } },
    tours: [
      { id: 'gate', name: 'Ferry Building to the Golden Gate', about: 'Coit Tower, Pier 39, round Alcatraz, over the bridge', from: [-122.3839, 37.7936], to: [-122.4893, 37.8115], y: 115, speed: 2 },
      { id: 'waterfront', name: 'The waterfront', about: 'Oracle Park, the Bay Bridge, downtown, Fisherman\'s Wharf', from: [-122.3798, 37.7690], to: [-122.4168, 37.8200], y: 110, speed: 1 },
      { id: 'ocean', name: 'Crissy Field to Ocean Beach', about: 'The Palace of Fine Arts, over the Golden Gate, Lands End, the Cliff House', from: [-122.4440, 37.8113], to: [-122.5192, 37.7705], y: 120, speed: 2 },
      { id: 'shore', name: 'The whole shore', about: 'Mission Bay to the Pacific, by both bridges and Alcatraz', from: [-122.3795, 37.7660], to: [-122.5192, 37.7705], y: 140, speed: 3 },
      { id: 'city', course: 'sf-bay-city', name: 'Over the city to Ocean Beach', about: 'Downtown, City Hall, Alamo Square, Golden Gate Park', from: [-122.3830, 37.7896], to: [-122.5145, 37.7697], y: 120, speed: 2 },
    ],
    sights: [
      ['Chase Center', -122.38742, 37.7679, 'home of the Golden State Warriors'], ['Oracle Park', -122.38965, 37.77844, 'home of the Giants'], ['the Bay Bridge', -122.3833, 37.79308, 'opened in 1936'], ['Salesforce Tower', -122.39693, 37.78978, 'the tallest building in the city'],
      ['the Ferry Building', -122.39365, 37.79542, 'opened in 1898'], ['the Transamerica Pyramid', -122.40279, 37.79517, ''], ['Coit Tower', -122.40584, 37.80237, 'on top of Telegraph Hill'],
      ['Pier 39', -122.41048, 37.81001, 'where the sea lions haul out'], ['Fisherman\'s Wharf', -122.41659, 37.80813, ''], ['Alcatraz', -122.42276, 37.82672, 'a federal prison until 1963'],
      ['Fort Mason', -122.43181, 37.80672, 'once an Army port'], ['the Palace of Fine Arts', -122.4484, 37.80291, 'built for the 1915 world\'s fair'], ['Crissy Field', -122.46100, 37.80450, 'once an Army airfield'], ['the Golden Gate Bridge', -122.47856, 37.81973, 'opened in 1937'],
      ['the Marin Headlands', -122.4990, 37.8270, ''], ['Baker Beach', -122.48382, 37.79312, ''], ['Lands End', -122.5055, 37.7880, 'the city\'s wild northwest corner'], ['the Cliff House', -122.51404, 37.77856, 'over Seal Rocks'], ['Ocean Beach', -122.5125, 37.7755, 'on the open Pacific'],
    ],
  },
  // Boston (v1367, asked: "Start the tours"). Both courses: design/boston/build_courses.py. The harbor's is over the water but for the Navy Yard, the
  // Charles's over land and river both. Only sights that are drawn here, or are the land itself
  'boston-harbor': {
    start: [-71.0320, 42.3535],
    range: [[-71.0040, 42.3375], [-71.0470, 42.3820]],
    fleet: [['harbor', [-71.0400, 42.3563], 1], ['charles', [-71.0757, 42.3645], 1]],
    courses: { 'boston-charles': { sights: [
      ['Old North Church', -71.05443, 42.36631, 'where the lanterns were hung for Paul Revere', [-71.0565, 42.3699]], ['the Zakim Bridge', -71.0632, 42.36875, 'opened in 2003'], ['T D Garden', -71.0623, 42.3663, 'home of the Celtics and the Bruins', [-71.0660, 42.3691]],
      ['the Museum of Science', -71.0708, 42.3678, 'built across the river, on the old dam'], ['the Longfellow Bridge', -71.0772, 42.3614, 'opened in 1906'], ['Beacon Hill', -71.0690, 42.3585, 'with the gold dome of the State House', [-71.0786, 42.3593]],
      ['the Hatch Shell', -71.0739, 42.3573, 'where the Boston Pops play on the Fourth of July', [-71.0799, 42.3578]], ['the Hancock Tower', -71.07507, 42.34928, 'the tallest building in New England', [-71.0830, 42.3560]], ['M I T', -71.0920, 42.3594, 'the Massachusetts Institute of Technology', [-71.0870, 42.3546]],
      ['the Prudential Tower', -71.0826, 42.3472, '', [-71.0920, 42.3535]], ['Fenway Park', -71.09713, 42.34646, 'home of the Red Sox since 1912', [-71.0997, 42.3485]], ['the Museum of Fine Arts', -71.0940, 42.3393, '', [-71.0966, 42.3427]],
    ] } },
    tours: [
      { id: 'harbor', name: 'Up Boston Harbor', about: 'Logan Airport, the waterfront, Old North Church, the USS Constitution, the Tobin Bridge', from: [-71.0050, 42.3381], to: [-71.0468, 42.3813], y: 95, speed: 1 },
      { id: 'charles', course: 'boston-charles', name: 'The Charles to Fenway Park', about: 'The Zakim Bridge, the Longfellow, Beacon Hill, the Hancock Tower, Fenway Park', from: [-71.0552, 42.3701], to: [-71.0911, 42.3402], y: 90, speed: 1 },
    ],
    sights: [
      ['Castle Island', -71.0112, 42.3383, 'where the first fort was built in 1634'], ['Logan Airport', -71.0150, 42.3600, '', [-71.0215, 42.3478]],
      ['the Institute of Contemporary Art', -71.0429, 42.3529, 'on the South Boston waterfront'], ['the federal courthouse', -71.0469, 42.3538, ''],
      ['the Custom House Tower', -71.05357, 42.35905, 'for years the tallest building in the city', [-71.0447, 42.3600]], ['the New England Aquarium', -71.0496, 42.3592, '', [-71.0452, 42.3618]],
      ['Old North Church', -71.05443, 42.36631, 'where the lanterns were hung for Paul Revere', [-71.0470, 42.3670]], ['U S S Constitution', -71.05655, 42.37245, 'Old Ironsides, launched in 1797', [-71.0526, 42.3703]], ['the Bunker Hill Monument', -71.0608, 42.3763, 'two hundred and twenty one feet of granite', [-71.0527, 42.3734]],
      ['the Tobin Bridge', -71.0500, 42.3826, 'opened in 1950', [-71.0462, 42.3790]],
    ],
  },
};

// The helicopter tours, a menu for each scene (v1345, asked: "For each scene (London, SF, Boston, New York, etc) we can design
// a menu of tours"). A scene's tours fly the Birdseye helicopter (birdheli3d.js) along its course (data/rivers/<scene>.json),
// from one place to another, naming the sights on either side as she comes to them. To give another scene its own: a course
// for it, `river: true` in regions3d.js, and its entry here. Every scene's menu has its bridges tour too (flyover.js).
// tours: { id, name, about, from: [lon, lat], to: [lon, lat], y: metres up, speed: index into HELI_SPEEDS }
// sights: [name, lon, lat, a few words said of it]; which side it's on is worked out as she flies
export const TOURS = {
  london: {
    start: [-0.1246, 51.4950],   // (where she is when you open the scene: on her way down to Westminster)
    range: [[-0.2870, 51.4869], [0.0480, 51.4960]],   // (and the stretch she flies by herself: Kew to just past the Barrier)
    tours: [
      { id: 'sights', name: 'Westminster to Tower Bridge', about: 'Parliament, the London Eye, St Paul\'s, the Tower', from: [-0.1262, 51.4860], to: [-0.0690, 51.5045], y: 105, speed: 1 },
      { id: 'east', name: 'Battersea to the Thames Barrier', about: 'All of central London, Canary Wharf and Greenwich', from: [-0.1795, 51.4697], to: [0.0420, 51.4965], y: 140, speed: 2 },
      { id: 'docklands', name: 'Tower Bridge to Greenwich', about: 'The Tower, Canary Wharf, the Cutty Sark', from: [-0.0850, 51.5070], to: [-0.0020, 51.4860], y: 120, speed: 2 },
      { id: 'kew', name: 'Battersea up to Kew', about: 'The green river: Fulham, Putney, Hammersmith', from: [-0.1795, 51.4697], to: [-0.2850, 51.4865], y: 105, speed: 2 },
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
  // New York (chosen from five proposed: "Build East River"). The course is design/nyc/build_east_river.py's
  'new-york-harbor': {
    start: [-74.0160, 40.6975],   // (off the Battery, in the opening shot)
    range: [[-74.0215, 40.6966], [-73.9090, 40.7930]],
    tours: [
      { id: 'east', name: 'East River Bridges', about: 'Six great bridges, the Midtown skyline, Roosevelt Island, Hell Gate', from: [-74.0215, 40.6966], to: [-73.9180, 40.7870], y: 115, speed: 2 },
    ],
    sights: [
      ['Governors Island', -74.0168, 40.6912, 'an Army post for nearly two hundred years'], ['One World Trade Center', -74.0131, 40.7130, 'the tallest building in the country'],
      ['the Brooklyn Bridge', -73.99673, 40.70600, 'opened in 1883'], ['the Manhattan Bridge', -73.9906, 40.70697, 'opened in 1909'], ['the Brooklyn Navy Yard', -73.9710, 40.7020, 'where the battleship Missouri was built'],
      ['the Williamsburg Bridge', -73.97212, 40.71369, 'opened in 1903'], ['the old Domino sugar refinery', -73.9678, 40.7146, ''], ['the Empire State Building', -73.9857, 40.7484, 'opened in 1931'],
      ['the United Nations', -73.9680, 40.7489, ''], ['the Chrysler Building', -73.9755, 40.7516, 'for a few months the tallest in the world'], ['Roosevelt Island', -73.9577, 40.7540, 'two miles long'],
      ['the Queensboro Bridge', -73.95697, 40.75802, 'opened in 1909'], ['the Roosevelt Island lighthouse', -73.9403, 40.7728, 'built in 1872'], ['Gracie Mansion', -73.9432, 40.7761, 'the official home of the city\'s mayors'],
      ['the Triborough Bridge', -73.92680, 40.77969, 'opened in 1936'], ['Hell Gate Bridge', -73.92202, 40.78248, 'built for the railroad in 1916'],
    ],
  },
};

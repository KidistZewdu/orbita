// Approximate mean diameters, average solar distances, sidereal periods and
// surface gravities. Gas and ice giant gravity is measured at the cloud tops.
export const planets = [
  {
    name: 'Mercury',
    kind: 'Terrestrial planet',
    intro: 'The smallest planet in our solar system races around the Sun in just 88 Earth days.',
    story: 'From Mercury, the Sun looks more than three times wider than it does from Earth. Yet ice survives in the shadows of deep craters near the poles, where sunlight never reaches the ground.',
    distance: '57.9 million km', diameter: '4,879 km', year: '88 days', gravity: '3.70 m/s²',
    tint: '#d5ccc2', angle: 25, tilt: 0, size: 30,
  },
  {
    name: 'Venus',
    kind: 'Terrestrial planet',
    intro: 'A rocky world wrapped in golden clouds, Venus is the hottest planet in our solar system.',
    story: 'Thick carbon dioxide traps enough heat to melt lead. Above that scorching surface, clouds of sulfuric acid circle the planet in four Earth days while the ground takes 243 days to turn once.',
    distance: '108.2 million km', diameter: '12,104 km', year: '224.7 days', gravity: '8.87 m/s²',
    tint: '#ffd295', angle: 20, tilt: 3, size: 39,
  },
  {
    name: 'Earth',
    kind: 'Terrestrial planet',
    intro: 'Our home in the cosmos. A world of vast oceans, shifting continents, and the only known life in the universe.',
    story: 'Liquid water covers about 71% of Earth’s surface. From orbit, the atmosphere that protects this ocean world appears as a thin blue line. Almost all of our weather unfolds in its lowest layer.',
    distance: '149.6 million km', diameter: '12,742 km', year: '365.26 days', gravity: '9.81 m/s²',
    tint: '#87c8ff', angle: 32, tilt: -18, size: 43,
  },
  {
    name: 'Mars',
    kind: 'Terrestrial planet',
    intro: 'Iron-rich dust paints the Red Planet, a cold desert marked by ancient rivers and towering volcanoes.',
    story: 'Mars is home to Olympus Mons, a volcano more than 20 km high. Its base is roughly as wide as France. A much thinner atmosphere than Earth’s can still lift dust into planet-wide storms.',
    distance: '227.9 million km', diameter: '6,779 km', year: '687 days', gravity: '3.71 m/s²',
    tint: '#ffae89', angle: -60, tilt: -20, size: 34,
  },
  {
    name: 'Jupiter',
    kind: 'Gas giant',
    intro: 'The largest planet in our solar system, a giant of swirling clouds and centuries-old storms.',
    story: 'Jupiter spins once in just under ten hours. Its rapid rotation helps shape the bands of clouds that circle the globe. The Great Red Spot is a storm wide enough to swallow Earth.',
    distance: '778.5 million km', diameter: '139,820 km', year: '11.86 years', gravity: '24.79 m/s²',
    tint: '#f1c79e', angle: 0, tilt: -6, size: 56,
  },
  {
    name: 'Saturn',
    kind: 'Gas giant',
    intro: 'A pale gold giant surrounded by a dazzling system of rings made of countless fragments of ice.',
    story: 'Saturn’s main rings spread across more than 270,000 km, yet in places they are only about ten meters thick. Tiny grains and mountain-sized chunks of ice follow their own paths around the planet.',
    distance: '1.43 billion km', diameter: '116,460 km', year: '29.45 years', gravity: '10.44 m/s²',
    tint: '#f7d69f', angle: 0, tilt: 21, size: 40,
  },
  {
    name: 'Uranus',
    kind: 'Ice giant',
    intro: 'A distant ice giant that spins on its side, with a blue-green atmosphere rich in methane.',
    story: 'Uranus has an axial tilt of nearly 98 degrees. As it orbits the Sun, each pole takes a turn facing the light for almost a quarter of its year, about 21 Earth years.',
    distance: '2.87 billion km', diameter: '50,724 km', year: '84 years', gravity: '8.69 m/s²',
    tint: '#a1ebf4', angle: 40, tilt: -82, size: 42,
  },
  {
    name: 'Neptune',
    kind: 'Ice giant',
    intro: 'The outermost planet is a deep blue world swept by the fastest winds in our solar system.',
    story: 'Neptune receives about one nine-hundredth as much sunlight as Earth. Even in this faint light its atmosphere is remarkably active, with winds that can reach 2,000 km/h.',
    distance: '4.50 billion km', diameter: '49,244 km', year: '164.8 years', gravity: '11.15 m/s²',
    tint: '#86aaff', angle: -50, tilt: -24, size: 40,
  },
]

export const earthIndex = 2
export const saturnIndex = 5

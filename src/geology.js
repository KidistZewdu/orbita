// Match the four visual transitions in the passage. Each profile gives
// approximate depths in km from the surface (cloud tops for giant planets)
// to the rounded mean radius. Interior boundaries are illustrative.
const stops = [0, .07, .27, .41, .5]
const rocky = ['Crust', 'Mantle', 'Outer core', 'Inner core']
const silicate = ['Crust', 'Upper mantle', 'Lower mantle', 'Iron core']
const gas = ['Clouds', 'Hydrogen', 'Metallic H', 'Diffuse core']
const ice = ['Methane haze', 'Gas envelope', 'Fluid mantle', 'Rocky core']

const profiles = [
  { names: rocky,    depths: [0, 35, 410, 1440, 2440] },      // Mercury
  { names: silicate, depths: [0, 30, 700, 3000, 6052] },      // Venus
  { names: rocky,    depths: [0, 35, 2890, 5150, 6371] },     // Earth
  { names: silicate, depths: [0, 50, 1100, 1700, 3390] },     // Mars
  { names: gas,      depths: [0, 150, 14000, 42000, 69911] }, // Jupiter
  { names: gas,      depths: [0, 300, 25000, 35000, 58232] }, // Saturn
  { names: ice,      depths: [0, 100, 5000, 20000, 25362] },  // Uranus
  { names: ice,      depths: [0, 120, 4000, 19000, 24622] },  // Neptune
]

export function planetLayer(planetId, progress) {
  const { names, depths } = profiles[planetId]
  const t = Math.max(0, Math.min(progress, 1 - progress))
  let i = 0
  // Mirroring can put a boundary one rounding error below its start.
  while (i + 1 < names.length && t + Number.EPSILON >= stops[i + 1]) i++
  const delta = t - stops[i]
  const fraction = delta < Number.EPSILON ? 0 : delta / (stops[i + 1] - stops[i])
  const depth = depths[i] + fraction * (depths[i + 1] - depths[i])
  return { name: names[i], depth }
}

export function enteringPlanet(body, previousRadius, currentRadius) {
  return Number.isInteger(body.id) && body.id >= 0 && body.id < profiles.length &&
    previousRadius > currentRadius && currentRadius <= body.radius * 1.3
}

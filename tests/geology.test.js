import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planetLayer, enteringPlanet } from '../src/geology.js'
import { Pilot, destinations, nearest, flightLocation } from '../src/navigation.js'

const planets = destinations.slice(0,8)
const aspects = [.35, 390/844, .5, 1.6, 2.4]
const meanRadii = [2440, 6052, 6371, 3390, 69911, 58232, 25362, 24622]

test('Earth keeps its layer names and depths on both halves of the journey', () => {
  for (const [progress, name, depth] of [
    [0, 'Crust', 0],
    [.07, 'Mantle', 35],
    [.27, 'Outer core', 2890],
    [.41, 'Inner core', 5150],
    [.5, 'Inner core', 6371],
  ]) {
    assert.deepEqual(planetLayer(2, progress), {name, depth})
    assert.deepEqual(planetLayer(2, 1 - progress), {name, depth})
  }
})

test('each planet has four mirrored layers interpolating to its mean radius', () => {
  const stops = [0, .07, .27, .41, .5]
  for (const {id, name} of planets) {
    const layers = stops.map(t => planetLayer(id, t))
    assert.equal(layers[0].depth, 0, name)
    assert.equal(layers[4].depth, meanRadii[id], name)
    assert.equal(new Set(layers.map(layer => layer.name)).size, 4, name)
    for (let i = 0; i < 4; i++) {
      const start = layers[i], end = layers[i+1]
      assert.ok(start.depth < end.depth, name)
      assert.deepEqual(planetLayer(id, 1 - stops[i]), start, name)
      const midpoint = (stops[i] + stops[i+1])/2
      for (const progress of [midpoint, 1 - midpoint]) {
        const layer = planetLayer(id, progress)
        assert.equal(layer.name, start.name, name)
        assert.ok(Math.abs(layer.depth - (start.depth + end.depth)/2) < 1e-8, name)
      }
    }
  }
})

test('only an inward approach within 1.3 planetary radii triggers entry', () => {
  for (const body of destinations) {
    const limit = 1.3 * body.radius
    const eligible = planets.includes(body)
    assert.equal(enteringPlanet(body, limit + 1, limit), eligible, body.name)
    assert.equal(enteringPlanet(body, limit, limit - .1), eligible, body.name)
    assert.equal(enteringPlanet(body, limit + 1, limit + .001), false)
    assert.equal(enteringPlanet(body, limit, limit), false)
    assert.equal(enteringPlanet(body, limit - .1, limit), false)
  }
})

// Check the same nearest-body and inward movement conditions used in flight.
function checkApproach(pilot, target, boost, route) {
  pilot.keys.add('KeyW')
  if (boost) pilot.keys.add('ShiftLeft')
  const previous = pilot.position.clone()
  for (let frame = 0; frame < 900; frame++) {
    previous.copy(pilot.position)
    pilot.advance(1/60, false)
    const body = nearest(pilot.position)
    assert.equal(flightLocation(pilot, target, body), target, route + " changed target")
    const radius = pilot.position.distanceTo(body.center)
    if (enteringPlanet(body, previous.distanceTo(body.center), radius)) {
      assert.equal(body.id, target.id, route)
      assert.ok(radius > target.limit, route + ' reached collision protection first')
      return
    }
  }
  assert.fail('Missed entry on ' + route + ', boost ' + boost)
}

test('W and boosted W reach every planet from the launch view', () => {
  for (const aspect of aspects) {
    for (const target of planets) {
      for (const boost of [false, true]) {
        const pilot = new Pilot()
        pilot.start(target.id, aspect)
        checkApproach(pilot, target, boost, target.name + ' at aspect ' + aspect)
      }
    }
  }
})

test('autopilot stops outside the intended planet, then W can enter it', () => {
  for (const aspect of aspects) {
    for (const start of destinations) {
      for (const target of planets) {
        const route = start.name + ' to ' + target.name + ' at aspect ' + aspect
        const pilot = new Pilot()
        pilot.start(start.id, aspect)
        pilot.flyTo(target)
        for (let frame = 0; frame < 600 && pilot.trip; frame++) pilot.advance(1/60, false)
        assert.equal(pilot.trip, null, route)
        const radius = pilot.position.distanceTo(target.center)
        assert.ok(radius > target.radius * 1.3, route)
        pilot.advance(1/60, false)
        assert.ok(Math.abs(pilot.position.distanceTo(target.center) - radius) < 1e-8, route)
        const orbit = pilot.position.clone()
        checkApproach(pilot, target, false, route)
        pilot.stop()
        pilot.position.copy(orbit)
        checkApproach(pilot, target, true, route)
      }
    }
  }
})

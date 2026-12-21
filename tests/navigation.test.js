import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Euler } from 'three'
import { Pilot, destinations } from '../src/navigation.js'

test('each destination can be reached from every launch point without clipping a body', () => {
  for (const aspect of [16/9, 1, 390/844]) {
    for (const departure of destinations) {
      for (const destination of destinations) {
        const pilot = new Pilot()
        pilot.start(departure.id, aspect)
        pilot.flyTo(destination)
        let remaining = 600
        while (pilot.trip) {
          assert.ok(--remaining > 0)
          const before = pilot.rotation.clone()
          pilot.advance(1/60, false)
          assert.ok(pilot.rotation.angleTo(before) < .08)
          for (const b of destinations) {
            assert.ok(pilot.position.distanceTo(b.center) >= b.limit - 1e-6)
          }
        }
        const direction = destination.center.clone().sub(pilot.position).normalize()
        const camera = new Vector3(0,0,-1).applyQuaternion(pilot.rotation)
        assert.ok(camera.angleTo(direction) < .16, departure.name+' to '+destination.name)
        assert.equal(pilot.velocity.length(),0)
      }
    }
  }
})

test('manual flight can take over mid-turn without roll or a camera flip', () => {
  const pilot = new Pilot()
  pilot.start(7,1.65)
  pilot.flyTo(destinations[9])
  for (let i=0; i<60; i++) pilot.advance(1/60,false)
  const startingAngle = pilot.rotation.clone()
  pilot.steer(.04,.02)
  assert.equal(pilot.trip,null)
  assert.ok(startingAngle.angleTo(pilot.rotation)<.07)
  assert.ok(Math.abs(new Euler().setFromQuaternion(pilot.rotation,'YXZ').z)<1e-6)
})

test('six directions, boost, brake and collision limit', () => {
  const pilot = new Pilot()
  for(const key of ['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE']) {
    pilot.start(2,1.6)
    const before = pilot.position.clone()
    pilot.keys.add(key)
    pilot.advance(.05,false)
    assert.ok(before.distanceTo(pilot.position)>0)
    const base = pilot.velocity.length()
    pilot.keys.add('ShiftLeft')
    pilot.advance(.05,false)
    assert.ok(pilot.velocity.length()>base)
    pilot.stop()
    assert.equal(pilot.velocity.length(),0)
    assert.equal(pilot.keys.size,0)
  }
  pilot.start(2,1.6)
  pilot.rotation.identity()
  pilot.keys.add('KeyW').add('ShiftLeft')
  for(let i=0;i<200;i++) {
    pilot.advance(.1,true)
    assert.ok(pilot.position.length()>=destinations[2].limit-1e-6)
  }
})

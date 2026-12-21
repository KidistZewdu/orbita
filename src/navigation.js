import { CatmullRomCurve3, Euler, MathUtils, Quaternion, Vector3 } from 'three'
import { planets } from './planets.js'

const { clamp, smoothstep, damp } = MathUtils
const v = (x, y, z) => new Vector3(x, y, z)

// A deliberately compressed solar system. Unit distances are for flight,
// not ephemeris data. The same coordinates drive rendering and navigation.
const layout = [
  [-118, 26, -34, 4.3], [-62, 9, -42, 8], [0, 0, 0, 10], [125,-51,-65, 7],
  [-200, -30, -163, 25], [203, 13, -175, 20], [-321, 40, -260, 15], [-26, 15, -453, 14],
  [25, 8, -22, 3.45], [13.4, -1, 13, 1.56], [-169, 95, 16, 29],
]

const names = [...planets.map(p => p.name), 'Moon', 'Orbital Station', 'Sun']
export const destinations = layout.map(([x,y,z,radius], id) => ({
  id, name:names[id], center:v(x,y,z), radius, limit:radius * (id === 9 ? 1.18 : 1.085),
  tint: planets[id]?.tint ?? ['#bbc4d8','#77e6ff','#ffcb82'][id-8],
}))

export function distance(body, position) {
  return position.distanceTo(body.center)-body.radius
}
export function nearest(position) {
  return destinations.reduce((a,b) => distance(a,position) < distance(b,position) ? a : b)
}

// On portrait screens a wide orbit can pass closer to a different object
// (the Sun near Jupiter). Keep the destination while flying toward its disk.
export function flightLocation(pilot, current, closest) {
  if (closest===current) return current
  const toTarget=current.center.clone().sub(pilot.position)
  const range=toTarget.length()
  const direction=v(0,0,-1).applyQuaternion(pilot.rotation)
  const ahead=direction.dot(toTarget)
  if (ahead>0 && toTarget.dot(pilot.velocity)>0 &&
      toTarget.lengthSq()-ahead*ahead < (current.radius*1.3)**2) return current
  const d=closest.center.distanceTo(pilot.position)
  return d<closest.radius*6 || d<range*.45 ? closest : current
}

function arrival(body, aspect, departure) {
  // Arrive above the equator with the horizon clear of the spacecraft.
  const ratio = body.id === 5 ? Math.max(4.3, 5.6/aspect) : Math.max(3.42, 2.54/aspect)
  const offset = body.id === 2 ? v(0,.09,1) : v(-.11,.16,1)
  if (!departure) return offset.setLength(ratio*body.radius).add(body.center)

  // Enter orbit on the approach side. Flying over a destination to reach
  // a fixed viewpoint can force the camera to spin 180 degrees at arrival.
  const direction = departure.clone().sub(body.center)
  const distance = direction.length()
  const range = Math.min(ratio*body.radius, Math.max(1.66*body.radius, distance*.78))
  const yaw = Math.atan2(direction.x,direction.z)
  const slope = clamp(direction.y/distance,-.25,.44)
  offset.set(Math.sin(yaw), .18 + .6*slope, Math.cos(yaw)).normalize()
  if (body.id < 9) {
    const sunlight = destinations[10].center.clone().sub(body.center).normalize()
    const dot = offset.dot(sunlight)
    if (dot < .05) {
      // Favour a sunlit view without ever passing through the target.
      const tangent = sunlight.addScaledVector(offset,-dot).normalize()
      offset.addScaledVector(tangent,Math.min(.98,.05-dot)).normalize()
    }
  }
  return offset.setLength(range).add(body.center)
}

function protect(point, margin = 0) {
  for (const b of destinations) {
    const safe = b.limit + margin * b.radius
    if (point.distanceToSquared(b.center) < safe*safe) {
      const offset = point.clone().sub(b.center)
      if (offset.lengthSq() < 1e-9) offset.y = 1
      point.copy(b.center).add(offset.setLength(safe))
    }
  }
  return point
}

// Insert a detour whenever a segment would cross a planet. The final
// projection constraint covers spline overshoot and very short approaches.
export function route(start,end) {
  const delta = end.clone().sub(start)
  const lift = Math.min(39, delta.length()*.12)
  const bend = start.clone().lerp(end,.52).add(v(0,lift,0))
  const points = [start.clone(), protect(bend,.5), end.clone()]
  for (let k=0; k<18; k++) {
    let inserted = false
    for (let i=1; i<points.length && !inserted; i++) {
      const a = points[i-1], b = points[i], leg = b.clone().sub(a)
      for (const body of destinations) {
        const t = body.center.clone().sub(a).dot(leg) / leg.lengthSq()
        if (!(t>.001 && t<.999)) continue
        const closest = a.clone().addScaledVector(leg,t).sub(body.center)
        const radius = body.radius * (body.id===5 ? 2.5 : 1.35)
        if (closest.length() >= radius || closest.length() >= Math.min(a.distanceTo(body.center),b.distanceTo(body.center))*.999) continue
        if (closest.length() < .02) closest.set(0,1,0)
        const detour = closest.setLength(radius*1.32).add(body.center)
        points.splice(i,0,protect(detour,.28))
        inserted = true
        break
      }
    }
    if (!inserted) break
  }
  return new CatmullRomCurve3(points)
}

function bearing(from, body, lead = 0) {
  const direction = body.center.clone().sub(from)
  const range = direction.length()
  // Keep the target above the ship without aiming past distant planets.
  const pitchOffset = Math.min(.105, body.radius / range)
  const x = Math.asin(clamp(direction.y/range,-1,1))
  const y = Math.atan2(-direction.x,-direction.z)
  return new Quaternion().setFromEuler(new Euler(clamp(x-pitchOffset,-1.54,1.54),y-lead,0,'YXZ'))
}

export class Pilot {
  position = v(0,0,0)
  velocity = v(0,0,0)
  rotation = new Quaternion()
  keys = new Set()
  stick = {x:0,y:0}
  turn = 0
  bank = 0
  throttle = 0
  boost = 0
  trip = null
  elapsed = 0
  hold = false
  aspect = 1.7

  start(id,aspect) {
    const body = destinations[id]
    this.aspect = aspect
    this.stop()
    this.position.copy(arrival(body,aspect))
    const offset = id===2 ? Math.min(.32, aspect*aspect*.18) : .03
    this.rotation.copy(bearing(this.position,body,offset))
    this.bank = this.boost = this.throttle = 0
  }

  stop() {
    this.trip = null
    this.velocity.setScalar(0)
    this.release()
  }

  release() {
    this.stick.x = this.stick.y = 0
    this.turn = 0
    this.keys.clear()
  }

  flyTo(body) {
    this.stop()
    const end = arrival(body, this.aspect, this.position)
    // Pull back for a short orbital pass when already at this viewpoint.
    let curve
    if (this.position.distanceTo(end) < body.radius*.45) {
      const side = body.radius*1.7
      curve = new CatmullRomCurve3([this.position.clone(),end.clone().add(v(side,side*.5,0)),end.clone().add(v(0,side*.6,side*.55)),end])
    } else curve = route(this.position, end)
    this.trip = { body, curve, rotation:this.rotation.clone(), duration:3.1 + Math.min(4.7, Math.sqrt(curve.getLength())*.212), progress:0 }
    this.elapsed = 0
  }

  steer(horizontal, vertical) {
    if (this.trip) this.stop()
    const angles = new Euler().setFromQuaternion(this.rotation,'YXZ')
    angles.y -= horizontal
    angles.x = clamp(angles.x-vertical,-1.54,1.54)
    angles.z = 0
    this.rotation.setFromEuler(angles)
    this.turn = clamp(this.turn+horizontal*2.4,-1,1)
  }

  advance(dt,reduced) {
    if (this.hold) return
    this.elapsed += dt
    const before = this.position.clone()
    let roll = 0, boost = 0, throttle = 0
    if (this.trip) {
      const trip = this.trip
      const t = trip.progress = Math.min(1, this.elapsed / trip.duration)
      const phase = smoothstep(t,0,1)
      this.position.copy(protect(trip.curve.getPointAt(phase)))
      const look = bearing(this.position,trip.body)
      // Rotate about the vertical axis first so manual takeover never
      // inherits an unwanted roll on journeys that start facing away.
      const initial = new Euler().setFromQuaternion(trip.rotation,'YXZ')
      const angles = new Euler().setFromQuaternion(look,'YXZ')
      const blend = smoothstep(t,0,.32)
      const current = new Euler().setFromQuaternion(this.rotation,'YXZ')
      const shortest = a => Math.atan2(Math.sin(a),Math.cos(a))
      const desiredYaw = initial.y + shortest(angles.y-initial.y)*blend
      const desiredPitch = MathUtils.lerp(initial.x,angles.x,blend)
      current.y += clamp(shortest(desiredYaw-current.y),-dt*2.85,dt*2.85)
      current.x += clamp(desiredPitch-current.x,-dt*2.5,dt*2.5)
      current.z = 0
      this.rotation.setFromEuler(current)
      throttle = Math.sin(t*Math.PI)
      boost = throttle*throttle
      roll = Math.sin(t*Math.PI*2)*.08
      if (t>=1) this.stop()
    } else {
      const held = key => Number(this.keys.has(key))
      const turn = held('ArrowRight')-held('ArrowLeft')
      const tilt = held('ArrowDown')-held('ArrowUp')
      if (turn || tilt) this.steer(turn*dt*1.35, tilt*dt*1.15)
      const x = held('KeyD')-held('KeyA')+this.stick.x
      const y = held('KeyE')-held('KeyQ')
      const z = held('KeyS')-held('KeyW')+this.stick.y
      const move = v(x,y,z).clampLength(0,1).applyQuaternion(this.rotation)
      const ground = Math.max(0,distance(nearest(this.position),this.position))
      const speed = 3 + Math.min(27,ground*.68)
      boost = (held('ShiftLeft') || held('ShiftRight')) * move.length()
      move.multiplyScalar(speed*(1+boost*3.8))
      this.velocity.lerp(move, 1-Math.exp(-dt*5))
      // Small substeps prevent even the fastest boost from tunnelling.
      const steps = Math.max(1,Math.ceil(this.velocity.length()*dt/.65))
      for (let i=0;i<steps;i++) {
        protect(this.position.addScaledVector(this.velocity,dt/steps))
        this.position.clampLength(0,1050)
      }
      roll = clamp(x+turn+this.turn,-1,1)*.26
      this.turn *= Math.exp(-dt*5)
      throttle = Math.min(1,this.position.distanceTo(before)/Math.max(.001,dt*speed))
    }
    this.bank = damp(this.bank, reduced ? 0 : -roll,6,dt)
    this.throttle = damp(this.throttle, throttle,7,dt)
    this.boost = damp(this.boost,boost,5,dt)
  }
}

// Slowly overlapping voices sustain a D major pentatonic chord. Each has a
// different swell period, so there is no loop seam or shared downbeat.
const voices = [
  // frequency, peak gain, period in seconds, stereo position
  [73.42, 0.070, 29, 0],
  [146.83, 0.047, 19, -0.2],
  [219.8, 0.037, 23, -0.6],
  [220.2, 0.037, 31, 0.6],
  [329.63, 0.022, 41, 0.3],
  [369.99, 0.017, 53, -0.4],
  [493.88, 0.012, 37, 0.7],
  [659.25, 0.006, 47, -0.7],
]

const notes = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99]

function tone(ctx, destination, hz, level, pan) {
  const wave = ctx.createOscillator()
  const volume = ctx.createGain()
  const stereo = ctx.createStereoPanner()
  wave.frequency.value = hz
  volume.gain.value = level
  stereo.pan.value = pan
  wave.connect(volume).connect(stereo).connect(destination)
  wave.start()
  return { wave, gain: volume.gain }
}

function stereoNoise(ctx, seconds) {
  // Independent noise channels give the rush of air a wide stereo image.
  const noise = ctx.createBufferSource()
  noise.buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const samples = noise.buffer.getChannelData(channel)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  noise.loop = true
  return noise
}

function flightLayer(ctx, destination) {
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 180
  filter.Q.value = -3
  filter.connect(destination)
  const motor = tone(ctx, filter, 46, 0, 0)
  motor.wave.type = 'triangle'

  const noise = stereoNoise(ctx, 1)
  const air = ctx.createGain()
  air.gain.value = 0
  noise.connect(air).connect(filter)
  noise.start()
  return { motor, rush: air.gain, cutoff: filter.frequency }
}

// Wind gain and cutoff, rumble gain and cutoff, bass note (Hz) and gain.
const planetTones = [
  [0.012, 1520, 0.19, 112, 73.42, 0.042], // Mercury
  [0.145,  480, 0.38,  58, 41.20, 0.069], // Venus
  [0.095,  930, 0.32,  62, 36.71, 0.066], // Earth
  [0.051, 1320, 0.24,  91, 55.00, 0.048], // Mars
  [0.164,  740, 0.46,  45, 27.50, 0.082], // Jupiter
  [0.108, 1080, 0.37,  53, 30.87, 0.073], // Saturn
  [0.068, 1460, 0.23,  83, 61.74, 0.047], // Uranus
  [0.112, 1720, 0.35,  72, 46.25, 0.060], // Neptune
]

function planetLayer(ctx, destination) {
  const noise = stereoNoise(ctx, 4)
  function lowpass(hz) {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = hz
    const volume = ctx.createGain()
    volume.gain.value = 0
    noise.connect(filter).connect(volume).connect(destination)
    return { level: volume.gain, cutoff: filter.frequency }
  }
  const wind = lowpass(280)
  const rumble = lowpass(115)
  noise.start()
  const bass = tone(ctx, destination, 36.71, 0, 0)
  bass.wave.type = 'triangle'
  return { wind, rumble, bass }
}

export class Soundscape {
  enabled = false

  async setEnabled(on) {
    if (!this.ctx && !on) return false
    if (!this.ctx) {
      const ctx = this.ctx = new AudioContext()
      this.master = ctx.createGain()
      this.master.gain.value = 0
      this.master.connect(ctx.destination)
      for (const [hz, peak, period, pan] of voices) {
        const depthAmount = peak * (hz < 100 ? 0.3 : 0.5)
        const { gain } = tone(ctx, this.master, hz, peak - depthAmount, pan)
        const swell = ctx.createOscillator()
        const depth = ctx.createGain()
        swell.frequency.value = 1 / period
        depth.gain.value = pan < 0 ? -depthAmount : depthAmount
        swell.connect(depth).connect(gain)
        swell.start()
      }
    }

    clearTimeout(this.timer)
    const ctx = this.ctx
    if (!on) {
      this.flight(0)
      this.planet(0, 0)
    }
    this.enabled = on
    this.master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, on ? 0.4 : 0.055)
    if (on) {
      await ctx.resume()
    } else {
      // Suspend only after the fade has reached silence.
      this.timer = setTimeout(() => ctx.suspend(), 750)
    }
    return this.enabled
  }

  flight(intensity, boost = 0) {
    if (!this.enabled) return
    const speed = Math.round(intensity * 1000) / 1000
    const thrust = speed ? Math.round(boost * 1000) / 1000 : 0
    if (!speed && !this.engine) return
    const layer = this.engine ??= flightLayer(this.ctx, this.master)
    if (speed === layer.speed && thrust === layer.thrust) return
    layer.speed = speed
    layer.thrust = thrust
    const now = this.ctx.currentTime
    layer.motor.wave.frequency.setTargetAtTime(46 + 9 * speed + 18.42 * thrust, now, 0.14)
    layer.motor.gain.setTargetAtTime(speed * (0.055 + 0.021 * thrust), now, 0.1)
    layer.rush.setTargetAtTime(speed * (0.048 * speed + 0.055 * thrust), now, 0.09)
    layer.cutoff.setTargetAtTime(180 + 600 * speed + 950 * thrust, now, 0.12)
  }

  planet(air, depth, planetId = 2) {
    if (!this.enabled) return
    const breeze = Math.round(air * 1000) / 1000
    const below = Math.round(Math.sqrt(depth) * 1000) / 1000
    if (!breeze && !below && !this.interior) return
    const layer = this.interior ??= planetLayer(this.ctx, this.master)
    // Keep the current pitch during a fade to silence.
    const profile = breeze || below ? planetTones[planetId] ?? planetTones[2] : layer.profile
    if (breeze === layer.breeze && below === layer.below && profile === layer.profile) return
    layer.breeze = breeze
    layer.below = below
    const now = this.ctx.currentTime
    const [wind, skyHz, rumble, coreHz, hz, level] = profile
    if (profile !== layer.profile) {
      layer.bass.wave.frequency.setTargetAtTime(hz, now, 0.09)
    }
    layer.profile = profile
    layer.wind.level.setTargetAtTime(wind * breeze, now, 0.15)
    layer.wind.cutoff.setTargetAtTime(280 + (skyHz - 280) * breeze, now, 0.18)
    layer.rumble.level.setTargetAtTime(rumble * below, now, 0.2)
    layer.rumble.cutoff.setTargetAtTime(115 + (coreHz - 115) * below, now, 0.23)
    layer.bass.gain.setTargetAtTime(level * below, now, 0.2)
  }

  transition(index) {
    if (!this.enabled) return
    const now = this.ctx.currentTime
    const hz = notes[index] ?? notes[0]
    for (const pan of [-0.6, 0.6]) {
      const { wave, gain } = tone(this.ctx, this.master, hz + pan, 0, pan)
      gain.setValueAtTime(0, now)
      gain.linearRampToValueAtTime(0.026, now + 0.35)
      gain.exponentialRampToValueAtTime(0.00001, now + 4.5)
      wave.stop(now + 4.6)
    }
  }

  dispose() {
    if (!this.ctx) return
    clearTimeout(this.timer)
    this.enabled = false
    const ctx = this.ctx
    this.ctx = null
    this.engine = null
    this.interior = null
    this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.015)
    setTimeout(() => ctx.close(), 200)
  }
}

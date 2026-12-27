let audio: AudioContext | undefined;

/** Вызывай по нажатию: без него iPhone не разрешит звук, который прозвучит позже */
export function prepareSignal() {
  audio ??= new AudioContext();
  audio.resume().catch(() => {});
}

export function playSignal() {
  // На iPhone вибрации из браузера нет, остаётся звук
  navigator.vibrate?.([200, 100, 200]);
  if (audio?.state !== 'running') return;
  for (const delay of [0, 0.25, 0.5]) {
    const start = audio.currentTime + delay;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.3, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.2);
  }
}

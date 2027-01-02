let sharedContext: AudioContext | null = null;
let masterInputNode: GainNode | null = null;

function initAudioGraph(ctx: AudioContext): void {
  const input = ctx.createGain();
  input.gain.value = 0.9;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 12;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.12;

  input.connect(compressor);
  compressor.connect(ctx.destination);

  masterInputNode = input;
}

export function getAudioContext(): AudioContext {
  if (!sharedContext) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedContext = new AudioCtx();
    initAudioGraph(sharedContext);
  }
  if (sharedContext.state === 'suspended') {
    void sharedContext.resume();
  }
  return sharedContext;
}

export function getMasterInput(): AudioNode {
  const ctx = getAudioContext();
  if (!masterInputNode) {
    initAudioGraph(ctx);
  }
  return masterInputNode!;
}

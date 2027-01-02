let sharedContext: AudioContext | null = null;
let masterInputNode: GainNode | null = null;
let ambienceSendNode: GainNode | null = null;

function initAudioGraph(ctx: AudioContext): void {
  // スタジオ・マスタリング段（コンプレッサーでベース・ドラム・ギターを太く一体化する）
  const input = ctx.createGain();
  input.gain.value = 0.96;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -13;
  compressor.knee.value = 14;
  compressor.ratio.value = 3.6;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.14;

  const makeup = ctx.createGain();
  makeup.gain.value = 1.08;

  input.connect(compressor);
  compressor.connect(makeup);
  makeup.connect(ctx.destination);

  // ステレオ・ディレイ＆ホール残響センド（リードギターやエレピに立体感と色気を付与）
  const send = ctx.createGain();
  send.gain.value = 1.0;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 340;

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3400;

  const delayL = ctx.createDelay(1.0);
  delayL.delayTime.value = 0.19;
  const delayR = ctx.createDelay(1.0);
  delayR.delayTime.value = 0.285;

  const fbL = ctx.createGain();
  fbL.gain.value = 0.28;
  const fbR = ctx.createGain();
  fbR.gain.value = 0.25;

  const wetL = ctx.createGain();
  wetL.gain.value = 0.42;
  const wetR = ctx.createGain();
  wetR.gain.value = 0.42;

  send.connect(hp);
  hp.connect(lp);
  lp.connect(delayL);
  lp.connect(delayR);

  // クロス・ピンポンフィードバック
  delayL.connect(fbL);
  fbL.connect(delayR);
  delayR.connect(fbR);
  fbR.connect(delayL);

  if (typeof ctx.createStereoPanner === 'function') {
    const panL = ctx.createStereoPanner();
    panL.pan.value = -0.68;
    const panR = ctx.createStereoPanner();
    panR.pan.value = 0.68;
    delayL.connect(wetL);
    wetL.connect(panL);
    panL.connect(input);

    delayR.connect(wetR);
    wetR.connect(panR);
    panR.connect(input);
  } else {
    delayL.connect(wetL);
    wetL.connect(input);
    delayR.connect(wetR);
    wetR.connect(input);
  }

  masterInputNode = input;
  ambienceSendNode = send;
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

/** 全楽器が接続するスタジオ・マスターバス */
export function getMasterInput(): AudioNode {
  const ctx = getAudioContext();
  if (!masterInputNode) {
    initAudioGraph(ctx);
  }
  return masterInputNode!;
}

/** リードギター・エレピ・ハープシコード用のステレオ空間エフェクトセンド */
export function getAmbienceSend(): AudioNode {
  const ctx = getAudioContext();
  if (!ambienceSendNode) {
    initAudioGraph(ctx);
  }
  return ambienceSendNode!;
}

export async function ensureAudioReady(): Promise<AudioContext> {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
  return ctx;
}

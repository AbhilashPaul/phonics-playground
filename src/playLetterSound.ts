import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

let player: AudioPlayer | null = null;
let audioModeReady: Promise<void> | null = null;

function ensureAudioMode(): Promise<void> {
  if (!audioModeReady) {
    audioModeReady = setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    }).then(() => undefined);
  }
  return audioModeReady;
}

async function startClip(source: number): Promise<AudioPlayer> {
  await ensureAudioMode();
  if (!player) {
    player = createAudioPlayer(source);
  } else {
    player.replace(source);
  }
  await player.seekTo(0);
  player.play();
  return player;
}

export async function playLetterSound(source: number | undefined): Promise<boolean> {
  if (source == null) {
    console.warn('Missing letter sound clip');
    return false;
  }

  try {
    await startClip(source);
    return true;
  } catch (error) {
    console.warn('Could not play letter sound', error);
    return false;
  }
}

export async function playLetterSoundAndWait(source: number | undefined): Promise<boolean> {
  if (source == null) {
    console.warn('Missing letter sound clip');
    return false;
  }

  try {
    const active = await startClip(source);
    await waitForClipEnd(active);
    return true;
  } catch (error) {
    console.warn('Could not play letter sound', error);
    return false;
  }
}

function waitForClipEnd(active: AudioPlayer): Promise<void> {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      subscription.remove();
      resolve();
    }, 2500);

    const subscription = active.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) {
        clearTimeout(timeout);
        subscription.remove();
        resolve();
      }
    });
  });
}

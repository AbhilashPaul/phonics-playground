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

export async function playLetterSound(source: number | undefined): Promise<boolean> {
  if (source == null) {
    console.warn('Missing letter sound clip');
    return false;
  }

  try {
    await ensureAudioMode();
    if (!player) {
      player = createAudioPlayer(source);
    } else {
      player.replace(source);
    }
    await player.seekTo(0);
    player.play();
    return true;
  } catch (error) {
    console.warn('Could not play letter sound', error);
    return false;
  }
}

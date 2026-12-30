/** Microphone capture through getUserMedia and an AudioWorklet. No audio leaves the device. */

export interface Recording {
  samples: Float32Array;
  sampleRate: number;
}

export class MicrophoneError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MicrophoneError";
  }
}

function describeError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Microphone permission was refused. You can allow it in the browser settings, or use No mic.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "No microphone was found. You can plug one in, or use No mic.";
    case "NotReadableError":
      return "The microphone is busy in another app. Close it and try again, or use No mic.";
    default:
      return "The microphone could not be started. You can try again, or use No mic.";
  }
}

function concatenate(chunks: Float32Array[]): Float32Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const result = new Float32Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

/**
 * Record raw samples for `durationMs` milliseconds.
 * Call from a user gesture (click/tap); the permission prompt appears on the first call.
 */
export async function recordPitch(durationMs: number): Promise<Recording> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    throw new MicrophoneError(
      "This browser cannot record audio here. A secure context (https or localhost) is required.",
    );
  }

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch (error) {
    throw new MicrophoneError(describeError(error));
  }

  const context = new AudioContext();
  try {
    if (context.state === "suspended") await context.resume();
    await context.audioWorklet.addModule("/pitch-worklet.js");
    const source = context.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(context, "pitch-capture");
    const chunks: Float32Array[] = [];
    node.port.onmessage = (event: MessageEvent<Float32Array>) => {
      chunks.push(event.data);
    };
    source.connect(node);
    // The processor writes no output, so connecting to the destination only keeps it pulled.
    node.connect(context.destination);

    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, durationMs);
    });

    node.port.onmessage = null;
    source.disconnect();
    node.disconnect();
    return { samples: concatenate(chunks), sampleRate: context.sampleRate };
  } catch (error) {
    if (error instanceof MicrophoneError) throw error;
    throw new MicrophoneError(
      "The microphone could not be started. You can try again, or use No mic.",
    );
  } finally {
    stream.getTracks().forEach((track) => track.stop());
    void context.close().catch(() => {});
  }
}

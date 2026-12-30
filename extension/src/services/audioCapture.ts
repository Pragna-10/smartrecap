import type { AudioSourceType } from '../../../shared/types';

export interface CapturePermissionsResult {
  micGranted: boolean;
  tabAvailable: boolean;
  error?: string;
}

/**
 * Explicit user-initiated audio capture controller.
 * Never starts automatically. Clearly reports which sources are actually authorized.
 */
export class AudioCaptureController {
  private mediaRecorder: MediaRecorder | null = null;
  private activeStreams: MediaStream[] = [];
  private chunks: BlobPart[] = [];
  private isPaused = false;

  async start(params: {
    captureTab: boolean;
    captureMic: boolean;
    onChunkAvailable?: (chunk: Blob) => void;
  }): Promise<{ audioSource: AudioSourceType; warning?: string }> {
    this.cleanup();
    const streamsToMix: MediaStream[] = [];
    let hasTab = false;
    let hasMic = false;
    const warnings: string[] = [];

    if (params.captureTab) {
      try {
        // In extension UI (popup/sidepanel/dashboard), getDisplayMedia with audio captures tab/system audio with explicit user picker
        const tabStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        const audioTracks = tabStream.getAudioTracks();
        if (audioTracks.length > 0) {
          streamsToMix.push(new MediaStream(audioTracks));
          hasTab = true;
        } else {
          warnings.push('Selected tab/screen did not share audio.');
        }
        // Stop video track immediately since we only need audio
        tabStream.getVideoTracks().forEach((t) => t.stop());
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Tab audio permission denied';
        warnings.push(`Tab audio unavailable: ${msg}`);
      }
    }

    if (params.captureMic) {
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamsToMix.push(micStream);
        hasMic = true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Microphone permission denied';
        warnings.push(`Microphone unavailable: ${msg}`);
      }
    }

    if (streamsToMix.length === 0) {
      throw new Error(
        warnings.length > 0
          ? warnings.join(' ')
          : 'No audio source was authorized. Please grant microphone or tab audio permission.'
      );
    }

    this.activeStreams = streamsToMix;

    // Mix streams if both tab & mic are active
    let finalStream: MediaStream;
    if (streamsToMix.length === 1) {
      finalStream = streamsToMix[0];
    } else {
      const ctx = new AudioContext();
      const dest = ctx.createMediaStreamDestination();
      for (const s of streamsToMix) {
        ctx.createMediaStreamSource(s).connect(dest);
      }
      finalStream = dest.stream;
    }

    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : 'audio/webm';

    this.mediaRecorder = new MediaRecorder(finalStream, { mimeType });
    this.chunks = [];
    this.isPaused = false;

    this.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        this.chunks.push(ev.data);
        params.onChunkAvailable?.(ev.data);
      }
    };

    this.mediaRecorder.start(4000); // 4s timeslice for live chunking

    const audioSource: AudioSourceType =
      hasTab && hasMic ? 'tab_and_mic' : hasTab ? 'tab' : 'microphone';

    return {
      audioSource,
      warning: warnings.length > 0 ? warnings.join(' ') : undefined,
    };
  }

  pause() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
      this.isPaused = true;
    }
  }

  resume() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
      this.isPaused = false;
    }
  }

  async stop(): Promise<Blob | null> {
    if (!this.mediaRecorder) {
      this.cleanup();
      return null;
    }

    const recorder = this.mediaRecorder;
    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(this.chunks, { type: recorder.mimeType || 'audio/webm' }));
      };
      if (recorder.state !== 'inactive') {
        recorder.stop();
      } else {
        resolve(new Blob(this.chunks, { type: recorder.mimeType || 'audio/webm' }));
      }
    });

    this.cleanup();
    return blob;
  }

  getPaused(): boolean {
    return this.isPaused;
  }

  private cleanup() {
    for (const stream of this.activeStreams) {
      stream.getTracks().forEach((t) => t.stop());
    }
    this.activeStreams = [];
    this.mediaRecorder = null;
    this.isPaused = false;
  }
}

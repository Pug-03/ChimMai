import type { MutableRefObject, RefObject } from "react";
import { PHOTO_STEPS, type PhotoKey } from "../../lib/capture";

/**
 * Hidden file inputs, kept mounted whatever step is on screen:
 * `<key>-cam` opens the native camera (used when the in-app camera can't run),
 * `<key>-gal` backs the in-app camera's "pick from device", and the audio
 * input backs "upload a sound file".
 */
export default function CaptureInputs({
  photoInputs,
  audioInput,
  onPhoto,
  onAudio,
}: {
  photoInputs: MutableRefObject<Record<string, HTMLInputElement | null>>;
  audioInput: RefObject<HTMLInputElement>;
  onPhoto: (key: PhotoKey, file: File | undefined) => void;
  onAudio: (file: File | undefined) => void;
}) {
  return (
    <>
      {PHOTO_STEPS.map((s) => (
        <span key={s.key}>
          <input
            ref={(el) => {
              photoInputs.current[`${s.key}-cam`] = el;
            }}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onPhoto(s.key, e.target.files?.[0])}
          />
          <input
            ref={(el) => {
              photoInputs.current[`${s.key}-gal`] = el;
            }}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onPhoto(s.key, e.target.files?.[0])}
          />
        </span>
      ))}
      <input
        ref={audioInput}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => onAudio(e.target.files?.[0])}
      />
    </>
  );
}

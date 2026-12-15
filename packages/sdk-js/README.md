# @convbased/sdk

Browser SDK for real-time voice conversion, file conversion, and text-to-speech.

```bash
npm install @convbased/sdk
```

For a browser page without a bundler, load the [CDN build](https://cdn.weights.chat/sdk/convbased-sdk.global.js) as a script. It exposes `window.Convbased`. See the [H5 example](https://github.com/Convbased/convbased-sdk/blob/main/examples/h5/index.html).

## Authentication

Keep your API key on the backend. The browser uses short-lived SDK tokens bound to a client, scopes and resource. Voice conversion also requires a one-time signaling ticket, which the SDK requests automatically.

| Method | Required scopes | Resource |
| --- | --- | --- |
| `startVoiceChange` | `realtime` | Selected `vc_model` |
| `convertFile` | `realtime`, `file_inference` | Selected `vc_model` |
| `getFileInferenceTask` | `file_inference` | Original `vc_model` |
| `textToSpeech` | `tts` | `tts` |

Implement `/api/convbased/sdk-token` on your backend, authenticate the caller, and authorize the requested scopes and resource before issuing a token. The SDK caches tokens and calls `tokenProvider` when a refresh is needed.

```ts
import { Convbased, type SdkAuthentication } from "@convbased/sdk";

const auth: SdkAuthentication = {
	clientId: "example.browser",
	tokenProvider: async (request) => {
		const response = await fetch("/api/convbased/sdk-token", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(request),
		});
		if (!response.ok) throw new Error("Token request failed");
		return (await response.json()).access_token;
	},
};
```

For a non-refreshing session, use `auth: { clientId, sessionToken }` instead.

## Real-time voice conversion

Start from a user action on HTTPS or localhost so the browser can request microphone access and play the result.

```ts
const session = await Convbased.startVoiceChange({
	auth,
	modelId: "model_xxx",
	output: document.querySelector("audio")!,
	preferences: { pitch: 0, rms_mix_rate: 0.25 },
	onStatus: (status) => console.log(status), // "connecting" → "live" → "ended"
	onError: (error) => console.error(error),
});

session.setPitch(2);
document.querySelector("#stop")!.addEventListener("click", () => session.stop(), { once: true });
```

`startVoiceChange()` resolves when the service is ready. The remote track can arrive before or after that signal. Until it arrives, `session.stream` is `null`. Pass a callback as `output` to receive the `MediaStream` as soon as it arrives.

Pass an existing `MediaStream` as `input` to skip microphone capture. Stopping the session also stops its input tracks. Pass `input.clone()` if you need to keep the original stream.

Use `session.update({ pitch: 12, dynamic_f0: true })` to vary the pitch shift with the input frequency. See [VoicePreferences](src/types.ts) for the default curve and custom control points.

## File conversion

`convertFile()` opens a temporary WebRTC session on HTTPS or localhost. It requests microphone access and sends a microphone track. The service converts the file you pass in `file`. The SDK closes the session when the call finishes or fails.

Generate a new task ID for each conversion. Save it with the model ID before submitting so you can recover the result after a disconnect.

```ts
const file = fileInput.files?.[0];
if (!file) throw new Error("Choose an audio file first.");

const modelId = "model_xxx";
const taskId = crypto.randomUUID();
// Save modelId and taskId in your application here.
const { url } = await Convbased.convertFile({
	auth,
	modelId,
	taskId,
	file,
	preferences: { pitch: 2, f0_method: "rmvpe" },
	onProgress: (progress) => console.log(progress),
});
```

The result contains a presigned download URL.

### Cancellation and recovery

Aborting a conversion requests cancellation. On a connected `ConvbasedClient`, call `stopTask(taskId)` to cancel one file task. **Calling `stopTask()` without an ID cancels every running and queued file task in that session.** Check for `executionStopped: true` to confirm execution has ended.

If the wait times out or the connection drops, the SDK throws `TASK_EXECUTION_UNKNOWN`. Look up the original task with the same token provider. The lookup requires no microphone or live connection.

```ts
import { ConvbasedClient } from "@convbased/sdk";

const client = new ConvbasedClient({ auth });
const task = await client.getFileInferenceTask(modelId, taskId);
console.log(task?.status, task?.downloadUrl);
```

The query returns `null` if there is no record. For `accepted` or `unknown`, query again later without resubmitting. The final states are `success`, `failure` and `cancelled`.

## Text-to-speech

This example uses a voice sample and its transcript. For speech without a reference in `general` mode, omit both `voice` and `promptText`. A completed job can return `url: null` if the service could not sign a playback link. Clear the previous source in that case.

```ts
const result = await Convbased.textToSpeech({
	auth,
	voice: referenceFile, // File/Blob or an uploaded { key }.
	promptText: referenceTranscript, // what the reference voice says
	text: "This is a synthesized speech sample.",
	mode: "general", // "general" | "advanced"
	onProgress: (status, queuePosition) => console.log(status, queuePosition),
});

const audio = document.querySelector<HTMLAudioElement>("#tts")!;
if (result.url) {
	audio.src = result.url;
} else {
	audio.removeAttribute("src");
	audio.load();
	console.warn("Speech synthesis finished without a playback URL.");
}
```

Use `TtsClient.getModes()` to discover each mode's reference, transcript, context, and billing requirements. Pass `voices` for ordered references and `promptText` for a reference transcript. Results include `billingQuantity`, `billingUnit`, and optional subtitle timing.

## Audio uploads

Source and reference audio must be at most 100 MB and have a `mp3`, `wav`, `ogg`, `flac`, `m4a`, or `aac` filename extension. Unnamed blobs use `audio.wav`; wrap a blob in a `File` to supply its actual filename.

## Lower-level clients

Authentication failures raise `SdkAuthError`. For service refusals, check `SdkServiceError` for `code`, `meter`, `retryable`, `resetAt` and, for file tasks, `taskId`. A live refusal closes the connection and stops both tracks. A file-task refusal ends only that task's wait. The SDK does not reconnect or resubmit work after a refusal.

Use `ConvbasedClient` for session events and custom signaling endpoints, or `TtsClient` for the TTS job lifecycle. Both are exported from the package entry point. API types are in [src/convbased.ts](src/convbased.ts), [src/types.ts](src/types.ts), and [src/tts.ts](src/tts.ts).

See the [TypeScript examples](https://github.com/Convbased/convbased-sdk/tree/main/examples/vanilla-ts/).

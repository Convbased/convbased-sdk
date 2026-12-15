// This browser example requires @convbased/sdk and WebRTC.
// Run `npm run build` at the repository root before using a local SDK build.
// Start the session from a click handler so the browser can play the output.
//
//   import { runDemo } from "./main";
//   document.getElementById("start")!.addEventListener("click", async () => {
//     const session = await runDemo({
//       auth: {
//         clientId: "example.browser",
//         tokenProvider: async (request) => {
//           const response = await fetch("/api/convbased/sdk-token", {
//             method: "POST",
//             headers: { "content-type": "application/json" },
//             body: JSON.stringify(request),
//           });
//           if (!response.ok) throw new Error("token provider failed");
//           return (await response.json()).access_token;
//         },
//       },
//       modelId: "model_xxx",
//       audioEl: document.querySelector("audio")!,
//     });
//     document.getElementById("stop")!.addEventListener("click", () => session.stop());
//   });

import {
	Convbased,
	type SdkAuthOptions,
	type VoiceSession,
} from "@convbased/sdk";

export interface DemoOptions {
	auth: SdkAuthOptions;
	modelId: string;
	audioEl: HTMLAudioElement;
}

export async function runDemo(opts: DemoOptions): Promise<VoiceSession> {
	// The SDK opens the microphone and plays the converted stream through audioEl.
	const session = await Convbased.startVoiceChange({
		auth: opts.auth,
		modelId: opts.modelId,
		output: opts.audioEl,
		preferences: { pitch: 0, rms_mix_rate: 0.25, f0_autotune: false },
		onStatus: (status) => console.log(`[convbased] ${status}`),
		onError: (err) => console.error("[convbased] error:", err),
	});

	// Pitch changes apply immediately. Call session.stop() to release the microphone.
	session.setPitch(2);
	return session;
}

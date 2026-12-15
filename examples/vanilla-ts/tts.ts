// Pass a voice sample, its transcript and the text to synthesize.
// A completed job can return a storage key without a signed playback URL.
//
//   import { runTtsDemo } from "./tts";
//   document.getElementById("synth")!.addEventListener("click", () =>
//     runTtsDemo({
//       auth,
//       referenceFile: fileInput.files![0],
//       referenceTranscript: transcriptInput.value,
//       text: textArea.value,
//       audioEl: document.querySelector("audio")!,
//     }),
//   );

import { Convbased, type SdkAuthOptions } from "@convbased/sdk";

export interface TtsDemoOptions {
	auth: SdkAuthOptions;
	referenceFile: Blob;
	referenceTranscript: string;
	text: string;
	audioEl: HTMLAudioElement;
}

export async function runTtsDemo(opts: TtsDemoOptions): Promise<void> {
	// The SDK uploads the reference before submitting the job.
	const result = await Convbased.textToSpeech({
		auth: opts.auth,
		voice: opts.referenceFile,
		promptText: opts.referenceTranscript,
		text: opts.text,
		mode: "general",
		onProgress: (status, queuePosition) =>
			console.log(`[tts] ${status}`, queuePosition ? `queue #${queuePosition}` : ""),
	});

	console.log(
		`[tts] done — ${result.billingQuantity} ${result.billingUnit.toLowerCase()}, ${result.audioDurationSec.toFixed(2)}s, ` +
			`charged ${result.amountCharged} (balance ${result.balanceAfter})`,
	);

	if (!result.url) {
		opts.audioEl.removeAttribute("src");
		opts.audioEl.load();
		console.warn("Speech synthesis finished without a playback URL.");
		return;
	}

	opts.audioEl.src = result.url;
	void opts.audioEl.play();
}

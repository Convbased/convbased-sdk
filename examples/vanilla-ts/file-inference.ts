// File conversion opens a temporary WebRTC session with microphone access.
// Save the task ID and model ID before submitting to recover a lost result.
//
//   import { runFileInferenceDemo } from "./file-inference";
//   const taskId = crypto.randomUUID();
//   runFileInferenceDemo({
//     auth,
//     modelId: "model_xxx",
//     taskId,
//     sourceFile: fileInput.files![0],
//   }).then((url) => console.log("converted:", url));

import { Convbased, type SdkAuthOptions } from "@convbased/sdk";

export interface FileInferenceDemoOptions {
	auth: SdkAuthOptions;
	modelId: string;
	taskId?: string;
	sourceFile: Blob; // the audio to convert
}

export async function runFileInferenceDemo(
	opts: FileInferenceDemoOptions,
): Promise<string> {
	const { url } = await Convbased.convertFile({
		auth: opts.auth,
		modelId: opts.modelId,
		taskId: opts.taskId,
		file: opts.sourceFile,
		preferences: { pitch: 0, f0_method: "rmvpe" },
		onProgress: (progress) =>
			console.log(`[file-inference] ${(progress * 100).toFixed(0)}%`),
	});
	console.log("[file-inference] done:", url);
	return url;
}

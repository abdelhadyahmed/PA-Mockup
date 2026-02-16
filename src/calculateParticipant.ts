import * as vscode from "vscode";

export function regisisterCalculateParticipant(context: vscode.ExtensionContext) {
	const participant = vscode.chat.createChatParticipant("calc", async (request, context, response, token) => {
		const userMathimatical = request.prompt;
		response.progress("reading what you are sending...")
		const chatModels = await vscode.lm.selectChatModels({ family: "gpt-5" });
		const messages = [
			vscode.LanguageModelChatMessage.User(userMathimatical)
		];
		const chatRequest = await chatModels[0].sendRequest(messages, undefined, token);
		for await (const token of chatRequest.text) {
			response.markdown(token);
		}
	});
	context.subscriptions.push(participant);
}
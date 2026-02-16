import * as vscode from "vscode";
import { CentralPanel } from "./panels/central_panel";

export function activate(context: vscode.ExtensionContext) {
	const provider = new CentralPanel(context.extensionUri);
	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(CentralPanel.viewType, provider, {
			webviewOptions: { retainContextWhenHidden: true },
		}),
	);

	const disposable = vscode.commands.registerCommand(`sample.webview`, async () => {
		await vscode.commands.executeCommand(
			"workbench.view.extension.sampleBottomPanel",
		);
		await vscode.commands.executeCommand(`${CentralPanel.viewType}.focus`);
	});
	context.subscriptions.push(disposable);
	void vscode.window.showInformationMessage(
		`${context.extension.id} Activated!`,
	);
}

export function deactivate() { }
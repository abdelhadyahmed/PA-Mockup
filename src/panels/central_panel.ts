import {
  Webview,
  WebviewView,
  WebviewViewProvider,
  Uri,
} from "vscode";
import { getUri, getNonce } from "../utils/webview_utils";

/**
 * This class manages the state and behavior of Central webview panels.
 *
 * It contains all the data and methods for:
 *
 * - Creating and rendering Central webview panels
 * - Properly cleaning up and disposing of webview resources when the panel is closed
 * - Setting the HTML (and by proxy CSS/JavaScript) content of the webview panel
 * - Setting message listeners so data can be passed between the webview and extension
 */
export class CentralPanel {
  public static readonly viewType = "sample.webviewView";
  private _view?: WebviewView;
  private readonly _extensionUri: Uri;

  public constructor(extensionUri: Uri) {
    this._extensionUri = extensionUri;
  }

  public resolveWebviewView(webviewView: WebviewView) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        Uri.joinPath(this._extensionUri, "extension"),
        Uri.joinPath(this._extensionUri, "src", "webview", "dist"),
      ],
    };

    webviewView.webview.html = this._getWebviewContent(
      webviewView.webview,
      this._extensionUri,
    );
  }

  public show(preserveFocus: boolean = false) {
    this._view?.show(preserveFocus);
  }

  /**
   * Defines and returns the HTML that should be rendered within the webview panel.
   *
   * @remarks This is also the place where references to the React webview build files
   * are created and inserted into the webview HTML.
   *
   * @param webview A reference to the extension webview
   * @param extensionUri The URI of the directory containing the extension
   * @returns A template string literal containing the HTML that should be
   * rendered within the webview panel
   */
  private _getWebviewContent(
    webview: Webview,
    extensionUri: Uri,
    route: string = "/",
  ) {
    // const isProduction = context.extensionMode === ExtensionMode.Production;

    // The CSS file from the React build output
    const stylesUri = getUri(webview, extensionUri, [
      "src",
      "webview",
      "dist",
      "assets",
      "index.css",
    ]);
    // The JS file from the React build output
    const scriptUri = getUri(webview, extensionUri, [
      "src",
      "webview",
      "dist",
      "assets",
      "index.js",
    ]);

    const nonce = getNonce();
    // Tip: Install the es6-string-html VS Code extension to enable code highlighting below
    return /*html*/ `
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <meta http-equiv="Content-Security-Policy" content="default-src *;
                                img-src * 'self' data: https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' *;
                                style-src  'self' 'unsafe-inline' *">
              <link rel="stylesheet" type="text/css" href="${stylesUri}">
              <title>Hello World</title>
              <script nonce='${nonce}'>
                window.route = "${route}";
              </script>
            </head>
            <body class="theme-vscode-common">
              <div id="root" style="height:100vh; width:100vw"></div>
              <script type="module" nonce="${nonce}" src="${scriptUri}"></script>
            </body>
          </html>
        `;
  }
}

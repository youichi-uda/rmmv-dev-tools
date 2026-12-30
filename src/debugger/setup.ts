import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { t } from '../i18n';
import { addJsoncItems, parseJsonc, setJsonc } from '../util/jsonc';

/**
 * Resolves the nw.exe / Game.exe path for MV.
 * MV projects typically have Game.exe in the project root,
 * or the MV editor install folder contains nw.exe directly.
 */
export async function resolveNwExePath(projectRoot?: string): Promise<string | undefined> {
  // First, check project root for Game.exe / nw.exe / Game.app (MV project structure)
  if (projectRoot) {
    const candidates = process.platform === 'darwin'
      ? [
          path.join(projectRoot, 'Game.app', 'Contents', 'MacOS', 'nwjs'),
          path.join(projectRoot, 'Game.app'),
        ]
      : [
          path.join(projectRoot, 'Game.exe'),
          path.join(projectRoot, 'nw.exe'),
        ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  // Check configured install path
  const config = vscode.workspace.getConfiguration('rmmv');
  let installPath: string = config.get('rmmvInstallPath', '');

  if (installPath) {
    const nwExe = findNwExe(installPath);
    if (nwExe) return nwExe;
    // Configured path is invalid — fall through to prompt
    vscode.window.showWarningMessage(t('debugger.nwExeNotFound', installPath));
  }

  // Explain what we need before showing the folder picker
  await vscode.window.showInformationMessage(t('debugger.selectInstallFolderPrompt'));

  // Ask user to select the RMMV install folder
  const selected = await vscode.window.showOpenDialog({
    canSelectFolders: true,
    canSelectFiles: false,
    canSelectMany: false,
    openLabel: t('debugger.selectInstallFolder'),
    title: t('debugger.selectInstallFolderTitle'),
  });

  if (!selected || selected.length === 0) {
    return undefined;
  }

  const selectedPath = selected[0].fsPath;
  const nwExe = findNwExe(selectedPath);

  if (!nwExe) {
    vscode.window.showErrorMessage(t('debugger.nwExeNotFoundSelected', selectedPath));
    return undefined;
  }

  // Save the path to settings
  await config.update('rmmvInstallPath', selectedPath, vscode.ConfigurationTarget.Global);
  return nwExe;
}

/**
 * Searches for NW.js executable in common MV locations within a folder.
 * Checks platform-appropriate paths (macOS .app bundles vs Windows .exe).
 */
function findNwExe(folder: string): string | undefined {
  const candidates = process.platform === 'darwin'
    ? [
        path.join(folder, 'nwjs.app', 'Contents', 'MacOS', 'nwjs'),
        path.join(folder, 'Game.app', 'Contents', 'MacOS', 'nwjs'),
        path.join(folder, 'nwjs-mac-test', 'nwjs.app', 'Contents', 'MacOS', 'nwjs'),
        path.join(folder, 'nwjs-mac', 'nwjs.app', 'Contents', 'MacOS', 'nwjs'),
      ]
    : [
        path.join(folder, 'nw.exe'),
        path.join(folder, 'Game.exe'),
        path.join(folder, 'nwjs-win-test', 'game.exe'),  // MV testplay (no embedded package.json)
        path.join(folder, 'nwjs-win-test', 'nw.exe'),
        path.join(folder, 'nwjs-win', 'nw.exe'),
        path.join(folder, 'nwjs-win', 'Game.exe'),        // Deploy-only (has embedded www/ structure)
      ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

/**
 * Generates launch.json for NW.js debugger attachment.
 */
export async function setupDebugger(workspaceFolder: vscode.WorkspaceFolder): Promise<void> {
  const root = workspaceFolder.uri.fsPath;
  const vscodeDir = path.join(root, '.vscode');
  const launchPath = path.join(vscodeDir, 'launch.json');

  // Ensure .vscode directory exists
  if (!fs.existsSync(vscodeDir)) {
    fs.mkdirSync(vscodeDir, { recursive: true });
  }

  // Resolve the nw.exe path
  const nwExePath = await resolveNwExePath(root);
  if (!nwExePath) {
    return;
  }

  // Read an existing launch.json. It may have comments; when it cannot be read, leave it alone.
  let launchText = '';
  let existing: { configurations?: { type?: string; request?: string; name?: string }[] } = {};
  if (fs.existsSync(launchPath)) {
    launchText = fs.readFileSync(launchPath, 'utf-8');
    try {
      if (launchText.trim() !== '') existing = parseJsonc(launchText) as typeof existing;
    } catch (e) {
      vscode.window.showErrorMessage(t('debugger.unreadable', e instanceof Error ? e.message : String(e)));
      return;
    }
    const at = (Array.isArray(existing.configurations) ? existing.configurations : []).findIndex(
      c => (c.type === 'chrome' || c.type === 'nwjs' || c.type === 'rmmv') && c.request === 'launch' && c.name?.includes('RMMV')
    );
    if (at >= 0) {
      fs.writeFileSync(launchPath, setJsonc(launchText, ['configurations', at, 'runtimeExecutable'], nwExePath), 'utf-8');
      vscode.window.showInformationMessage(t('debugger.updated'));
      await warnIfDebugPortInPackageJson(root);
      return;
    }
  }

  const launchConfig = {
    version: '0.2.0',
    configurations: [
      {
        type: 'rmmv',
        request: 'launch',
        name: 'RMMV Testplay (Debug)',
        runtimeExecutable: nwExePath,
        port: 9222,
        webRoot: '${workspaceFolder}',
      },
      {
        type: 'rmmv',
        request: 'attach',
        name: 'Attach to RMMV Testplay',
        port: 9222,
        webRoot: '${workspaceFolder}',
      },
    ],
  };

  // Add to an existing launch.json, and keep everything that is in it
  if (launchText.trim() !== '') {
    try {
      fs.writeFileSync(launchPath, addJsoncItems(launchText, 'configurations', launchConfig.configurations), 'utf-8');
    } catch (e) {
      vscode.window.showErrorMessage(t('debugger.unreadable', e instanceof Error ? e.message : String(e)));
      return;
    }
    vscode.window.showInformationMessage(t('debugger.addedToExisting'));
    await warnIfDebugPortInPackageJson(root);
    return;
  }

  fs.writeFileSync(launchPath, JSON.stringify(launchConfig, null, 2), 'utf-8');
  vscode.window.showInformationMessage(t('debugger.created'));
  await warnIfDebugPortInPackageJson(root);
}

/**
 * The debug port is passed when the runtime is launched, so setup never writes
 * it into the project's package.json; it is used only while debugging.
 * This strips any leftover that the debugger setup of an older version wrote
 * there. Shared by "Prepare for Release" and the one-click fix offered at setup.
 */
function stripDebugPort(root: string): 'removed' | 'absent' | 'nopkg' | 'error' {
  const pkgPath = path.join(root, 'package.json');
  if (!fs.existsSync(pkgPath)) return 'nopkg';
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    const currentArgs: string = pkg['chromium-args'] || '';
    if (!currentArgs.includes('remote-debugging-port')) return 'absent';
    const cleaned = currentArgs
      .replace(/--remote-debugging-port=\d+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned) {
      pkg['chromium-args'] = cleaned;
    } else {
      delete pkg['chromium-args'];
    }
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf-8');
    return 'removed';
  } catch {
    return 'error';
  }
}

/**
 * Setup does not change the project's package.json. If an older version left a
 * debug setting there, offer to remove it now; a leftover port is carried into a macOS
 * build exported from RPG Maker MV, so it does not belong in the project.
 */
async function warnIfDebugPortInPackageJson(root: string): Promise<void> {
  const pkgPath = path.join(root, 'package.json');
  if (!fs.existsSync(pkgPath)) return;
  let present = false;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    present = String(pkg['chromium-args'] || '').includes('remote-debugging-port');
  } catch {
    return;
  }
  if (!present) return;
  const removeLabel = t('debugger.portInPackageJson.remove');
  const choice = await vscode.window.showWarningMessage(t('debugger.portInPackageJson'), removeLabel);
  if (choice === removeLabel) {
    vscode.window.showInformationMessage(
      stripDebugPort(root) === 'removed' ? t('release.done') : t('release.error')
    );
  }
}

/**
 * On project open: if an older version left the debug setting in package.json
 * AND this project has a debugger config this extension created, offer to remove
 * it once — so people who only updated the extension (without re-running setup)
 * still find out. Shown at most once per project per version; the user's own
 * arguments are kept (only the debug port is removed).
 */
export async function warnLeftoverDebugPortOnOpen(
  context: vscode.ExtensionContext,
  workspaceFolder: vscode.WorkspaceFolder
): Promise<void> {
  const root = workspaceFolder.uri.fsPath;
  const launchPath = path.join(root, '.vscode', 'launch.json');
  if (!fs.existsSync(launchPath)) return;
  let ours = false;
  try {
    const launch = parseJsonc(fs.readFileSync(launchPath, 'utf-8')) as { configurations?: { type?: string; name?: string }[] };
    ours = (launch.configurations ?? []).some(
      c => (c.type === 'rmmv' || c.type === 'chrome' || c.type === 'nwjs') && typeof c.name === 'string' && c.name.includes('RMMV')
    );
  } catch {
    return;
  }
  if (!ours) return;
  const pkgPath = path.join(root, 'package.json');
  if (!fs.existsSync(pkgPath)) return;
  let present = false;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    present = String(pkg['chromium-args'] || '').includes('remote-debugging-port');
  } catch {
    return;
  }
  if (!present) return;
  // Show at most once per project per extension version.
  const version = context.extension?.packageJSON?.version ?? '';
  const key = `debugPortNotice:${version}:${root}`;
  if (context.globalState.get(key)) return;
  try { await context.globalState.update(key, true); } catch { /* best-effort: avoid an unhandled rejection */ }
  const removeLabel = t('debugger.portInPackageJson.remove');
  const choice = await vscode.window.showWarningMessage(t('debugger.portInPackageJson'), removeLabel);
  if (choice === removeLabel) {
    vscode.window.showInformationMessage(
      stripDebugPort(root) === 'removed' ? t('release.done') : t('release.error')
    );
  }
}

/**
 * Removes the debug setting from package.json to prepare the project for release.
 */
export async function prepareRelease(workspaceFolder: vscode.WorkspaceFolder): Promise<void> {
  switch (stripDebugPort(workspaceFolder.uri.fsPath)) {
    case 'nopkg':
      vscode.window.showWarningMessage(t('release.noPackageJson'));
      break;
    case 'absent':
      vscode.window.showInformationMessage(t('release.alreadyClean'));
      break;
    case 'removed':
      vscode.window.showInformationMessage(t('release.done'));
      break;
    default:
      vscode.window.showErrorMessage(t('release.error'));
  }
}

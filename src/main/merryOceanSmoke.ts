import type { BrowserWindow } from 'electron';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const delay = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Isolated visual QA only: exercises production controls, never a model or media service. */
export async function captureMerryOceanSmoke(window: BrowserWindow, directory: string): Promise<void> {
  const output = resolve(directory);
  await mkdir(output, { recursive: true });
  const errors: string[] = [];
  window.webContents.on('console-message', (_event, level, message) => {
    if (level === 3) errors.push(message.replace(/https?:\/\/\S+/gu, '[url]'));
  });
  const js = <T>(source: string) => window.webContents.executeJavaScript(source, true) as Promise<T>;
  const capture = async (name: string) => {
    await js(`new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))`);
    await delay(150);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const image = await window.webContents.capturePage();
      const pixels = image.toBitmap();
      const colors = new Set<string>();
      for (let offset = 0; offset + 3 < pixels.length && colors.size < 32; offset += 4092) {
        colors.add(pixels.subarray(offset, offset + 3).toString('hex'));
      }
      if (colors.size >= 32) {
        await writeFile(join(output, name), image.toPNG());
        return;
      }
      await delay(250);
    }
    throw new Error(`Blank or stale compositor capture: ${name}`);
  };
  const waitFor = async (source: string) => {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (await js<boolean>(source)) return;
      await delay(100);
    }
    throw new Error(`Merry UI did not reach expected state: ${source}`);
  };
  const palette = await js<Record<string, string>>(`(() => {
    const s = getComputedStyle(document.documentElement);
    return Object.fromEntries(['--bg', '--panel', '--studio-muted', '--glass-surface'].map(k => [k, s.getPropertyValue(k).trim()]));
  })()`);
  if (palette['--bg'] !== '#082b46' || palette['--panel'] !== '#0c3b57') {
    throw new Error('Ocean theme did not load');
  }
  await waitFor(`document.fonts.status === 'loaded'`);
  await capture('01-home.png');
  await js(`document.querySelector('[title="切换主题"]')?.click()`);
  await waitFor(`document.documentElement.dataset.theme === 'light'`);
  if (await js<string>(`getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()`) !== '#e8f5fc') throw new Error('Light ocean theme did not load');
  await capture('07-light-theme.png');
  await js(`document.querySelector('[title="切换主题"]')?.click()`);
  await waitFor(`document.documentElement.dataset.theme === 'dark'`);
  window.setSize(760, 800, false);
  await delay(250);
  await capture('02-home-narrow.png');
  window.setSize(1440, 1000, false);
  await delay(200);
  const samplePromise = js<{ transform: string; phase: string; time: number }[]>(`new Promise((resolve) => {
    const samples=[]; const started=performance.now();
    document.querySelector('.project-item')?.click();
    function sample() {
      const i=document.querySelector('.merry-island-atlas');
      if (i) {
        const transform=getComputedStyle(i).transform;
        const phase=document.querySelector('.pixel-page-transition')?.getAttribute('data-phase') ?? '';
        if (phase === 'covering' && !samples.some(s=>s.transform===transform)) samples.push({transform,phase,time:Math.round(performance.now()-started)});
      }
      if (performance.now()-started < 1250) requestAnimationFrame(sample);
      else resolve(samples);
    }
    requestAnimationFrame(sample);
  })`);
  const samples = await samplePromise;
  if (new Set(samples.map((sample) => sample.transform)).size !== 4) {
    throw new Error(`Island assembly did not display four distinct atlas regions: ${JSON.stringify(samples)}`);
  }
  await waitFor(`!document.querySelector('.pixel-page-transition') && Boolean(document.querySelector('.view-workbench'))`);
  const title = await js<string>(`document.querySelector('.agent-project-name')?.textContent?.trim() ?? ''`);
  if (title !== 'X游戏') throw new Error('Workbench project name did not match X游戏');
  await capture('04-workbench.png');
  await js(`document.querySelector('[aria-label="打开设置"]')?.click()`);
  await waitFor(`Boolean(document.querySelector('.settings-modal'))`);
  await delay(250);
  await capture('05-settings.png');
  await js(`document.querySelector('.settings-modal [aria-label="关闭"]')?.click()`);
  // Escape is the production modal dismissal path, including when a close icon changes.
  window.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' });
  window.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Escape' });
  await waitFor(`!document.querySelector('.settings-modal')`);
  window.webContents.debugger.attach('1.3');
  try {
    await window.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
    await delay(100);
    await js(`document.querySelector('[aria-label="新建游戏"], [aria-label="返回首页"]')?.click()`);
    await waitFor(`Boolean(document.querySelector('.view-home')) && !document.querySelector('.pixel-page-transition')`);
    await capture('06-reduced-motion-home.png');
  } finally {
    window.webContents.debugger.detach();
  }
  await delay(100);
  await js(`document.querySelector('.project-item')?.click()`);
  await waitFor(`Boolean(document.querySelector('.merry-island-atlas'))`);
  await delay(650);
  await capture('03-transition-intermediate.png');
  await waitFor(`!document.querySelector('.pixel-page-transition')`);
  if (errors.length) throw new Error(`Merry renderer errors: ${errors.join('; ')}`);
  await writeFile(join(output, 'report.json'), JSON.stringify({
    checks: ['ocean-palette', 'light-theme', 'home', '760px-layout', 'four-rendered-atlas-regions', 'workbench', 'X游戏-title', 'settings', 'escape-dismiss', 'reduced-motion-navigation'],
    palette, samples, consoleErrors: errors,
  }, null, 2));
  process.stdout.write(`Merry ocean UI passed; captures and report: ${output}\n`);
}

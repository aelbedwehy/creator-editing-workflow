import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, chmodSync, statSync } from 'node:fs'
import { homedir, arch, platform } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const windows = platform() === 'win32'
const home = homedir()
const runtime = process.env.EDITING_WORKFLOW_HOME || (windows
  ? join(process.env.LOCALAPPDATA, 'Editing Workflow')
  : join(home, 'Library', 'Application Support', 'Editing Workflow'))
const hfVersion = '0.10.15'
const args = process.argv.slice(2)
const checkOnly = args[0] === '--check'
const toolMode = args[0] === '--run' || args[0] === '--paths'
const tools = join(runtime, 'tools')
const media = join(runtime, 'media')
const skills = join(runtime, 'hyperframes', 'skills')
const cli = join(runtime, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs')
const exe = windows ? '.exe' : ''
const nativeArch = arch() === 'arm64' || (windows && (process.env.PROCESSOR_ARCHITEW6432 || process.env.PROCESSOR_ARCHITECTURE) === 'ARM64')
  ? 'arm64' : 'x64'
const mediaBin = windows ? join(media, 'Library', 'bin') : join(media, 'bin')
const tar = windows ? join(process.env.SystemRoot, 'System32', 'tar.exe') : '/usr/bin/tar'
const curl = windows ? join(process.env.SystemRoot, 'System32', 'curl.exe') : '/usr/bin/curl'
const windowsAppDir = join(process.env.LOCALAPPDATA || runtime, 'Programs', 'HyperFrames')
const windowsApp = join(windowsAppDir, 'HyperFrames.exe')
const windowsMedia = join(windowsAppDir, 'resources', 'app.asar.unpacked', 'vendor', 'ffmpeg', 'win32-x64')
const macUserApp = join(home, 'Applications', 'HyperFrames.app')
const macSystemApp = '/Applications/HyperFrames.app'
const macExecutable = app => join(app, 'Contents', 'MacOS', 'HyperFrames')

process.env.PATH = [tools, mediaBin, ...(windows ? [windowsMedia] : []), dirname(process.execPath), process.env.PATH,
  ...(!windows ? ['/opt/homebrew/bin', '/usr/local/bin'] : [])].filter(Boolean).join(delimiter)
process.env.CI = '1'
process.env.NO_TELEMETRY = '1'
process.env.DO_NOT_TRACK = '1'

function command(program, args, { quiet = false, timeout = 900_000, allowFailure = false } = {}) {
  const result = spawnSync(program, args, {
    cwd: existsSync(runtime) ? runtime : root, encoding: 'utf8', windowsHide: true, timeout,
    stdio: quiet ? ['ignore', 'pipe', 'pipe'] : ['ignore', 'inherit', 'inherit'],
  })
  if (result.status !== 0 && !allowFailure) {
    throw new Error(result.error?.message || result.stderr?.trim() || `${program} exited with status ${result.status}`)
  }
  return result
}

function runCli(args, options) {
  return command(process.execPath, [cli, ...args], options)
}

function probe(tool, args) {
  return command(tool + exe, args, { quiet: true, timeout: 15_000, allowFailure: true }).status === 0
}

async function hash(file) {
  const sha = createHash('sha256')
  for await (const chunk of createReadStream(file)) sha.update(chunk)
  return sha.digest('hex')
}

async function download(url, output, sha256) {
  command(curl, ['--fail', '--location', '--silent', '--show-error', '--retry', '2',
    '--proto', '=https', '--proto-redir', '=https', '--connect-timeout', '20', '--max-time', '900',
    '--output', output, url], { timeout: 960_000 })
  if (sha256 && await hash(output) !== sha256) throw new Error(`Checksum mismatch for ${url}`)
}

async function staging(action) {
  const stage = mkdtempSync(join(runtime, 'install-'))
  try { return await action(stage) }
  finally { rmSync(stage, { recursive: true, force: true }) }
}

function desktopApp() {
  const candidates = windows
    ? [windowsApp, join(process.env.ProgramFiles || runtime, 'HyperFrames', 'HyperFrames.exe')]
    : [macExecutable(macSystemApp), macExecutable(macUserApp)]
  return candidates.find(existsSync)
}

async function installDesktop() {
  await staging(async stage => {
    const source = 'https://static.heygen.ai/hyperframes-oss/desktop/'
    const manifest = join(stage, 'latest.json')
    await download(source + 'latest.json', manifest)
    const release = JSON.parse(readFileSync(manifest, 'utf8'))
    const asset = windows ? release.windowsZip : release[nativeArch]
    if (!asset?.url?.startsWith(source) || !/^[0-9a-f]{64}$/.test(asset.sha256)) {
      throw new Error('The official download manifest lacks a valid desktop package for this platform.')
    }
    const archive = join(stage, 'desktop.zip')
    await download(asset.url, archive, asset.sha256)
    command(tar, ['-xf', archive, '-C', stage])
    if (windows) {
      // Install the official portable build where the HyperFrames CLI looks for the app.
      const packageDir = join(stage, 'HyperFrames-win32-x64')
      if (!existsSync(join(packageDir, 'HyperFrames.exe'))) {
        throw new Error('HyperFrames.exe is missing from the official ZIP.')
      }
      mkdirSync(dirname(windowsAppDir), { recursive: true })
      if (existsSync(windowsAppDir)) {
        renameSync(windowsAppDir, join(dirname(windowsAppDir), `HyperFrames.previous-${Date.now()}`))
      }
      renameSync(packageDir, windowsAppDir)
    } else {
      const app = join(stage, 'HyperFrames.app')
      command('/usr/bin/codesign', ['--verify', '--strict', '-R=identifier "dev.hyperframes.desktop" and certificate leaf[subject.OU] = "2VW993BDT8"', app])
      mkdirSync(dirname(macUserApp), { recursive: true })
      renameSync(app, macUserApp)
    }
  })
}

async function installMedia() {
  const wanted = []
  if (!probe('ffmpeg', ['-version']) || !probe('ffprobe', ['-version'])) wanted.push('ffmpeg')
  if (!probe('whisper-cli', ['--help'])) {
    // Select the CPU build on Windows so setup works on machines without CUDA.
    wanted.push(windows ? 'whisper.cpp=1.9.3=h378067f_0' : 'whisper.cpp')
  }
  if (!wanted.length) return
  const packages = {
    'osx-arm64': 'acef4eaab19ec2174ad5a449e5aad981ca326270db819502ff096a92fc31caa6',
    'osx-64': '17b20c4271d65c030a5c86788f5ca86eb575187209f626edabdb8c6a875c6838',
    'win-64': '6283f25f8142606d86e81a43c7103b5d4f1d5c2027e3f9d7326eff23b33930d8',
  }
  const subdir = windows ? 'win-64' : nativeArch === 'arm64' ? 'osx-arm64' : 'osx-64'
  await staging(async stage => {
    const archive = join(stage, 'micromamba.tar.bz2')
    const entry = windows ? 'Library/bin/micromamba.exe' : 'bin/micromamba'
    await download(`https://conda.anaconda.org/conda-forge/${subdir}/micromamba-2.10.0-0.tar.bz2`, archive, packages[subdir])
    command(tar, ['-xf', archive, '-C', stage, entry])
    command(join(stage, entry), [existsSync(join(media, 'conda-meta')) ? 'install' : 'create',
      '--yes', '--no-rc', '--override-channels', '-c', 'https://conda.anaconda.org/conda-forge',
      '--root-prefix', join(runtime, 'conda'), '--prefix', media, ...wanted])
  })
}

async function installDownloader() {
  let asset = 'yt-dlp_macos'
  let sha256 = '57654854886d0398a798895aadf5173e2749fbb5e249b9f3728022ab376e11fb'
  if (windows) {
    asset = nativeArch === 'arm64' ? 'yt-dlp_arm64.exe' : 'yt-dlp.exe'
    sha256 = nativeArch === 'arm64' ? '9bb324203d02970b70dab6c9f6a48bd5ff185db7859d562cdacd1dc655ccb72a'
      : '622ed48023cac1daa52a3bf3a6ac38f03514de214b5f0fa069389fd0f6d17e5c'
  }
  await staging(async stage => {
    const file = join(stage, asset)
    await download(`https://github.com/yt-dlp/yt-dlp/releases/download/2026.11.23/${asset}`, file, sha256)
    if (!windows) chmodSync(file, 0o755)
    renameSync(file, join(tools, 'yt-dlp' + exe))
  })
}

const whisperModelDir = join(process.env.HYPERFRAMES_CACHE_DIR || join(home, '.cache', 'hyperframes'), 'whisper', 'models')
const whisperModel = join(whisperModelDir, 'ggml-base.bin')
const whisperModelReady = () => statSync(whisperModel, { throwIfNoEntry: false })?.size === 147_951_465
async function installWhisperModel() {
  // Stage next to the destination to allow an atomic rename across different runtime locations.
  mkdirSync(whisperModelDir, { recursive: true, mode: 0o700 })
  const stage = mkdtempSync(join(whisperModelDir, 'download-'))
  try {
    const file = join(stage, 'ggml-base.bin')
    await download('https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base.bin',
      file, '60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe')
    renameSync(file, whisperModel)
  } finally { rmSync(stage, { recursive: true, force: true }) }
}

function installCli() {
  const nodeDir = dirname(process.execPath)
  const npmPath = join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js')
  const npmArgs = ['install', '--prefix', runtime, '--no-audit', '--no-fund', '--no-progress', `hyperframes@${hfVersion}`]
  if (windows) command(process.execPath, [npmPath, ...npmArgs])
  else command('npm', npmArgs)
}

const skillNames = ['hyperframes', 'hyperframes-cli', 'hyperframes-registry', 'media-use']
const skillsReady = () => skillNames.every(name => existsSync(join(skills, name, 'SKILL.md')))
async function installSkills() {
  await staging(async stage => {
    const archive = join(stage, 'skills.zip')
    await download(`https://github.com/heygen-com/hyperframes/releases/download/v${hfVersion}/hyperframes-agent-plugin.zip`,
      archive, 'b7b4823766a8b1e52ef4f8aa8fa5aaf0b1fc931da2dfb3a6c0239f5067e4ada7')
    command(tar, ['-xf', archive, '-C', stage])
    const bundle = join(stage, 'hyperframes')
    if (existsSync(dirname(skills))) {
      renameSync(dirname(skills), join(runtime, `hyperframes.previous-${Date.now()}`))
    }
    renameSync(bundle, dirname(skills))
  })
}

const cliOptions = { quiet: true, timeout: 20_000, allowFailure: true }
const cliReady = () => existsSync(cli) && runCli(['--version'], cliOptions).stdout?.trim() === hfVersion
function browserReady() {
  if (!cliReady()) return false
  const result = runCli(['browser', 'path'], cliOptions)
  return result.status === 0 && existsSync(result.stdout.trim().split(/\r?\n/).at(-1))
}

function bundledFilesReady() {
  const catalog = JSON.parse(readFileSync(join(root, 'references', 'manifest.json'), 'utf8'))
  return catalog.icons.files.every(file => existsSync(join(root, 'references', 'icons', file + '.svg')))
    && existsSync(join(root, 'references', 'icons', 'LICENSE'))
    && existsSync(join(root, 'skills', 'editing-workflow', 'SKILL.md'))
    && readdirSync(join(root, 'modules'), { withFileTypes: true }).some(entry =>
      entry.isDirectory() && existsSync(join(root, 'modules', entry.name, 'MODULE.md')))
}

function reportPaths() {
  console.log(JSON.stringify({ desktop: desktopApp(), skills, downloads: join(home, 'Downloads') }))
}

if (toolMode) {
  if (args[0] === '--paths') reportPaths()
  else if (!['hyperframes', 'ffmpeg', 'ffprobe', 'yt-dlp', 'whisper-cli', 'download-video'].includes(args[1])) {
    throw new Error('Usage: setup --run <hyperframes|ffmpeg|ffprobe|yt-dlp|whisper-cli|download-video> [arguments]')
  } else {
    const [tool, ...parameters] = args.slice(1)
    const script = { hyperframes: cli, 'download-video': join(root, 'skills', 'download-video', 'download.mjs') }[tool]
    const processArgs = script ? [script, ...parameters] : parameters
    // Keep the caller's project directory for HyperFrames commands.
    const result = spawnSync(script ? process.execPath : tool + exe, processArgs, { stdio: 'inherit', windowsHide: true })
    process.exitCode = result.status ?? 1
    if (result.error) console.error(result.error.message)
  }
} else {
  let complete = true
  async function ensure(label, check, install) {
    try {
      if (!check()) {
        if (checkOnly || !install) throw new Error('missing')
        console.log(`Installing ${label}…`)
        await install()
        if (!check()) throw new Error('verification failed')
      }
      console.log(`✓ ${label}`)
    } catch (error) {
      complete = false
      console.error(`✗ ${label} — ${error.message}`)
    }
  }
  console.log(`Editing Workflow — ${checkOnly ? 'check' : 'automatic setup'} (${platform()} / ${nativeArch})`)
  if (!checkOnly) {
    for (const folder of [runtime, tools, join(home, 'Downloads'), join(root, 'projects'), join(root, 'exports')]) {
      mkdirSync(folder, { recursive: true })
    }
  }
  await ensure('HyperFrames desktop app', desktopApp, installDesktop)
  await ensure('FFmpeg, FFprobe and Whisper', () => probe('ffmpeg', ['-version'])
    && probe('ffprobe', ['-version']) && probe('whisper-cli', ['--help']), installMedia)
  await ensure('Multilingual Whisper base model', whisperModelReady, installWhisperModel)
  await ensure('Video downloader', () => probe('yt-dlp', ['--version']), installDownloader)
  await ensure('HyperFrames CLI', cliReady, installCli)
  await ensure('HyperFrames skills', skillsReady, installSkills)
  await ensure('Local preview browser', browserReady, () => runCli(['browser', 'ensure']))
  await ensure('Creator modules and reference pack', bundledFilesReady)
  await ensure('Workflow folders', () => [join(home, 'Downloads'), join(root, 'projects'), join(root, 'exports')]
    .every(folder => statSync(folder, { throwIfNoEntry: false })?.isDirectory()))
  if (complete) reportPaths()
  console.log(complete ? 'READY — Editing Workflow is ready to use.' : 'INCOMPLETE — setup could not verify every required component.')
  process.exitCode = complete ? 0 : 1
}

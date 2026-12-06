# @capgo/capacitor-jw-player

Play videos and playlists from JW Player in your Capacitor app with the native JW Player SDKs on iOS and Android, in a fullscreen player.

<a href="https://capgo.app/?ref=plugin_jw_player"><img src="https://capgo.app/readme-banner.svg?repo=Cap-go/capacitor-jw-player" alt="Capgo - Build Capacitor apps with AI, ship updates instantly" /></a>

<div align="center">
  <p><b>Capgo</b>: push fixes to your Capacitor users in minutes, build signed iOS and Android apps without a Mac, and roll back in one click.</p>
  <h2><a href="https://capgo.app/register/?ref=plugin_jw_player">➡️ Get started for free</a></h2>
  <p>14-day unlimited free trial. No credit card required</p>
</div>

> 🤖 **Building with an AI coding agent?** Install [Capgo skills](https://capgo.app/skills/?ref=plugin_jw_player) so Claude Code, Codex, Cursor, Copilot, or Gemini CLI know how to install and use `@capgo/capacitor-jw-player` in your Capacitor app: `npx skills add Cap-go/capgo-skills`. Then ask your agent: *"Add @capgo/capacitor-jw-player to my Capacitor app and wire it up."* [Agent setup guides](https://capgo.app/agents/?ref=plugin_jw_player) · [Hosted MCP](https://capgo.app/docs/ai/mcp/?ref=plugin_jw_player)

<p align="center">
  <img src="https://raw.githubusercontent.com/Cap-go/capacitor-jw-player/main/assets/github-social-preview.png" alt="@capgo/capacitor-jw-player for Capacitor apps" width="300" />
</p>

## Built and maintained with AI

We build, improve and fix our plugins with heavy use of AI, so issues usually get fixed in under a day and pull requests get feedback the same day. A human still reviews, tests and merges 50+ pull requests daily.

- Most plugin issues get a fix pull request the same day, often within a couple of hours, and are usually resolved in one to two days.
- Every pull request goes through our AI review system, usually within minutes.
- Our AI pre-checks tests, code review, conventions and security, then a human reviews, tests and merges.
- A human, Martin, reviews, tests and merges 50+ pull requests every day.
- In the last 90 days, 95% of plugin issues were resolved.

[Learn more about how we build with AI](https://capgo.app/docs/plugins/ai-engineering/)

## Key features

- **Foldable ready**: tested on iPhone Duo. See [Foldables, tablets and split screen](#foldables-tablets-and-split-screen).
- **Playback**: `initialize()` with your license key, then `play()`, `pause()`, `resume()`, `stop()` and `seekTo()`.
- **Playlists**: `loadPlaylist()`, `loadPlaylistWithItems()` and `setPlaylistIndex()`.
- **Tracks**: audio track and captions selection.
- **Controls**: `setVolume()`, `setSpeed()`, `getPosition()` and `getState()`.
- **Platforms**: iOS, Android and Web. Uses JWPlayerKit on iOS and the JW Player Android SDK. Web uses the JW Player web player.

Play videos from jwplayer.com with a fullscreen player interface. The plugin provides a comprehensive API for controlling JW Player playback, playlists, and tracks.

The latest version of the player require a min version of IOS 15

## Key Features

- Always fullscreen player
- Supports both single videos and playlists
- Complete control over playback (play, pause, seek, etc.)
- Audio track selection
- Caption/subtitle support
- Event listeners for player state changes
Playes videos from jwplayer.com

## Documentation

The most complete doc is available here: https://capgo.app/docs/plugins/jw-player/

## Compatibility

| Plugin version | Capacitor compatibility | Maintained |
| -------------- | ----------------------- | ---------- |
| v9.\*.\* | v9.\*.\* | ✅ |
| v8.\*.\* | v8.\*.\* | On demand |
| v7.\*.\*       | v7.\*.\*                | On demand   |
| v6.\*.\*       | v6.\*.\*                | ❌          |
| v5.\*.\*       | v5.\*.\*                | ❌          |

> **Note:** The major version of this plugin follows the major version of Capacitor. Use the version that matches your Capacitor installation (e.g., plugin v9 for Capacitor 9). Only the latest major version is actively maintained.

## Migrating from v8 to v9

v9 of `@capgo/capacitor-jw-player` targets Capacitor 9. Update Capacitor and this plugin together, then sync the native projects:

```bash
npm install @capacitor/core@^9.0.0 @capacitor/cli@^9.0.0 @capacitor/ios@^9.0.0 @capacitor/android@^9.0.0 @capgo/capacitor-jw-player@^9.0.0
npx cap sync
```

Capacitor 9 needs Node.js 24+, iOS 16+ (Xcode 27) and Android minSdk 26 / compileSdk 37. Follow the official [Capacitor 9 update guide](https://capacitorjs.com/docs/updating/9-0) for the app side changes.

No plugin API was removed: the JavaScript API of v9 is the same as v8.

## Foldables, tablets and split screen

The player re-lays out when the device folds or unfolds and keeps clear of the camera and system rails.

- **iPhone Duo**: tested on the iPhone Duo simulator (iOS 27.2) on the folded cover screen, the unfolded inner screen, and through a live fold and unfold.
- **Android foldables (Galaxy Z Fold, Pixel Fold), tablets and multi-window**: once the video size is known and the player is visible on screen, the picture-in-picture source rect is recomputed from the player's current bounds on a fold, unfold, rotation or resize. A resize before the video metadata arrives, or while the player has no visible area, leaves the previous rect in place.

## Install

You can use our AI-Assisted Setup to install the plugin. Add the Capgo skills to your AI tool using the following command:

```bash
npx skills add https://github.com/cap-go/capacitor-skills --skill capacitor-plugins
```

Then use the following prompt:

```text
Use the `capacitor-plugins` skill from `cap-go/capacitor-skills` to install the `@capgo/capacitor-jw-player` plugin in my project.
```

If you prefer Manual Setup, install the plugin by running the following commands and follow the platform-specific instructions below:

```bash
npm install @capgo/capacitor-jw-player
npx cap sync
```

## Android

Edit `build.gradle` in order for the plugin to work:
```gradle
allprojects {
    repositories {
        google()
        mavenCentral()
        maven {
            url 'https://mvn.jwplayer.com/content/repositories/releases/'
        }
    }
}
```

## Usage Examples

### Basic Setup and Playback

```typescript
import { JwPlayer } from '@capgo/capacitor-jw-player';

// Initialize the player with your license key
await JwPlayer.initialize({ 
  licenseKey: 'YOUR_JW_PLAYER_LICENSE_KEY' 
});

// Play a video
await JwPlayer.play({
  mediaUrl: 'https://example.com/video.mp4',
  mediaType: 'video' 
});

// Play a playlist
await JwPlayer.play({
  mediaUrl: 'https://cdn.jwplayer.com/v2/playlists/PLAYLIST_ID',
  mediaType: 'playlist'
});
```

### Playback Controls

```typescript
// Pause playback
await JwPlayer.pause();

// Resume playback
// Note: No need to call play() again with the URL, it resumes current content
await JwPlayer.play();

// Seek to a specific position (in seconds)
await JwPlayer.seekTo({ time: 30 });

// Set volume (0.0 to 1.0)
await JwPlayer.setVolume({ volume: 0.5 });

// Change playback speed
await JwPlayer.setSpeed({ speed: 1.5 });

// Stop and release the player
await JwPlayer.stop();
```

### Working with Playlists

```typescript
// Load a playlist by URL
await JwPlayer.loadPlaylist({ 
  playlistUrl: 'https://cdn.jwplayer.com/v2/playlists/PLAYLIST_ID' 
});

// Load a playlist with custom items
await JwPlayer.loadPlaylistWithItems({
  playlist: [
    { file: 'https://example.com/video1.mp4', title: 'Video 1' },
    { file: 'https://example.com/video2.mp4', title: 'Video 2' }
  ]
});

// Jump to a specific item in the playlist
await JwPlayer.setPlaylistIndex({ index: 2 });

// Get information about the current playlist
const playlistInfo = await JwPlayer.currentPlaylist();
console.log(playlistInfo.playlist);
```

### Audio and Caption Tracks

```typescript
// Get available audio tracks
const { tracks } = await JwPlayer.getAudioTracks();
console.log('Available audio tracks:', tracks);

// Get current audio track
const { index } = await JwPlayer.getCurrentAudioTrack();
console.log('Current audio track index:', index);

// Set audio track
await JwPlayer.setCurrentAudioTrack({ index: 1 });

// Get available captions
const { captions } = await JwPlayer.getCaptions();
console.log('Available captions:', captions);

// Set captions track (0 is usually "Off")
await JwPlayer.setCurrentCaptions({ index: 1 });
```

### Event Listeners

```typescript
import { JwPlayer } from '@capgo/capacitor-jw-player';

// Listen for player ready event
JwPlayer.addListener('ready', () => {
  console.log('Player is ready');
});

// Listen for playback state changes
JwPlayer.addListener('play', () => {
  console.log('Playback started');
});

JwPlayer.addListener('pause', (data) => {
  console.log('Playback paused, reason:', data.reason);
});

JwPlayer.addListener('complete', () => {
  console.log('Playback completed');
});

// Listen for time updates
JwPlayer.addListener('time', (data) => {
  console.log(`Position: ${data.position}, Duration: ${data.duration}`);
});

// Listen for playlist changes
JwPlayer.addListener('playlist', (data) => {
  console.log(`Playlist loaded with ${data.playlistSize} items`);
});

JwPlayer.addListener('playlistItem', (data) => {
  console.log(`Now playing item at index ${data.index}`);
});

// Listen for errors
JwPlayer.addListener('error', (data) => {
  console.error('Player error:', data.message);
});

// Clean up listeners when done
function cleanup() {
  JwPlayer.removeAllListeners();
}
```

## API

<docgen-index>

* [`initialize(...)`](#initialize)
* [`play(...)`](#play)
* [`pause()`](#pause)
* [`resume()`](#resume)
* [`stop()`](#stop)
* [`seekTo(...)`](#seekto)
* [`setVolume(...)`](#setvolume)
* [`getPosition()`](#getposition)
* [`getState()`](#getstate)
* [`setSpeed(...)`](#setspeed)
* [`setPlaylistIndex(...)`](#setplaylistindex)
* [`loadPlaylist(...)`](#loadplaylist)
* [`loadPlaylistWithItems(...)`](#loadplaylistwithitems)
* [`getAudioTracks()`](#getaudiotracks)
* [`getCurrentAudioTrack()`](#getcurrentaudiotrack)
* [`setCurrentAudioTrack(...)`](#setcurrentaudiotrack)
* [`getCaptions()`](#getcaptions)
* [`getCurrentCaptions()`](#getcurrentcaptions)
* [`setCurrentCaptions(...)`](#setcurrentcaptions)
* [`currentPlaylist()`](#currentplaylist)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### initialize(...)

```typescript
initialize(options: { licenseKey: string; playerUrl?: string; }) => Promise<void>
```

Initialize the JW Player

| Param         | Type                                                     | Description                     |
| ------------- | -------------------------------------------------------- | ------------------------------- |
| **`options`** | <code>{ licenseKey: string; playerUrl?: string; }</code> | - The options for the JW Player |

--------------------


### play(...)

```typescript
play(options: { mediaUrl: string; mediaType: 'video' | 'playlist'; autostart?: boolean; }) => Promise<void>
```

Play a video

| Param         | Type                                                                                      | Description                     |
| ------------- | ----------------------------------------------------------------------------------------- | ------------------------------- |
| **`options`** | <code>{ mediaUrl: string; mediaType: 'video' \| 'playlist'; autostart?: boolean; }</code> | - The options for the JW Player |

--------------------


### pause()

```typescript
pause() => Promise<void>
```

Pause the currently playing media

--------------------


### resume()

```typescript
resume() => Promise<void>
```

Resume the currently paused media

--------------------


### stop()

```typescript
stop() => Promise<void>
```

Stop the currently playing media

--------------------


### seekTo(...)

```typescript
seekTo(options: { time: number; }) => Promise<void>
```

Seek to a specific position in the currently playing media

| Param         | Type                           | Description           |
| ------------- | ------------------------------ | --------------------- |
| **`options`** | <code>{ time: number; }</code> | - Options for seeking |

--------------------


### setVolume(...)

```typescript
setVolume(options: { volume: number; }) => Promise<void>
```

Set the volume level

| Param         | Type                             | Description                  |
| ------------- | -------------------------------- | ---------------------------- |
| **`options`** | <code>{ volume: number; }</code> | - Options for setting volume |

--------------------


### getPosition()

```typescript
getPosition() => Promise<{ position: number; }>
```

Get the current position in the media

**Returns:** <code>Promise&lt;{ position: number; }&gt;</code>

--------------------


### getState()

```typescript
getState() => Promise<{ state: number; }>
```

Get the current player state

**Returns:** <code>Promise&lt;{ state: number; }&gt;</code>

--------------------


### setSpeed(...)

```typescript
setSpeed(options: { speed: number; }) => Promise<void>
```

Set the playback speed

| Param         | Type                            | Description                 |
| ------------- | ------------------------------- | --------------------------- |
| **`options`** | <code>{ speed: number; }</code> | - Options for setting speed |

--------------------


### setPlaylistIndex(...)

```typescript
setPlaylistIndex(options: { index: number; }) => Promise<void>
```

Set the current item in the playlist by index

| Param         | Type                            | Description                         |
| ------------- | ------------------------------- | ----------------------------------- |
| **`options`** | <code>{ index: number; }</code> | - Options for setting playlist item |

--------------------


### loadPlaylist(...)

```typescript
loadPlaylist(options: { playlistUrl: string; }) => Promise<void>
```

Load a playlist

| Param         | Type                                  | Description                      |
| ------------- | ------------------------------------- | -------------------------------- |
| **`options`** | <code>{ playlistUrl: string; }</code> | - Options for loading a playlist |

--------------------


### loadPlaylistWithItems(...)

```typescript
loadPlaylistWithItems(options: { playlist: any[]; }) => Promise<void>
```

Load a playlist with items

| Param         | Type                              | Description                      |
| ------------- | --------------------------------- | -------------------------------- |
| **`options`** | <code>{ playlist: any[]; }</code> | - Options for loading a playlist |

--------------------


### getAudioTracks()

```typescript
getAudioTracks() => Promise<{ tracks: any[]; }>
```

Get available audio tracks

**Returns:** <code>Promise&lt;{ tracks: any[]; }&gt;</code>

--------------------


### getCurrentAudioTrack()

```typescript
getCurrentAudioTrack() => Promise<{ index: number; }>
```

Get the current audio track

**Returns:** <code>Promise&lt;{ index: number; }&gt;</code>

--------------------


### setCurrentAudioTrack(...)

```typescript
setCurrentAudioTrack(options: { index: number; }) => Promise<void>
```

Set the current audio track

| Param         | Type                            | Description                       |
| ------------- | ------------------------------- | --------------------------------- |
| **`options`** | <code>{ index: number; }</code> | - Options for setting audio track |

--------------------


### getCaptions()

```typescript
getCaptions() => Promise<{ captions: any[]; }>
```

Get the available captions/subtitles

**Returns:** <code>Promise&lt;{ captions: any[]; }&gt;</code>

--------------------


### getCurrentCaptions()

```typescript
getCurrentCaptions() => Promise<{ index: number; }>
```

Get the current captions/subtitles track

**Returns:** <code>Promise&lt;{ index: number; }&gt;</code>

--------------------


### setCurrentCaptions(...)

```typescript
setCurrentCaptions(options: { index: number; }) => Promise<void>
```

Set the current captions/subtitles track

| Param         | Type                            | Description                          |
| ------------- | ------------------------------- | ------------------------------------ |
| **`options`** | <code>{ index: number; }</code> | - Options for setting captions track |

--------------------


### currentPlaylist()

```typescript
currentPlaylist() => Promise<any>
```

Get the current playlist

**Returns:** <code>Promise&lt;any&gt;</code>

--------------------

</docgen-api>

## Event Listeners

The plugin emits the following events that you can listen for:

| Event | Description | Data |
| ----- | ----------- | ---- |
| `ready` | Player is ready to use | None |
| `play` | Playback has started | None |
| `pause` | Playback is paused | `{ reason: number }` |
| `complete` | Playback of the current item is complete | None |
| `time` | Playback time has updated | `{ position: number, duration: number }` |
| `setupError` | Error during setup | `{ code: number, message: string }` |
| `error` | General playback error | `{ code: number, message: string }` |
| `warning` | Player warning | `{ code: number, message: string }` |
| `playlist` | Playlist has been loaded | `{ playlistSize: number }` |
| `playlistItem` | Current playlist item has changed | `{ index: number, file: string, title: string }` |
| `playerDismissed` | Player has been closed/dismissed | None |

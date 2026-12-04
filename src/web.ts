/// <reference types="jwplayer" />
import { WebPlugin } from '@capacitor/core';

import type { JwPlayerPlugin } from './definitions';

declare global {
  interface Window {
    jwplayer: JWPlayerStatic;
  }
}

export class JwPlayerWeb extends WebPlugin implements JwPlayerPlugin {
  // Track if our overlay is currently displayed
  private overlayDiv: HTMLDivElement | null = null;
  // Store JW Player instance
  private jwPlayerInstance: jwplayer.JWPlayer | null = null;
  // Element focused before the overlay opened, restored on close
  private previouslyFocused: HTMLElement | null = null;
  // Escape key handler while the overlay is open
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;
  // Background elements made inert while the overlay is open, restored on close
  private inertElements: HTMLElement[] = [];

  // Generate a UUID that works in all browsers
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  async initialize(options: { licenseKey: string; playerUrl?: string }): Promise<void> {
    console.log('INITIALIZE', options);

    if (!options.playerUrl) {
      throw new Error('playerUrl is required for web implementation');
    }

    const playerUrl = options.playerUrl;

    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = playerUrl;
      script.onload = () => resolve(null);
      script.onerror = () => reject(new Error('Failed to load JW Player script'));
      document.head.appendChild(script);
    });

    // Check if jwplayer() is available globally
    if (typeof window.jwplayer !== 'function') {
      throw new Error('JW Player script failed to load properly - jwplayer() function not found');
    }
  }

  async play(options: { mediaUrl: string; mediaType: 'video' | 'playlist'; autostart?: boolean }): Promise<void> {
    if (!window.jwplayer) {
      throw new Error('JW Player script failed to load properly - jwplayer() function not found');
    }

    // Remove an existing overlay (and its player) before creating a new one
    if (this.overlayDiv) {
      this.teardownOverlay();
    }

    JwPlayerWeb.injectStyles();

    // Remember what had focus so it can be restored when the player closes
    this.previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Fullscreen overlay hosting the player, exposed as a modal dialog
    this.overlayDiv = document.createElement('div');
    this.overlayDiv.className = 'capgo-jw-overlay';
    this.overlayDiv.setAttribute('role', 'dialog');
    this.overlayDiv.setAttribute('aria-modal', 'true');
    this.overlayDiv.setAttribute('aria-label', 'Video player');

    // Create the inner div for the player
    const playerDiv = document.createElement('div');
    const uniqueId = this.generateUUID();
    const id = `jw-player-${uniqueId}`;
    playerDiv.id = id;
    playerDiv.className = 'capgo-jw-player';

    // Close button: 44px hit target, labelled for assistive tech, inset from notches
    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'capgo-jw-close';
    closeButton.setAttribute('aria-label', 'Close player');
    closeButton.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
      '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" fill="none"/>' +
      '</svg>';
    closeButton.addEventListener('click', () => this.dismiss());

    this.overlayDiv.appendChild(playerDiv);
    this.overlayDiv.appendChild(closeButton);
    document.body.appendChild(this.overlayDiv);

    // Keep keyboard focus and assistive tech inside the modal: make everything
    // else in <body> inert. Elements that were already inert are left alone.
    for (const child of Array.from(document.body.children)) {
      if (child !== this.overlayDiv && child instanceof HTMLElement && !child.inert) {
        child.inert = true;
        this.inertElements.push(child);
      }
    }

    // Escape closes the player, like any other modal
    this.keydownHandler = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        this.dismiss();
      } else if (event.key === 'Tab') {
        this.trapTab(event);
      }
    };
    document.addEventListener('keydown', this.keydownHandler);

    // Move focus into the overlay so keyboard and screen reader users land on it
    closeButton.focus({ preventScroll: true });

    // Setup player on the inner div
    this.jwPlayerInstance = jwplayer(id).setup({
      playlist: options.mediaType === 'playlist' ? options.mediaUrl : [{ file: options.mediaUrl, title: 'Video' }],
      width: '100%',
      height: '100%',
      autostart: options.autostart || false,
      controls: true,
      displaytitle: false,
    });

    // Add unified event handlers to match iOS and Android
    this.setupEventHandlers();

    return;
  }

  private static readonly STYLE_ID = 'capgo-jw-player-styles';

  // Inject the overlay stylesheet once. Pseudo-classes (:active, :focus-visible) and
  // media queries cannot be expressed with inline styles.
  private static injectStyles(): void {
    if (document.getElementById(JwPlayerWeb.STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = JwPlayerWeb.STYLE_ID;
    style.textContent = `
.capgo-jw-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  background: #000;
  overscroll-behavior: contain;
}
.capgo-jw-player {
  width: 100%;
  height: 100%;
  margin: 0 auto;
}
.capgo-jw-close {
  position: absolute;
  top: max(8px, env(safe-area-inset-top));
  left: max(8px, env(safe-area-inset-left));
  z-index: 10000;
  width: 44px;
  height: 44px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1), background-color 120ms cubic-bezier(0.23, 1, 0.32, 1);
}
.capgo-jw-close:hover {
  background: rgba(0, 0, 0, 0.7);
}
.capgo-jw-close:active {
  transform: scale(0.92);
  background: rgba(0, 0, 0, 0.8);
}
.capgo-jw-close:focus {
  outline: none;
}
.capgo-jw-close:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .capgo-jw-close {
    transition: background-color 120ms linear;
  }
  .capgo-jw-close:active {
    transform: none;
  }
}
`;
    document.head.appendChild(style);
  }

  private static readonly FOCUSABLE_SELECTOR =
    'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), ' +
    'textarea:not([disabled]), iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), ' +
    '[tabindex]:not([tabindex="-1"])';

  // Focusable by keyboard right now: not disabled (whatever its tabindex), not inert,
  // rendered, and not hidden with visibility: hidden/collapse.
  private static isTabbable(el: HTMLElement): boolean {
    if (el.tabIndex < 0 || el.matches(':disabled') || el.closest('[inert]')) return false;
    if (el.getClientRects().length === 0) return false;
    const visibility = getComputedStyle(el).visibility;
    return visibility !== 'hidden' && visibility !== 'collapse';
  }

  // Wrap Tab / Shift+Tab between the first and last focusable elements of the overlay
  // (close button and JW Player controls) so focus never leaves the modal.
  private trapTab(event: KeyboardEvent): void {
    const overlay = this.overlayDiv;
    if (!overlay) return;
    const focusable = Array.from(overlay.querySelectorAll<HTMLElement>(JwPlayerWeb.FOCUSABLE_SELECTOR)).filter((el) =>
      JwPlayerWeb.isTabbable(el),
    );
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = active instanceof Node && overlay.contains(active);
    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (!inside || active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // Remove the player, overlay and listeners, and restore focus. Does not emit events.
  private teardownOverlay(): void {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.remove();
      this.jwPlayerInstance = null;
    }
    if (this.keydownHandler) {
      document.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = null;
    }
    if (this.overlayDiv?.parentNode) {
      this.overlayDiv.parentNode.removeChild(this.overlayDiv);
    }
    this.overlayDiv = null;
    for (const element of this.inertElements) {
      element.inert = false;
    }
    this.inertElements = [];
    const toFocus = this.previouslyFocused;
    this.previouslyFocused = null;
    if (toFocus?.isConnected) {
      toFocus.focus({ preventScroll: true });
    }
  }

  // User-initiated close (close button or Escape)
  private dismiss(): void {
    const wasOpen = !!this.overlayDiv?.parentNode;
    this.teardownOverlay();
    if (wasOpen) {
      this.notifyListeners('playerDismissed', {});
    }
  }

  // Setup unified event handlers to match iOS and Android
  private setupEventHandlers() {
    if (!this.jwPlayerInstance) return;

    // Ready event
    this.jwPlayerInstance.on('ready', () => {
      this.notifyListeners('ready', {});
    });

    // Error event
    this.jwPlayerInstance.on('error', (error: any) => {
      this.notifyListeners('error', {
        message: error?.message || 'Unknown error',
        code: error?.code || -1,
      });
    });

    // Play event
    this.jwPlayerInstance.on('play', () => {
      this.notifyListeners('play', { reason: 'external' });
    });

    // Pause event
    this.jwPlayerInstance.on('pause', () => {
      this.notifyListeners('pause', { reason: 'external' });
    });

    // Complete event
    this.jwPlayerInstance.on('complete', () => {
      this.notifyListeners('complete', {});
    });

    // Seek event
    this.jwPlayerInstance.on('seek', (event: { position: number; offset: number }) => {
      this.notifyListeners('seek', {
        position: event.position,
        offset: event.offset,
      });
    });

    // Time event (throttled to not fire too often)
    let lastTimeUpdate = 0;
    this.jwPlayerInstance.on('time', (event: { position: number; duration: number }) => {
      const now = Date.now();
      // Throttle to once per second max
      if (now - lastTimeUpdate > 1000) {
        this.notifyListeners('time', {
          position: event.position,
          duration: event.duration,
        });
        lastTimeUpdate = now;
      }
    });

    // Playlist item event
    this.jwPlayerInstance.on('playlistItem', (event: { index: number; item: any }) => {
      this.notifyListeners('playlistItem', {
        index: event.index,
        title: event.item?.title || '',
      });
    });

    // Playlist complete event
    this.jwPlayerInstance.on('playlistComplete', () => {
      this.notifyListeners('playlistComplete', {});
    });

    // Controls visibility event
    this.jwPlayerInstance.on('controls', (event: { controls: boolean }) => {
      this.notifyListeners('controlsChanged', {
        visible: event.controls,
      });
    });
  }

  async pause(): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.pause();
      // Event is fired by the event handler
      return;
    }
    throw new Error('Player not active');
  }

  async stop(): Promise<void> {
    if (this.jwPlayerInstance) {
      this.teardownOverlay();

      // The complete event will be triggered by the JW Player event handler,
      // but since we're removing the player instance, we need to send it manually here
      this.notifyListeners('playerDismissed', {});
      return;
    }
    throw new Error('Player not active');
  }

  async seekTo(options: { time: number }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.seek(options.time);
      return;
    }
    throw new Error('Player not active');
  }

  async setVolume(options: { volume: number }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.setVolume(options.volume);
      return;
    }
    throw new Error('Player not active');
  }

  async getPosition(): Promise<{ position: number }> {
    if (this.jwPlayerInstance) {
      return { position: this.jwPlayerInstance.getPosition() };
    }
    throw new Error('Player not active');
  }

  async getState(): Promise<{ state: number }> {
    if (!this.jwPlayerInstance) {
      // IDLE (no player)
      return { state: 0 };
    }

    // Convert JW Player state to our state format
    // jwplayer: BUFFERING(3), IDLE(0), COMPLETE(4), PAUSED(2), PLAYING(1)
    // our API: IDLE(0), BUFFERING(1), PLAYING(2), PAUSED(3), COMPLETE(4)
    const jwState = this.jwPlayerInstance.getState();
    const stateMap: Record<string, number> = {
      buffering: 1,
      playing: 2,
      paused: 3,
    };

    return { state: stateMap[jwState] ?? 0 };
  }

  async setSpeed(options: { speed: number }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.setPlaybackRate(options.speed);
      return;
    }
    throw new Error('Player not active');
  }

  async setPlaylistIndex(options: { index: number }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.playlistItem(options.index);
      return;
    }
    throw new Error('Player not active');
  }

  async loadPlaylist(options: { playlistUrl: string }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.load(options.playlistUrl);
      return;
    }
    throw new Error('Player not active');
  }

  async loadPlaylistWithItems(options: { playlist: any[] }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.load(options.playlist);
      return;
    }
    throw new Error('Player not active');
  }

  async getAudioTracks(): Promise<{ tracks: any[] }> {
    if (this.jwPlayerInstance) {
      const tracks = this.jwPlayerInstance.getAudioTracks();
      return { tracks };
    }
    throw new Error('Player not active');
  }

  async getCurrentAudioTrack(): Promise<{ index: number }> {
    if (this.jwPlayerInstance) {
      const index = this.jwPlayerInstance.getCurrentAudioTrack();
      return { index };
    }
    throw new Error('Player not active');
  }

  async setCurrentAudioTrack(options: { index: number }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.setCurrentAudioTrack(options.index);
      return;
    }
    throw new Error('Player not active');
  }

  async getCaptions(): Promise<{ captions: any[] }> {
    if (this.jwPlayerInstance) {
      const captions = this.jwPlayerInstance.getCaptionsList();
      return { captions };
    }
    throw new Error('Player not active');
  }

  async getCurrentCaptions(): Promise<{ index: number }> {
    if (this.jwPlayerInstance) {
      const index = this.jwPlayerInstance.getCurrentCaptions();
      return { index };
    }
    throw new Error('Player not active');
  }

  async setCurrentCaptions(options: { index: number }): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.setCurrentCaptions(options.index);
      return;
    }
    throw new Error('Player not active');
  }

  async currentPlaylist(): Promise<any> {
    if (this.jwPlayerInstance) {
      return this.jwPlayerInstance.getPlaylist();
    }
    throw new Error('Player not active');
  }

  async resume(): Promise<void> {
    if (this.jwPlayerInstance) {
      this.jwPlayerInstance.play();
      // Event is fired by the event handler
      return;
    }
    throw new Error('Player not active');
  }

  async getPluginVersion(): Promise<{ version: string }> {
    return { version: 'web' };
  }
}

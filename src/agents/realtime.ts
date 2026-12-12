import type { Point2D } from './types';

export interface RemoteVisitorCursor {
  sessionId: string;
  label: string;
  color: string;
  position: Point2D;
  lastSeenMs: number;
}

export interface RealtimeConfig {
  url: string | undefined;
  anonKey: string | undefined;
  roomId: string;
}

const VISITOR_COLORS = ['#38BDF8', '#F472B6', '#FACC15', '#34D399', '#FB923C'];

export function getRealtimeConfig(): RealtimeConfig {
  return {
    url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
    roomId: (import.meta.env.VITE_ROOM_ID as string | undefined) || 'portfolio-lobby',
  };
}

export function isSupabaseRealtimeConfigured(cfg = getRealtimeConfig()): boolean {
  return Boolean(cfg.url && cfg.anonKey && cfg.url.startsWith('http'));
}

/**
 * Lightweight optional Supabase Realtime Phoenix channel client over native WebSocket.
 * Operates strictly as a secondary enhancement when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are provided.
 * Never fakes remote human visitors when unconfigured.
 */
export class SupabaseCursorRoom {
  private ws: WebSocket | null = null;
  private sessionId: string;
  private label: string;
  private color: string;
  private heartbeatTimer: number | null = null;
  private refCounter = 1;
  private visitors: Map<string, RemoteVisitorCursor> = new Map();
  private onVisitorsChange: (visitors: RemoteVisitorCursor[]) => void;

  constructor(onVisitorsChange: (visitors: RemoteVisitorCursor[]) => void) {
    this.sessionId = `visitor-${Math.random().toString(36).slice(2, 8)}`;
    this.label = `Visitor ${this.sessionId.slice(-4).toUpperCase()}`;
    this.color = VISITOR_COLORS[Math.floor(Math.random() * VISITOR_COLORS.length)];
    this.onVisitorsChange = onVisitorsChange;
  }

  public connect(): boolean {
    const cfg = getRealtimeConfig();
    if (!isSupabaseRealtimeConfigured(cfg) || !cfg.url || !cfg.anonKey) {
      return false;
    }

    try {
      const wsBase = cfg.url.replace(/^http/, 'ws').replace(/\/$/, '');
      const wsUrl = `${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.anonKey)}&vsn=1.0.0`;
      this.ws = new WebSocket(wsUrl);

      this.ws.addEventListener('open', () => {
        this.send('realtime:' + cfg.roomId, 'phx_join', {
          config: {
            broadcast: { self: false },
            presence: { key: this.sessionId },
          },
        });
        this.send('realtime:' + cfg.roomId, 'presence_track', {
          sessionId: this.sessionId,
          label: this.label,
          color: this.color,
        });
        this.heartbeatTimer = window.setInterval(() => {
          this.send('phoenix', 'heartbeat', {});
          this.pruneStaleVisitors();
        }, 15000);
      });

      this.ws.addEventListener('message', (event) => {
        try {
          const payload = JSON.parse(String(event.data));
          if (payload?.event === 'broadcast' && payload?.payload?.type === 'cursor') {
            const data = payload.payload.payload as {
              sessionId?: string;
              label?: string;
              color?: string;
              x?: number;
              y?: number;
            };
            if (data.sessionId && data.sessionId !== this.sessionId && typeof data.x === 'number' && typeof data.y === 'number') {
              this.visitors.set(data.sessionId, {
                sessionId: data.sessionId,
                label: data.label || 'Visitor',
                color: data.color || '#38BDF8',
                position: { x: data.x, y: data.y },
                lastSeenMs: Date.now(),
              });
              this.emit();
            }
          } else if (payload?.event === 'presence_diff' && payload?.payload?.leaves) {
            for (const leftId of Object.keys(payload.payload.leaves)) {
              this.visitors.delete(leftId);
            }
            this.emit();
          }
        } catch {
          // Ignore malformed broadcast messages
        }
      });

      return true;
    } catch {
      return false;
    }
  }

  public broadcastCursor(normX: number, normY: number): void {
    const cfg = getRealtimeConfig();
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.send('realtime:' + cfg.roomId, 'broadcast', {
      type: 'broadcast',
      event: 'cursor',
      payload: {
        sessionId: this.sessionId,
        label: this.label,
        color: this.color,
        x: normX,
        y: normY,
      },
    });
  }

  public disconnect(): void {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.visitors.clear();
    this.emit();
  }

  private pruneStaleVisitors(): void {
    const cutoff = Date.now() - 20000;
    let changed = false;
    for (const [id, v] of this.visitors.entries()) {
      if (v.lastSeenMs < cutoff) {
        this.visitors.delete(id);
        changed = true;
      }
    }
    if (changed) this.emit();
  }

  private emit(): void {
    this.onVisitorsChange(Array.from(this.visitors.values()));
  }

  private send(topic: string, event: string, payload: Record<string, unknown>): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        topic,
        event,
        payload,
        ref: String(this.refCounter++),
      }),
    );
  }
}

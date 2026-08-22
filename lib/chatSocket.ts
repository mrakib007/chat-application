import { io, type Socket } from "socket.io-client";

export type SocketEventMap = {
  connect: () => void;
  disconnect: (reason: string) => void;
  connect_error: (error: Error) => void;
  "message:new": (payload: unknown) => void;
  "conversation:updated": (payload: unknown) => void;
};

export type SocketEventName = keyof SocketEventMap;

export function resolveSocketOrigin(options: {
  socketUrl?: string;
  apiUrl?: string;
} = {}): string {
  const explicitSocketUrl = options.socketUrl?.trim() || process.env.NEXT_PUBLIC_SOCKET_URL?.trim();
  if (explicitSocketUrl) return explicitSocketUrl.replace(/\/+$/, "");

  const restUrl = options.apiUrl?.trim() || process.env.NEXT_PUBLIC_API_URL?.trim();
  if (restUrl) return restUrl.replace(/\/api\/?$/i, "").replace(/\/+$/, "");

  return "https://frontend-task-chatapp.onrender.com";
}

class ChatSocketClient {
  private socket: Socket | null = null;
  private token: string | null = null;
  private listeners: Array<{ event: SocketEventName; handler: unknown }> = [];

  connect(token: string): void {
    if (this.socket && this.token === token) {
      if (!this.socket.connected) this.socket.connect();
      return;
    }

    this.disconnect();
    this.token = token;
    this.socket = io(resolveSocketOrigin(), {
      autoConnect: false,
      auth: { token },
    });
    for (const listener of this.listeners) {
      this.attachListener(listener.event, listener.handler);
    }
    this.socket.connect();
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }

    this.socket = null;
    this.token = null;
  }

  on<K extends SocketEventName>(event: K, handler: SocketEventMap[K]): () => void {
    const listener = { event, handler };
    this.listeners.push(listener);
    this.attachListener(event, handler);
    return () => {
      this.socket?.off(event as never, handler as never);
      this.listeners = this.listeners.filter((item) => item !== listener);
    };
  }

  get connected(): boolean {
    return this.socket?.connected ?? false;
  }

  private attachListener(event: SocketEventName, handler: unknown): void {
    this.socket?.on(event as never, handler as never);
  }
}

export const chatSocket = new ChatSocketClient();

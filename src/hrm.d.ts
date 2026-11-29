interface ImportMeta {
  readonly webpackHot?: {
    data?: { closePromise?: Promise<void> };
    accept(): void;
    dispose(callback: (data: { closePromise?: Promise<void> }) => void): void;
  };
}

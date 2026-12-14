import { Component, type ErrorInfo, type ReactNode } from 'react';

interface PropsErrorBoundary {
  children: ReactNode;
}

interface EstadoErrorBoundary {
  mensajeError: string | null;
}

export class ErrorBoundary extends Component<PropsErrorBoundary, EstadoErrorBoundary> {
  state: EstadoErrorBoundary = { mensajeError: null };

  static getDerivedStateFromError(error: unknown): EstadoErrorBoundary {
    const mensaje = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { mensajeError: mensaje };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('Error de renderizado en CLMIM:', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.mensajeError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-xl rounded-xl border border-rose-300 bg-white p-6 shadow-lg">
          <h1 className="text-lg font-bold text-rose-700">Error al iniciar CLMIM</h1>
          <p className="mt-2 font-mono text-xs text-slate-700">{this.state.mensajeError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-xs font-medium text-white hover:bg-slate-900"
          >
            Recargar aplicación
          </button>
        </div>
      </div>
    );
  }
}

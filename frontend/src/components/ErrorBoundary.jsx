import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('[CropShield] View crashed:', error, info); }
  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="max-w-lg mx-auto mt-16 p-8 rounded-2xl bg-white border border-red-200 shadow-sm text-center">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h2 className="text-lg font-extrabold text-slate-900">Something went wrong in this section</h2>
        <p className="text-sm text-slate-500 mt-1 mb-5">यह सेक्शन लोड नहीं हो पाया। आपका बाकी डेटा सुरक्षित है।</p>
        <button onClick={() => this.setState({ error: null })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700">
          <RefreshCw className="w-4 h-4" /> Retry / दोबारा कोशिश करें
        </button>
      </div>
    );
  }
}

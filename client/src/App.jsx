import React from 'react';
import { Layers } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center mb-4">
          <Layers className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">TeamFlow</h1>
        <p className="mt-2 text-sm text-slate-600">
          Team Task &amp; Project Management System — Application Shell Ready.
        </p>
      </div>
    </div>
  );
}

export default App;

import React from 'react';

const Test = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-green-600 mb-4">✅ React fonctionne!</h1>
        <p className="text-gray-700 mb-4">
          Si vous voyez ce message, React et Tailwind fonctionnent correctement.
        </p>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            <strong>Test 1:</strong> Rendu React ✅
          </p>
          <p className="text-sm text-gray-600">
            <strong>Test 2:</strong> Tailwind CSS ✅
          </p>
          <p className="text-sm text-gray-600">
            <strong>Test 3:</strong> Router ✅
          </p>
        </div>
        <div className="mt-6 space-y-2">
          <a
            href="/login"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-lg font-semibold transition-colors"
          >
            Aller à Login
          </a>
          <a
            href="/admin"
            className="block w-full bg-purple-600 hover:bg-purple-700 text-white text-center py-3 rounded-lg font-semibold transition-colors"
          >
            Aller à Admin
          </a>
        </div>
      </div>
    </div>
  );
};

export default Test;

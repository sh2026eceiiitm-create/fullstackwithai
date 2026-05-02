import React from 'react';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({ 
  title = "No Items Found", 
  description = "We couldn't find anything matching your criteria.", 
  icon: Icon = PackageOpen,
  action 
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in-up">
      <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-6">
        <Icon className="h-10 w-10 text-gray-400" strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-sm mx-auto mb-8">
        {description}
      </p>
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
}

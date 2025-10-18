'use client';

export default function LoadingSpinner({ message = 'Loading...', subMessage = null }) {
  return (
    <div className="card max-w-2xl mx-auto text-center animate-fade-in">
      <div className="flex flex-col items-center justify-center py-12">
        {/* Animated Spinner */}
        <div className="relative w-24 h-24 mb-6">
          {/* Outer ring */}
          <div className="absolute inset-0 border-4 border-primary-200 rounded-full"></div>
          {/* Spinning ring */}
          <div className="absolute inset-0 border-4 border-transparent border-t-primary-600 rounded-full animate-spin"></div>
          {/* Inner icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-10 h-10 text-primary-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        {/* Loading Message */}
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          {message}
        </h3>
        
        {subMessage && (
          <p className="text-gray-600 mb-6">
            {subMessage}
          </p>
        )}

        {/* Progress Steps */}
        <div className="w-full max-w-md space-y-3 mt-8">
          <div className="flex items-center space-x-3 text-left">
            <div className="flex-shrink-0 w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-success-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Connecting to email providers</p>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                <div className="bg-success-600 h-1.5 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-left">
            <div className="flex-shrink-0 w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center animate-pulse">
              <div className="w-3 h-3 bg-primary-600 rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Searching for your email</p>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                <div className="bg-primary-600 h-1.5 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-left">
            <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-500">Analyzing folder placement</p>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                <div className="bg-gray-400 h-1.5 rounded-full" style={{ width: '20%' }}></div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-left">
            <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-500">Generating report</p>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                <div className="bg-gray-400 h-1.5 rounded-full" style={{ width: '0%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Time Estimate */}
        <div className="mt-8 text-sm text-gray-500">
          <p>This usually takes less than 5 minutes</p>
        </div>
      </div>
    </div>
  );
}
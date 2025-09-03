'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Play, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import Link from 'next/link';
import { io, Socket } from 'socket.io-client';

interface TestExecution {
  _id: string;
  testCaseId: {
    _id: string;
    name: string;
    description: string;
    url: string;
    steps: any[];
  };
  status: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  steps: Array<{
    action: string;
    status: string;
    time?: number;
    error?: string;
    screenshot?: string;
  }>;
  metrics?: {
    cpuUsage: string;
    memoryUsage: string;
    networkRequests: number;
  };
  screenshots: string[];
  errorLogs: string[];
  executedBy: string;
}

export default function ExecutionDetails() {
  const params = useParams();
  const router = useRouter();
  const executionId = params.id as string;
  
  const [execution, setExecution] = useState<TestExecution | null>(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [liveProgress, setLiveProgress] = useState<any>(null);
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);

  useEffect(() => {
    fetchExecutionDetails();
    
    // Initialize Socket.io connection
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket server');
      newSocket.emit('join-test-execution', executionId);
    });

    newSocket.on('test-progress', (data) => {
      if (data.executionId === executionId) {
        setLiveProgress(data);
      }
    });

    newSocket.on('test-complete', (data) => {
      if (data.executionId === executionId) {
        setLiveProgress(null);
        fetchExecutionDetails(); // Refresh data
      }
    });

    return () => {
      newSocket.close();
    };
  }, [executionId]);

  const fetchExecutionDetails = async () => {
    try {
      const response = await fetch(`/api/test-executions/${executionId}`);
      if (response.ok) {
        const data = await response.json();
        setExecution(data.data);
      } else {
        console.error('Failed to fetch execution details');
      }
    } catch (error) {
      console.error('Error fetching execution details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'running':
        return <Clock className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading execution details...</p>
        </div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Execution Not Found</h2>
          <p className="text-gray-600 mb-4">The test execution you're looking for doesn't exist.</p>
          <Link href="/" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="btn-secondary">
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Test Execution Details</h1>
                <p className="text-sm text-gray-600">{execution.testCaseId.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(execution.status)}`}>
                {execution.status.toUpperCase()}
              </span>
              {execution.duration && (
                <span className="text-sm text-gray-600">
                  Duration: {execution.duration}ms
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Test Case Information */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Test Case Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <p className="text-gray-900">{execution.testCaseId.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <p className="text-gray-900">{execution.testCaseId.description}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Target URL</label>
                  <p className="text-gray-900 break-all">{execution.testCaseId.url}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Total Steps</label>
                  <p className="text-gray-900">{execution.testCaseId.steps.length}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Started</label>
                  <p className="text-gray-900">{new Date(execution.startTime).toLocaleString()}</p>
                </div>
                {execution.endTime && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Completed</label>
                    <p className="text-gray-900">{new Date(execution.endTime).toLocaleString()}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700">Executed By</label>
                  <p className="text-gray-900">{execution.executedBy}</p>
                </div>
              </div>
            </div>

            {/* Live Progress */}
            {liveProgress && (
              <div className="card mt-6 bg-blue-50 border-blue-200">
                <h3 className="text-lg font-medium text-blue-900 mb-3">Live Progress</h3>
                <div className="space-y-2">
                  <p className="text-sm text-blue-800">
                    <strong>Step {liveProgress.step}:</strong> {liveProgress.message}
                  </p>
                  {liveProgress.duration && (
                    <p className="text-xs text-blue-600">
                      Duration: {liveProgress.duration}ms
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Execution Steps */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Execution Steps</h2>
              <div className="space-y-4">
                {execution.steps.map((step, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <span className="bg-primary-100 text-primary-800 text-sm font-medium px-2 py-1 rounded-full">
                          {index + 1}
                        </span>
                        <h3 className="font-medium text-gray-900 capitalize">{step.action}</h3>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(step.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(step.status)}`}>
                          {step.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      {step.time && <p>Duration: {step.time}ms</p>}
                      {step.error && (
                        <p className="text-red-600 mt-1">
                          <strong>Error:</strong> {step.error}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Screenshots */}
            {execution.screenshots.length > 0 && (
              <div className="card mt-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Screenshots</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {execution.screenshots.map((screenshot, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={`data:image/png;base64,${screenshot}`}
                        alt={`Step ${index + 1} screenshot`}
                        className="w-full h-32 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setSelectedScreenshot(screenshot)}
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                        <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs text-gray-600 mt-1 text-center">Step {index + 1}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error Logs */}
            {execution.errorLogs.length > 0 && (
              <div className="card mt-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Error Logs</h2>
                <div className="space-y-2">
                  {execution.errorLogs.map((error, index) => (
                    <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-sm text-red-800">{error}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Screenshot Modal */}
      {selectedScreenshot && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="max-w-4xl max-h-full p-4">
            <div className="bg-white rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Screenshot</h3>
                <button
                  onClick={() => setSelectedScreenshot(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <img
                src={`data:image/png;base64,${selectedScreenshot}`}
                alt="Full screenshot"
                className="w-full h-auto max-h-[80vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


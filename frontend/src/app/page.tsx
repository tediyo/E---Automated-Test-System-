'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Play,
  FileText,
  BarChart3,
  Settings,
  Plus,
  List,
  Activity,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import Logo from '../components/Logo';

interface TestCase {
  _id: string;
  name: string;
  description: string;
  url: string;
  timeout: number;
  retryCount: number;
  steps: any[];
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

interface TestExecution {
  _id: string;
  testCaseId: string;
  status: string;
  startTime: string;
  duration?: number;
  executedBy: string;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [executions, setExecutions] = useState<TestExecution[]>([]);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [activeExecutions, setActiveExecutions] = useState<Set<string>>(new Set());
  const [executionProgress, setExecutionProgress] = useState<Record<string, any>>({});

  const stats = [
    { label: 'Total Test Cases', value: testCases.length.toString(), icon: FileText, color: 'text-blue-600' },
    { label: 'Tests Run Today', value: executions.filter(e => new Date(e.startTime).toDateString() === new Date().toDateString()).length.toString(), icon: Play, color: 'text-green-600' },
    { label: 'Success Rate', value: '94%', icon: BarChart3, color: 'text-purple-600' },
    { label: 'Avg Response Time', value: '2.3s', icon: Activity, color: 'text-orange-600' },
  ];

  const recentTests = executions
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 3)
    .map(execution => {
      const testCase = testCases.find(tc => tc._id === execution.testCaseId);
      return {
        id: execution._id,
        name: testCase?.name || 'Unknown Test',
        status: execution.status,
        duration: execution.duration ? `${execution.duration}ms` : 'N/A',
        timestamp: new Date(execution.startTime).toLocaleString()
      };
    });

  useEffect(() => {
    // Initialize Socket.io connection
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket server');
    });

    newSocket.on('test-progress', (data) => {
      console.log('Test progress:', data);
      setExecutionProgress(prev => ({
        ...prev,
        [data.executionId]: data
      }));
    });

    newSocket.on('test-complete', (data) => {
      console.log('Test completed:', data);
      setActiveExecutions(prev => {
        const newSet = new Set(prev);
        newSet.delete(data.executionId);
        return newSet;
      });
      setExecutionProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[data.executionId];
        return newProgress;
      });
      // Refresh data after test completion
      fetchData();
    });

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'test-cases' || activeTab === 'executions' || activeTab === 'overview') {
      fetchData();
    }
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const testCasesResponse = await fetch('/api/test-cases');
      if (testCasesResponse.ok) {
        const testCasesData = await testCasesResponse.json();
        setTestCases(testCasesData.data?.testCases || []);
      }

      const executionsResponse = await fetch('/api/test-executions');
      if (executionsResponse.ok) {
        const executionsData = await executionsResponse.json();
        setExecutions(executionsData.data?.executions || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const runTest = async (testCaseId: string) => {
    try {
      const response = await fetch('/api/test-executions/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          testId: testCaseId,
          executedBy: 'user'
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const executionId = result.data.executionId;
        
        // Add to active executions
        setActiveExecutions(prev => new Set(prev).add(executionId));
        
        // Join the execution room for real-time updates
        if (socket) {
          socket.emit('join-test-execution', executionId);
        }
        
        alert(`Test execution started! Execution ID: ${executionId}\n\nChrome browser will open shortly to show the test simulation.`);
        fetchData();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      alert('Failed to start test execution');
    }
  };

  const deleteTestCase = async (testCaseId: string) => {
    if (!confirm('Are you sure you want to delete this test case?')) return;

    try {
      const response = await fetch(`/api/test-cases/${testCaseId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('Test case deleted successfully!');
        fetchData();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      alert('Failed to delete test case');
    }
  };

  const getExecutionStatus = (executionId: string) => {
    if (activeExecutions.has(executionId)) {
      return 'running';
    }
    const execution = executions.find(e => e._id === executionId);
    return execution?.status || 'unknown';
  };

  const getExecutionProgress = (executionId: string) => {
    return executionProgress[executionId];
  };

  return (
    <div>
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'test-cases', label: 'Test Cases', icon: FileText },
              { id: 'executions', label: 'Executions', icon: Play },
              { id: 'reports', label: 'Reports', icon: List },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="card">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg bg-gray-100 ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                      <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Link href="/test-cases/new" className="btn-primary w-full flex items-center justify-center space-x-2">
                    <Plus className="w-4 h-4" />
                    <span>Create New Test Case</span>
                  </Link>
                  <button className="btn-secondary w-full flex items-center justify-center space-x-2">
                    <Play className="w-4 h-4" />
                    <span>Run All Tests</span>
                  </button>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Test Executions</h3>
                <div className="space-y-3">
                  {recentTests.length > 0 ? (
                    recentTests.map((test) => (
                      <div key={test.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{test.name}</p>
                          <p className="text-sm text-gray-500">{test.timestamp}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            test.status === 'passed'
                              ? 'bg-green-100 text-green-800'
                              : test.status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : test.status === 'running'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {test.status}
                          </span>
                          <span className="text-sm text-gray-500">{test.duration}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No test executions yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'test-cases' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Test Cases</h2>
              <Link href="/test-cases/new" className="btn-primary flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Create New Test Case</span>
              </Link>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading test cases...</p>
              </div>
            ) : testCases.length > 0 ? (
              <div className="grid gap-4">
                {testCases.map((testCase) => {
                  const isRunning = Array.from(activeExecutions).some(execId => {
                    const execution = executions.find(e => e._id === execId);
                    return execution?.testCaseId === testCase._id;
                  });
                  
                  return (
                    <div key={testCase._id} className="card">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-medium text-gray-900">{testCase.name}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              testCase.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {testCase.isActive ? 'Active' : 'Inactive'}
                            </span>
                            {isRunning && (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 animate-pulse">
                                Running...
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mt-1">{testCase.description}</p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            <span>URL: {testCase.url}</span>
                            <span>Steps: {testCase.steps.length}</span>
                            <span>Timeout: {testCase.timeout}ms</span>
                            <span>Created: {new Date(testCase.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => runTest(testCase._id)}
                            disabled={isRunning}
                            className={`flex items-center space-x-1 ${
                              isRunning 
                                ? 'bg-gray-400 cursor-not-allowed' 
                                : 'btn-success'
                            }`}
                          >
                            <Play className="w-4 h-4" />
                            <span>{isRunning ? 'Running...' : 'Run'}</span>
                          </button>
                          <Link
                            href={`/test-cases/${testCase._id}/edit`}
                            className="btn-secondary flex items-center space-x-1"
                          >
                            <Edit className="w-4 h-4" />
                            <span>Edit</span>
                          </Link>
                          <button
                            onClick={() => deleteTestCase(testCase._id)}
                            className="btn-error flex items-center space-x-1"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No test cases yet</h3>
                <p className="text-gray-600 mb-4">Get started by creating your first test case</p>
                <Link href="/test-cases/new" className="btn-primary">
                  Create Test Case
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'executions' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Test Executions</h2>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading executions...</p>
              </div>
            ) : executions.length > 0 ? (
              <div className="grid gap-4">
                {executions.map((execution) => {
                  const testCase = testCases.find(tc => tc._id === execution.testCaseId);
                  const isRunning = activeExecutions.has(execution._id);
                  const progress = getExecutionProgress(execution._id);
                  
                  return (
                    <div key={execution._id} className="card">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-medium text-gray-900">
                              {testCase?.name || 'Unknown Test Case'}
                            </h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              execution.status === 'passed' ? 'bg-green-100 text-green-800' :
                              execution.status === 'failed' ? 'bg-red-100 text-red-800' :
                              execution.status === 'running' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {execution.status}
                            </span>
                            {isRunning && (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 animate-pulse">
                                Running...
                              </span>
                            )}
                          </div>
                          
                          {progress && (
                            <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                              <p className="text-sm text-blue-800 font-medium">
                                Step {progress.step}: {progress.message}
                              </p>
                              {progress.duration && (
                                <p className="text-xs text-blue-600 mt-1">
                                  Duration: {progress.duration}ms
                                </p>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            <span>Started: {new Date(execution.startTime).toLocaleString()}</span>
                            {execution.duration && <span>Duration: {execution.duration}ms</span>}
                            <span>Executed by: {execution.executedBy}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Link
                            href={`/executions/${execution._id}`}
                            className="btn-secondary flex items-center space-x-1"
                          >
                            <Eye className="w-4 h-4" />
                            <span>View</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card text-center py-12">
                <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No test executions yet</h3>
                <p className="text-gray-600 mb-4">Run a test case to see executions here</p>
                <button
                  onClick={() => setActiveTab('test-cases')}
                  className="btn-primary"
                >
                  Go to Test Cases
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

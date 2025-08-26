'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Play, 
  FileText, 
  BarChart3, 
  Settings, 
  Plus,
  List,
  Activity
} from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    { label: 'Total Test Cases', value: '24', icon: FileText, color: 'text-blue-600' },
    { label: 'Tests Run Today', value: '12', icon: Play, color: 'text-green-600' },
    { label: 'Success Rate', value: '94%', icon: BarChart3, color: 'text-purple-600' },
    { label: 'Avg Response Time', value: '2.3s', icon: Activity, color: 'text-orange-600' },
  ];

  const recentTests = [
    { id: '1', name: 'Login Flow Test', status: 'passed', duration: '3.2s', timestamp: '2 minutes ago' },
    { id: '2', name: 'User Registration', status: 'failed', duration: '5.1s', timestamp: '15 minutes ago' },
    { id: '3', name: 'Payment Process', status: 'passed', duration: '4.7s', timestamp: '1 hour ago' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Automated Test System</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="btn-primary flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>New Test</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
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

            {/* Quick Actions */}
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
                  {recentTests.map((test) => (
                    <div key={test.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{test.name}</p>
                        <p className="text-sm text-gray-500">{test.timestamp}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          test.status === 'passed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {test.status}
                        </span>
                        <span className="text-sm text-gray-500">{test.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'test-cases' && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Cases</h2>
            <p className="text-gray-600">Test case management interface will be implemented here.</p>
          </div>
        )}

        {activeTab === 'executions' && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Executions</h2>
            <p className="text-gray-600">Test execution monitoring interface will be implemented here.</p>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Reports</h2>
            <p className="text-gray-600">Performance reports and analytics will be implemented here.</p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Settings</h2>
            <p className="text-gray-600">System configuration and settings will be implemented here.</p>
          </div>
        )}
      </main>
    </div>
  );
}

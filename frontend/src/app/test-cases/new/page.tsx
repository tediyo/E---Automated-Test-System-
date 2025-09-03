'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, Save, Play } from 'lucide-react';
import Link from 'next/link';

interface TestStep {
  action: 'goto' | 'type' | 'click' | 'wait' | 'assert';
  selector?: string;
  value?: string;
  expectedOutcome?: string;
  order: number;
  timeout?: number;
}

export default function NewTestCase() {
  const router = useRouter();
  const [testCase, setTestCase] = useState({
    name: '',
    description: '',
    url: '',
    timeout: 30000,
    retryCount: 2,
    steps: [] as TestStep[]
  });

  const [currentStep, setCurrentStep] = useState<TestStep>({
    action: 'goto',
    selector: '',
    value: '',
    expectedOutcome: '',
    order: 0,
    timeout: 5000
  });

  const addStep = () => {
    if (currentStep.action === 'goto' && !currentStep.value) {
      alert('Please enter a URL for the goto action');
      return;
    }
    if (currentStep.action === 'type' && (!currentStep.selector || !currentStep.value)) {
      alert('Please enter both selector and value for the type action');
      return;
    }
    if (currentStep.action === 'click' && !currentStep.selector) {
      alert('Please enter a selector for the click action');
      return;
    }

    const newStep = {
      ...currentStep,
      order: testCase.steps.length
    };

    setTestCase(prev => ({
      ...prev,
      steps: [...prev.steps, newStep]
    }));

    // Reset current step
    setCurrentStep({
      action: 'goto',
      selector: '',
      value: '',
      expectedOutcome: '',
      order: testCase.steps.length + 1,
      timeout: 5000
    });
  };

  const removeStep = (index: number) => {
    setTestCase(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index).map((step, i) => ({ ...step, order: i }))
    }));
  };

  const saveTestCase = async () => {
    if (!testCase.name || !testCase.url || testCase.steps.length === 0) {
      alert('Please fill in all required fields and add at least one step');
      return;
    }

    try {
      console.log('Sending test case data:', {
        ...testCase,
        createdBy: 'user'
      });

      const response = await fetch('/api/test-cases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...testCase,
          createdBy: 'user'
        }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        const result = await response.json();
        console.log('Success response:', result);
        alert('Test case created successfully!');
        router.push('/');
      } else {
        const error = await response.json();
        console.error('Error response:', error);
        alert(`Error: ${error.error || 'Unknown error occurred'}`);
      }
    } catch (error) {
      console.error('Network error:', error);
      alert(`Failed to create test case: ${error instanceof Error ? error.message : 'Network error'}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="btn-secondary">
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Create New Test Case</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={saveTestCase} className="btn-primary flex items-center space-x-2">
                <Save className="w-4 h-4" />
                <span>Save Test Case</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Test Case Details */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Test Case Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Test Name *
                  </label>
                  <input
                    type="text"
                    value={testCase.name}
                    onChange={(e) => setTestCase(prev => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    placeholder="Enter test case name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={testCase.description}
                    onChange={(e) => setTestCase(prev => ({ ...prev, description: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Enter test case description"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target URL *
                  </label>
                  <input
                    type="url"
                    value={testCase.url}
                    onChange={(e) => setTestCase(prev => ({ ...prev, url: e.target.value }))}
                    className="input-field"
                    placeholder="https://example.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Timeout (ms)
                    </label>
                    <input
                      type="number"
                      value={testCase.timeout}
                      onChange={(e) => setTestCase(prev => ({ ...prev, timeout: parseInt(e.target.value) }))}
                      className="input-field"
                      min="1000"
                      step="1000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Retry Count
                    </label>
                    <input
                      type="number"
                      value={testCase.retryCount}
                      onChange={(e) => setTestCase(prev => ({ ...prev, retryCount: parseInt(e.target.value) }))}
                      className="input-field"
                      min="0"
                      max="5"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Test Steps */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Test Steps</h2>
              
              {/* Add Step Form */}
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Add New Step</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                    <select
                      value={currentStep.action}
                      onChange={(e) => setCurrentStep(prev => ({ ...prev, action: e.target.value as TestStep['action'] }))}
                      className="input-field"
                    >
                      <option value="goto">Navigate to URL</option>
                      <option value="type">Type Text</option>
                      <option value="click">Click Element</option>
                      <option value="wait">Wait</option>
                      <option value="assert">Assert</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Timeout (ms)</label>
                    <input
                      type="number"
                      value={currentStep.timeout}
                      onChange={(e) => setCurrentStep(prev => ({ ...prev, timeout: parseInt(e.target.value) }))}
                      className="input-field"
                      min="1000"
                      step="1000"
                    />
                  </div>
                </div>

                {currentStep.action === 'goto' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">URL</label>
                    <input
                      type="text"
                      value={currentStep.value}
                      onChange={(e) => setCurrentStep(prev => ({ ...prev, value: e.target.value }))}
                      className="input-field"
                      placeholder="https://example.com"
                    />
                  </div>
                )}

                {currentStep.action === 'type' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Selector</label>
                      <input
                        type="text"
                        value={currentStep.selector}
                        onChange={(e) => setCurrentStep(prev => ({ ...prev, selector: e.target.value }))}
                        className="input-field"
                        placeholder="input[name='username']"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
                      <input
                        type="text"
                        value={currentStep.value}
                        onChange={(e) => setCurrentStep(prev => ({ ...prev, value: e.target.value }))}
                        className="input-field"
                        placeholder="Enter text to type"
                      />
                    </div>
                  </div>
                )}

                {currentStep.action === 'click' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Selector</label>
                    <input
                      type="text"
                      value={currentStep.selector}
                      onChange={(e) => setCurrentStep(prev => ({ ...prev, selector: e.target.value }))}
                      className="input-field"
                      placeholder="button[type='submit']"
                    />
                  </div>
                )}

                {currentStep.action === 'wait' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (ms)</label>
                    <input
                      type="number"
                      value={currentStep.value}
                      onChange={(e) => setCurrentStep(prev => ({ ...prev, value: e.target.value }))}
                      className="input-field"
                      placeholder="2000"
                    />
                  </div>
                )}

                {currentStep.action === 'assert' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Selector</label>
                      <input
                        type="text"
                        value={currentStep.selector}
                        onChange={(e) => setCurrentStep(prev => ({ ...prev, selector: e.target.value }))}
                        className="input-field"
                        placeholder="h1.title"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Expected Outcome</label>
                      <input
                        type="text"
                        value={currentStep.expectedOutcome}
                        onChange={(e) => setCurrentStep(prev => ({ ...prev, expectedOutcome: e.target.value }))}
                        className="input-field"
                        placeholder="Welcome to our site"
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={addStep}
                  className="btn-primary flex items-center space-x-2 mt-4"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Step</span>
                </button>
              </div>

              {/* Steps List */}
              <div className="space-y-3">
                {testCase.steps.map((step, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2 py-1 rounded-full">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900 capitalize">{step.action}</p>
                        {step.selector && <p className="text-sm text-gray-500">Selector: {step.selector}</p>}
                        {step.value && <p className="text-sm text-gray-500">Value: {step.value}</p>}
                        {step.expectedOutcome && <p className="text-sm text-gray-500">Expected: {step.expectedOutcome}</p>}
                      </div>
                    </div>
                    <button
                      onClick={() => removeStep(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {testCase.steps.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p>No steps added yet. Add your first test step above.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

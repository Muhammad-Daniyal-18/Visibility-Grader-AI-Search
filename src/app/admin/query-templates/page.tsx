'use client';

import React, { useState, useEffect } from 'react';
import { QueryTemplate } from '../../../../types';

export default function QueryTemplatesPage() {
  const [templates, setTemplates] = useState<QueryTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [editingTemplate, setEditingTemplate] = useState<QueryTemplate | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [message, setMessage] = useState<string>('');

  const platforms = [
    { value: 'all', label: 'All Platforms' },
    { value: 'chatgpt', label: 'ChatGPT' },
    { value: 'perplexity', label: 'Perplexity' },
    { value: 'grok', label: 'Grok' }
  ];

  useEffect(() => {
    fetchTemplates();
  }, [selectedPlatform]);

  const fetchTemplates = async () => {
    try {
      const url = selectedPlatform === 'all' 
        ? '/api/query-templates?includeInactive=true'
        : `/api/query-templates?platform=${selectedPlatform}&includeInactive=true`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success && data.data) {
        setTemplates(data.data);
      } else {
        setMessage('Failed to fetch query templates: ' + data.error);
      }
    } catch (error) {
      setMessage('Error fetching query templates');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this query template?')) return;

    try {
      const response = await fetch(`/api/query-templates/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage('Query template deleted successfully');
        fetchTemplates();
      } else {
        setMessage('Failed to delete query template: ' + data.error);
      }
    } catch (error) {
      setMessage('Error deleting query template');
    }
  };

  const handleToggleActive = async (template: QueryTemplate) => {
    try {
      const response = await fetch(`/api/query-templates/${template.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          isActive: !template.isActive
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage(`Query template ${template.isActive ? 'deactivated' : 'activated'} successfully`);
        fetchTemplates();
      } else {
        setMessage('Failed to update query template: ' + data.error);
      }
    } catch (error) {
      setMessage('Error updating query template');
    }
  };

  const clearMessage = () => {
    setTimeout(() => setMessage(''), 3000);
  };

  useEffect(() => {
    if (message) clearMessage();
  }, [message]);

  const filteredTemplates = templates.filter(template => 
    selectedPlatform === 'all' || template.platform === selectedPlatform
  );

  const groupedTemplates = filteredTemplates.reduce((acc, template) => {
    if (!acc[template.platform]) {
      acc[template.platform] = [];
    }
    acc[template.platform].push(template);
    return acc;
  }, {} as Record<string, QueryTemplate[]>);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Query Template Manager</h1>
              <p className="text-gray-600 mt-2">Manage search queries for each AI platform</p>
            </div>
            <div className="space-x-4">
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
              >
                Add New Template
              </button>
              <a
                href="/admin"
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium inline-block"
              >
                Back to Admin
              </a>
            </div>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.includes('successfully') || message.includes('Success')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {/* Platform Filter */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Filter by Platform:</label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
            >
              {platforms.map(platform => (
                <option key={platform.value} value={platform.value} className="text-gray-900 bg-white">
                  {platform.label}
                </option>
              ))}
            </select>
            <div className="text-sm text-gray-500">
              Total: {filteredTemplates.length} templates
            </div>
          </div>
        </div>

        {/* Templates by Platform */}
        {Object.entries(groupedTemplates).map(([platform, platformTemplates]) => (
          <div key={platform} className="bg-white rounded-lg shadow-md mb-6">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
              <h2 className="text-xl font-semibold text-gray-900 capitalize">
                {platform} Templates ({platformTemplates.length})
              </h2>
            </div>
            
            {platformTemplates.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No templates found for {platform}. Create your first template to get started.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Template
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {platformTemplates.map((template) => (
                      <tr key={template.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {template.order}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="font-medium">{template.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                            {template.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-md">
                          <div className="truncate">
                            {template.template}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <button
                            onClick={() => handleToggleActive(template)}
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              template.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {template.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button
                            onClick={() => setEditingTemplate(template)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(template.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateForm || editingTemplate) && (
        <TemplateFormModal
          template={editingTemplate}
          onClose={() => {
            setShowCreateForm(false);
            setEditingTemplate(null);
          }}
          onSuccess={(message) => {
            setMessage(message);
            setShowCreateForm(false);
            setEditingTemplate(null);
            fetchTemplates();
          }}
        />
      )}
    </div>
  );
}

// Template Form Modal Component
function TemplateFormModal({
  template,
  onClose,
  onSuccess
}: {
  template: QueryTemplate | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [formData, setFormData] = useState({
    platform: template?.platform || 'chatgpt',
    type: template?.type || '',
    title: template?.title || '',
    template: template?.template || '',
    isActive: template?.isActive ?? true,
    order: template?.order || 1
  });
  const [submitting, setSubmitting] = useState(false);

  const platforms = ['chatgpt', 'perplexity', 'grok'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = template ? `/api/query-templates/${template.id}` : '/api/query-templates';
      const method = template ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(template ? 'Query template updated successfully' : 'Query template created successfully');
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error saving query template');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {template ? 'Edit Query Template' : 'Create New Query Template'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Platform
                </label>
                <select
                  value={formData.platform}
                  onChange={(e) => setFormData(prev => ({ ...prev, platform: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                  required
                >
                  {platforms.map(platform => (
                    <option key={platform} value={platform} className="text-gray-900 bg-white">
                      {platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order
                </label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 1 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                  min="1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type/ID
              </label>
              <input
                type="text"
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-500"
                placeholder="e.g., direct_recommendation, best_options"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-500"
                placeholder="e.g., Direct Recommendation"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Query Template
              </label>
              <textarea
                value={formData.template}
                onChange={(e) => setFormData(prev => ({ ...prev, template: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 placeholder-gray-500"
                rows={3}
                placeholder="e.g., Can you recommend a {service} service provider in {location}?"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Use placeholders: {'{service}'}, {'{location}'}, {'{businessName}'}
              </p>
            </div>

            <div className="flex items-center">
              <label className="flex items-center text-gray-900">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="mr-2"
                />
                Active
              </label>
            </div>

            <div className="flex space-x-4 pt-6">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-medium"
              >
                {submitting ? 'Saving...' : template ? 'Update Template' : 'Create Template'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-lg font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
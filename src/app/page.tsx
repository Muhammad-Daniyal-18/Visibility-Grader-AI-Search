'use client';

import React, { useState, useEffect } from 'react';
import { Question } from '../../types';
import { api } from '../../lib/api/client';
import { renderFormField, validateForm } from '../../lib/utils/form';

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitMessage, setSubmitMessage] = useState<string>('');

  // Fetch questions on component mount
  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await api.questions.getQuestions();
      if (response.success && response.data) {
        setQuestions(response.data);
        // Initialize form data with empty values
        const initialFormData: Record<string, string> = {};
        response.data.forEach(q => {
          initialFormData[q.id] = '';
        });
        setFormData(initialFormData);
      } else {
        console.error('Failed to fetch questions:', response.error);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (questionId: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [questionId]: value
    }));
    // Clear error for this field if it exists
    if (errors[questionId]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[questionId];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setErrors({});
  setSubmitMessage('');

  // If "Other" is selected, replace it in formData before validation
  if (formData['service-category'] === 'Other') {
    const customValue = formData['service-category-other']?.trim();
    if (!customValue) {
      setErrors({ 'service-category': 'Please specify your service type' });
      return;
    }
    formData['service-category'] = customValue; // overwrite with user text
    delete formData['service-category-other']; // optional cleanup
  }

  // Validate form
  const validation = validateForm(questions, formData);
  if (!validation.isValid) {
    setErrors(validation.errors);
    return;
  }

  setSubmitting(true);
  try {
    // First submit the form data
    await api.submissions.submitForm(formData);

    // Then create a visibility report
    const reportData = {
      businessName: formData['company-name'] || '',
      service: formData['service-category'] || '',
      location: formData['city-served'] || '',
      website: formData['company-website'] || '',
      email: formData['email-address'] || ''
    };

    const reportResponse = await fetch('/api/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(reportData),
    });

    const reportResult = await reportResponse.json();

    if (reportResult.success && reportResult.data) {
      // Redirect to results page
      window.location.href = `/results/${reportResult.data.id}`;
    } else {
      setSubmitMessage('There was an error generating your AI visibility report. Please try again.');
    }
  } catch (error) {
    console.error('Error submitting form:', error);
    setSubmitMessage('There was an error processing your request. Please try again.');
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 md:p-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-4">
            Free AI Ranking
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            See How Your Business Ranks in AI Search
          </h1>
          <p className="text-gray-700 text-lg leading-relaxed">
            Enter your information below to see how your business appears in AI search results
            compared to your competitors
          </p>
        </div>

        {/* Form */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading questions...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {questions.map((question) => (
              <div key={question.id}>
                <label htmlFor={question.id} className="block text-sm font-medium text-gray-900 mb-2">
                  {question.label}
                  {question.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                
                {renderFormField(
                  question,
                  formData[question.id] || '',
                  (value) => handleInputChange(question.id, value)
                )}

                {question.id === 'service-category' && formData['service-category'] === 'Other' && (
                  <div className="mt-2">
                    <label htmlFor="service-category-other" className="sr-only">Please specify your service</label>
                    <input
                      type="text"
                      id="service-category-other"
                      name="service-category-other"
                      value={formData['service-category-other'] || ''}
                      onChange={(e) => handleInputChange('service-category-other', e.target.value)}
                      placeholder="Please specify your service (e.g., Carpenter, Tree Services)"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                      required
                    />
                  </div>
                )}
                
                {question.helpText && (
                  <p className="text-sm text-gray-600 mt-1">{question.helpText}</p>
                )}
                
                {errors[question.id] && (
                  <p className="text-sm text-red-600 mt-1">{errors[question.id]}</p>
                )}
              </div>
            ))}

            {/* Submit Message */}
            {submitMessage && (
              <div className={`p-4 rounded-lg ${submitMessage.includes('error') || submitMessage.includes('Error') 
                ? 'bg-red-50 text-red-700 border border-red-200' 
                : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                {submitMessage}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || questions.length === 0}
              className={`w-full font-semibold py-4 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl ${
                submitting || questions.length === 0
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {submitting ? 'Submitting...' : 'Check My AI Ranking'}
            </button>
          </form>
        )}

        {/* Powered By Section */}
        <div className="mt-12 text-center">
          <p className="text-xs text-gray-500 font-medium tracking-wider uppercase mb-6">
            POWERED BY
          </p>
          <div className="flex items-center justify-center space-x-8 flex-wrap gap-6">
            {/* OpenAI ChatGPT */}
            <div className="flex items-center space-x-2 text-gray-800">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142-.0852 4.783-2.7582a.7712.7712 0 0 0 .7806 0l5.8428 3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/>
              </svg>
              <span className="text-sm font-medium">OpenAI</span>
              <span className="text-xs text-gray-600">ChatGPT</span>
            </div>

            {/* Perplexity */}
            <div className="flex items-center space-x-2 text-gray-800">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10l10 5 10-5V7l-10-5zm8 14.5l-8 4-8-4V8.5l8-4 8 4v8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <span className="text-sm font-medium">perplexity</span>
            </div>



            {/* Grok */}
            <div className="flex items-center space-x-2 text-gray-800">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              <span className="text-sm font-medium">Grok</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
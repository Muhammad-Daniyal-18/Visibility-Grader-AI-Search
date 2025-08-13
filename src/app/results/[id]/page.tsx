'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { VisibilityReport, SearchResult } from '../../../../types';

interface ResultsPageProps {
  params: Promise<{ id: string }>;
}

export default function ResultsPage({ params }: ResultsPageProps) {
  const resolvedParams = use(params);
  const [report, setReport] = useState<VisibilityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [expandedQueries, setExpandedQueries] = useState<Set<string>>(new Set());
  const router = useRouter();

  useEffect(() => {
    fetchReport();
    // If processing, poll for updates
    const interval = setInterval(() => {
      if (report?.status === 'processing') {
        fetchReport();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [resolvedParams.id, report?.status]);

  const fetchReport = async () => {
    try {
      const response = await fetch(`/api/reports/${resolvedParams.id}`);
      const data = await response.json();
      
      if (data.success) {
        setReport(data.data);
      } else {
        setError(data.error || 'Failed to load report');
      }
    } catch (err) {
      setError('Error loading report');
    } finally {
      setLoading(false);
    }
  };

  const toggleQueryExpansion = (queryId: string) => {
    const newExpanded = new Set(expandedQueries);
    if (newExpanded.has(queryId)) {
      newExpanded.delete(queryId);
    } else {
      newExpanded.add(queryId);
    }
    setExpandedQueries(newExpanded);
  };

  const downloadReport = async (format: 'txt' | 'readme') => {
    try {
      const response = await fetch(`/api/reports/${resolvedParams.id}/download?format=${format}`);
      
      if (!response.ok) {
        throw new Error('Failed to download report');
      }

      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `report-${resolvedParams.id}.${format}`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report. Please try again.');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreDescription = (score: number) => {
    if (score >= 70) return 'Good visibility in AI search results';
    if (score >= 40) return 'Moderate visibility in AI search results';
    return 'Limited visibility in AI search results';
  };

  const copyURL = () => {
    navigator.clipboard.writeText(window.location.href);
    // You could add a toast notification here
  };

  const shareResults = () => {
    if (navigator.share) {
      navigator.share({
        title: 'AI Search Visibility Report',
        url: window.location.href
      });
    } else {
      copyURL();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your AI visibility report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Report Not Found</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Create New Report
          </button>
        </div>
      </div>
    );
  }

  // Helper functions defined first to avoid hoisting issues
  const getPlatformDisplayName = (platform: string) => {
    switch (platform) {
      case 'chatgpt': return 'ChatGPT';
      case 'perplexity': return 'Perplexity';
      case 'grok': return 'Grok';
      default: return platform.charAt(0).toUpperCase() + platform.slice(1);
    }
  };

  const getPlatformIcon = (platform: string) => {
    // Return appropriate icon SVG for each platform
    switch (platform) {
      case 'chatgpt':
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142-.0852 4.783-2.7582a.7712.7712 0 0 0 .7806 0l5.8428 3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/>
          </svg>
        );
      case 'perplexity':
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L2 7v10l10 5 10-5V7l-10-5zm8 14.5l-8 4-8-4V8.5l8-4 8 4v8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        );

      case 'grok':
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5-1.5 1.5-5-5v-.79l-.27-.27C12.59 15.41 11.11 16 9.5 16A6.5 6.5 0 0 1 3 9.5A6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14 14 12 14 9.5 12 5 9.5 5z"/>
          </svg>
        );
    }
  };

  // Show processing status with real-time updates
  const isProcessing = report.status === 'processing';
  const availablePlatforms = ['chatgpt', 'perplexity', 'grok'];
  
  // Get unique platforms and filter for actually completed ones
  const allPlatforms = report.platforms || [];
  const uniquePlatforms = allPlatforms.reduce((acc: any[], platform: any) => {
    // Only add if we don't already have this platform, or if this one is more complete
    const existingIndex = acc.findIndex(p => p.platform === platform.platform);
    if (existingIndex === -1) {
      acc.push(platform);
    } else if (platform.status === 'completed' && acc[existingIndex].status !== 'completed') {
      acc[existingIndex] = platform; // Replace with completed version
    }
    return acc;
  }, []);
  
  const completedPlatforms = uniquePlatforms.filter(p => p.status === 'completed');
  const processingPlatforms = uniquePlatforms.filter(p => p.status === 'processing');
  
  const getPlatformStatus = (platform: string) => {
    const completed = completedPlatforms.find(p => p.platform === platform);
    if (completed) return 'completed';
    
    const processing = processingPlatforms.find(p => p.platform === platform);
    if (processing) return 'processing';
    
    // If report is still processing, determine current platform
    if (isProcessing) {
      const currentProcessingIndex = completedPlatforms.length;
      const platformIndex = availablePlatforms.indexOf(platform);
      
      if (platformIndex === currentProcessingIndex) return 'processing';
      if (platformIndex < currentProcessingIndex) return 'completed';
      return 'waiting';
    }
    
    return 'waiting';
  };

  const getQueryDisplayName = (queryId: string) => {
    switch (queryId) {
      case 'direct_recommendation': return 'Direct Recommendation';
      case 'best_options': return 'Best Options Search';
      case 'location_based': return 'Location-Based Search';
      case 'top_rated': return 'Top Rated Search';
      case 'local_search': return 'Local Business Search';
      default: return queryId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const renderQueryStatus = (query: any) => {
    const status = query.status || 'pending';
    
    switch (status) {
      case 'pending':
        return (
          <div className="flex items-center space-x-2">
            <div className="rounded-full h-4 w-4 bg-gray-300 flex items-center justify-center">
              <div className="rounded-full h-2 w-2 bg-gray-500"></div>
            </div>
            <span className="text-sm text-gray-500">Queued</span>
          </div>
        );
      case 'processing':
        return (
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm text-blue-600 font-medium">Processing...</span>
          </div>
        );
      case 'completed':
        return (
          <div className="flex items-center space-x-2">
            {query.found ? (
              <div className="rounded-full h-4 w-4 bg-green-500 flex items-center justify-center">
                <svg className="h-2 w-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            ) : (
              <div className="rounded-full h-4 w-4 bg-red-500 flex items-center justify-center">
                <svg className="h-2 w-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            )}
            {query.found ? (
              <span className="text-sm text-green-600 font-medium">
                ✓ Found
              </span>
            ) : (
              <span className="text-sm text-red-600 font-medium">
                ✗ Not Found
              </span>
            )}
          </div>
        );
      case 'failed':
        return (
          <div className="flex items-center space-x-2">
            <div className="rounded-full h-4 w-4 bg-red-500 flex items-center justify-center">
              <svg className="h-2 w-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-sm text-red-600 font-medium">Failed</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center space-x-2">
            <div className="rounded-full h-4 w-4 bg-gray-300"></div>
            <span className="text-sm text-gray-500">Unknown</span>
          </div>
        );
    }
  };

  const renderProcessingPlatform = (platform: string) => {
    const status = getPlatformStatus(platform);
    const platformResult = uniquePlatforms.find(p => p.platform === platform);
    
    return (
      <div key={platform} className="bg-white rounded-lg p-6 shadow-sm border">
        {/* Platform Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            {getPlatformIcon(platform)}
            <span className="font-semibold text-lg text-gray-900">{getPlatformDisplayName(platform)}</span>
          </div>
          
          {status === 'processing' && (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span className="text-sm text-blue-600 font-medium">Analyzing...</span>
            </div>
          )}
          
          {status === 'completed' && (
            <div className="flex items-center space-x-2">
              <div className="rounded-full h-5 w-5 bg-green-500 flex items-center justify-center">
                <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              {platformResult && (
                <span className={`font-semibold text-lg ${getScoreColor(platformResult.score)}`}>
                  {platformResult.score}%
                </span>
              )}
            </div>
          )}
          
          {status === 'waiting' && (
            <div className="flex items-center space-x-2">
              <div className="rounded-full h-5 w-5 bg-gray-300 flex items-center justify-center">
                <div className="rounded-full h-2 w-2 bg-gray-500"></div>
              </div>
              <span className="text-sm text-gray-500">Waiting in queue</span>
            </div>
          )}
        </div>
        
        {/* Individual Questions */}
        <div className="space-y-3">
          {platformResult?.queries?.map((query: any, index: number) => (
            <div key={query.queryId} className="border rounded-lg p-4 bg-gray-50">
              {/* Question Header */}
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">
                  {getQueryDisplayName(query.queryId)}
                </h4>
                {renderQueryStatus(query)}
              </div>
              
              {/* Question Text */}
              <p className="text-sm text-gray-600 mb-3">
                {query.query}
              </p>
              
              {/* Response */}
              {query.status === 'completed' && query.response && (
                <div className="bg-white rounded p-3 border border-gray-200">
                  <h5 className="text-xs font-medium text-gray-700 mb-1">AI Response:</h5>
                  <p className="text-sm text-gray-800 line-clamp-3">
                    {query.response}
                  </p>
                  
                  {/* Business Mentions */}
                  {query.businessMentions && query.businessMentions.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <h6 className="text-xs font-medium text-green-700 mb-1">Business Mentions:</h6>
                      <div className="flex flex-wrap gap-1">
                        {query.businessMentions.map((mention: string, idx: number) => (
                          <span key={idx} className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                            {mention}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Error State */}
              {query.status === 'failed' && (
                <div className="bg-red-50 rounded p-3 border border-red-200">
                  <p className="text-sm text-red-700">
                    {query.response || 'Failed to process this query'}
                  </p>
                </div>
              )}
            </div>
          )) || (
            // Show placeholder questions when no queries yet
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border rounded-lg p-4 bg-gray-50 animate-pulse">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-4 bg-gray-300 rounded w-32"></div>
                    <div className="h-4 bg-gray-300 rounded w-16"></div>
                  </div>
                  <div className="h-3 bg-gray-300 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Platform Summary */}
        {status === 'completed' && platformResult && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Total Questions: {platformResult.queries.length}
              </span>
              <span className="text-gray-600">
                Found: {platformResult.queries.filter(q => q.found).length}
              </span>
              <span className={`font-medium ${getScoreColor(platformResult.score)}`}>
                Score: {platformResult.score}%
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              🔍 AI Visibility Analysis in Progress
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We're analyzing how your business appears across different AI platforms. 
              Results will update in real-time as each platform completes.
            </p>
          </div>

          {/* Business Info Card */}
          <div className="bg-white rounded-lg p-6 shadow-sm mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Analysis Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Business:</span>
                <p className="text-gray-900">{report.businessName}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Service:</span>
                <p className="text-gray-900">{report.service}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Location:</span>
                <p className="text-gray-900">{report.location}</p>
              </div>
            </div>
          </div>

          {/* Current Score Display */}
          {(completedPlatforms.length > 0 || processingPlatforms.length > 0) && (
            <div className="bg-white rounded-lg p-6 shadow-sm mb-8 text-center">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Current Score</h2>
              <div className={`text-4xl font-bold ${getScoreColor(report.overallScore)} mb-2`}>
                {report.overallScore}%
              </div>
              <p className="text-gray-600">
                Based on {completedPlatforms.length} of {availablePlatforms.length} platforms
                {processingPlatforms.length > 0 && ` (${processingPlatforms.length} in progress)`}
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (completedPlatforms.length / availablePlatforms.length) * 100)}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Platform Status */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Platform Analysis Status</h2>
            {availablePlatforms.map(platform => renderProcessingPlatform(platform))}
          </div>

          {/* Auto-refresh notice */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              ⟳ This page automatically refreshes every 3 seconds with new results
            </p>
          </div>
        </div>
      </div>
    );
  }

  const platformOrder = ['chatgpt', 'perplexity', 'grok'];
  
  // Deduplicate platforms for completed report (same logic as processing screen)
  const allReportPlatforms = report.platforms || [];
  const uniqueReportPlatforms = allReportPlatforms.reduce((acc: any[], platform: any) => {
    // Only add if we don't already have this platform, or if this one is more complete
    const existingIndex = acc.findIndex(p => p.platform === platform.platform);
    if (existingIndex === -1) {
      acc.push(platform);
    } else if (platform.status === 'completed' && acc[existingIndex].status !== 'completed') {
      acc[existingIndex] = platform; // Replace with completed version
    } else if (platform.queries && platform.queries.length > acc[existingIndex].queries?.length) {
      acc[existingIndex] = platform; // Replace with version that has more queries
    }
    return acc;
  }, []);
  
  const sortedPlatforms = uniqueReportPlatforms.sort((a, b) => {
    return platformOrder.indexOf(a.platform) - platformOrder.indexOf(b.platform);
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-start items-start mb-4">
            <button
              onClick={() => router.push('/')}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="inline-block bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium mb-4">
              Analysis Complete
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Your AI Search Visibility Report
            </h1>
            <p className="text-gray-600 text-lg">
              Here's how <span className="text-blue-600 font-semibold">{report.businessName}</span> ({report.service}) appears in AI search results for <span className="text-blue-600 font-semibold">{report.location}</span>
            </p>
          </div>

          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Download Your Report</h3>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => downloadReport('txt')}
                className="flex items-center text-gray-600 hover:text-gray-900 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                TXT
              </button>
              <button
                onClick={() => downloadReport('readme')}
                className="flex items-center text-gray-600 hover:text-gray-900 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                README
              </button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Overall Score */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Overall Score</h2>
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-gray-200"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${(report.overallScore / 100) * 283} 283`}
                    className={getScoreColor(report.overallScore)}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${getScoreColor(report.overallScore)}`}>
                      {report.overallScore}
                    </div>
                    <div className="text-sm text-gray-500">out of 100</div>
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm">
                {getScoreDescription(report.overallScore)}
              </p>
            </div>
          </div>

          {/* Platform Breakdown */}
          <div className="md:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Platform Breakdown</h2>
            
            <div className="space-y-4">
              {sortedPlatforms.map(platform => (
                <div key={platform.platform} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="flex items-center mr-4">
                        <div className={`w-3 h-3 rounded-full mr-2 ${
                          platform.overallFound 
                            ? platform.score >= 70 ? 'bg-green-500' : platform.score >= 40 ? 'bg-yellow-500' : 'bg-orange-500'
                            : 'bg-red-500'
                        }`}></div>
                        <div className="flex items-center space-x-2">
                          {getPlatformIcon(platform.platform)}
                          <h3 className="font-semibold text-gray-900">{getPlatformDisplayName(platform.platform)}</h3>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        platform.score >= 70 ? 'bg-green-100 text-green-800' :
                        platform.score >= 40 ? 'bg-yellow-100 text-yellow-800' :
                        platform.score > 0 ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {platform.score >= 70 ? 'Good' :
                         platform.score >= 40 ? 'Fair' :
                         platform.score > 0 ? 'Poor' : 'Not Found'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-semibold text-gray-900">{platform.score}%</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        platform.overallFound ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {platform.overallFound ? 'Found' : 'Not Found'}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4">
                    {report.businessName} was {platform.overallFound ? 'found' : 'not found'} when searching for {report.service} services in {report.location} on {getPlatformDisplayName(platform.platform)}
                  </p>

                  <button
                    onClick={() => toggleQueryExpansion(platform.platform)}
                    className="flex items-center text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View Search Details ({platform.queries.length} queries)
                    <svg 
                      className={`w-4 h-4 ml-1 transform transition-transform ${expandedQueries.has(platform.platform) ? 'rotate-180' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {expandedQueries.has(platform.platform) && (
                    <div className="mt-4 space-y-4">
                      {platform.queries.map((query, index) => (
                        <QueryDetails key={query.queryId} query={query} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Component for displaying individual query details
function QueryDetails({ query }: { query: SearchResult }) {
  const getQueryTypeLabel = (queryId: string) => {
    switch (queryId) {
      case 'direct_recommendation': return 'Direct Recommendation';
      case 'best_options': return 'Best Options';
      case 'location_based': return 'Location Based Search';
      case 'top_rated': return 'Top Rated';
      case 'local_search': return 'Local Search';
      default: return queryId;
    }
  };

  return (
    <div className="border-l-4 border-blue-500 pl-4 bg-gray-50 p-4 rounded-r-lg">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium text-gray-900">{getQueryTypeLabel(query.queryId)}</h4>
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
          query.found ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {query.found ? 'Found' : 'Not Found'}
        </span>
      </div>
      
      <div className="mb-2">
        <div className="text-xs text-gray-500 mb-1">Query confidence: {query.confidence}%</div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full" 
            style={{ width: `${query.confidence}%` }}
          ></div>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center mb-1">
            <svg className="w-4 h-4 text-gray-500 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-3.657-.765L3 20l1.765-5.343A8.958 8.958 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
            <span className="text-sm font-medium text-gray-700">Query:</span>
          </div>
          <p className="text-sm text-gray-600 italic">{query.query}</p>
        </div>

        <div>
          <div className="flex items-center mb-1">
            <svg className="w-4 h-4 text-gray-500 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-2-2V10a2 2 0 012-2h2" />
            </svg>
            <span className="text-sm font-medium text-gray-700">Response:</span>
          </div>
          <div className="text-sm text-gray-600 bg-white p-3 rounded border max-h-32 overflow-y-auto">
            {query.response}
          </div>
        </div>

        {query.found && query.businessMentions.length > 0 && (
          <div>
            <ul className="text-xs text-green-700 mt-1">
              {query.businessMentions.map((mention, idx) => (
                <li key={idx} className="truncate">• {mention}</li>
              ))}
            </ul>
            {query.position && (
              <div className="text-xs text-green-600 mt-1">
                Position in results: #{query.position}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
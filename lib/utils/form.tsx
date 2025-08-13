import React from 'react';
import { Question } from '../../types';

// Utility function to render form field based on question type
export function renderFormField(
  question: Question,
  value: string,
  onChange: (value: string) => void,
  className?: string
) {
  const baseClassName = className || "w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors bg-white text-gray-900 placeholder-gray-500";

  switch (question.type) {
    case 'dropdown':
      return (
        <select
          id={question.id}
          name={question.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={baseClassName}
          required={question.required}
        >
          <option value="" disabled>
            {question.placeholder || `Select ${question.label.toLowerCase()}`}
          </option>
          {question.options?.map((option, index) => (
            <option key={index} value={option} className="text-gray-900 bg-white">
              {option}
            </option>
          ))}
        </select>
      );

    case 'email':
      return (
        <input
          type="email"
          id={question.id}
          name={question.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          className={baseClassName}
          required={question.required}
        />
      );

    case 'url':
      return (
        <input
          type="url"
          id={question.id}
          name={question.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          className={baseClassName}
          required={question.required}
        />
      );

    case 'text':
    default:
      return (
        <input
          type="text"
          id={question.id}
          name={question.id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.placeholder}
          className={baseClassName}
          required={question.required}
        />
      );
  }
}

// Utility function to validate form data
export function validateForm(questions: Question[], formData: Record<string, string>) {
  const errors: Record<string, string> = {};

  for (const question of questions) {
    if (question.required && !formData[question.id]?.trim()) {
      errors[question.id] = `${question.label} is required`;
      continue;
    }

    const value = formData[question.id];
    if (!value) continue;

    // Type-specific validation
    switch (question.type) {
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errors[question.id] = 'Please enter a valid email address';
        }
        break;

      case 'url':
        try {
          new URL(value.startsWith('http') ? value : `https://${value}`);
        } catch {
          errors[question.id] = 'Please enter a valid website URL';
        }
        break;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

// Utility function to get input type string for form inputs
export function getInputType(questionType: Question['type']): string {
  switch (questionType) {
    case 'email':
      return 'email';
    case 'url':
      return 'url';
    case 'text':
    default:
      return 'text';
  }
}
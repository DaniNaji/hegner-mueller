import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '@/context/DataContext';
import { ArrowLeft, CheckCircle2, Clock, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Hoch': return 'bg-red-100 text-red-800';
    case 'Mittel': return 'bg-yellow-100 text-yellow-800';
    case 'Niedrig': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getCategoryColor = (category) => {
  const colors = {
    'Allgemein': 'bg-gray-100 text-gray-800',
    'Bonitätsprüfung': 'bg-blue-100 text-blue-800',
    'Baufinanzierung': 'bg-green-100 text-green-800',
    'Privatkredit': 'bg-purple-100 text-purple-800',
    'Unternehmenskredit': 'bg-blue-100 text-blue-800'
  };
  return colors[category] || 'bg-gray-100 text-gray-800';
};

export default function GuideDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getGuideById } = useData();
  const guide = getGuideById(id);

  if (!guide) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Guide nicht gefunden</p>
        <Button onClick={() => navigate('/dashboard')} className="mt-4">
          Zurück zum Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Zurück zum Dashboard
        </button>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        <Badge className={getCategoryColor(guide.category)}>
          {guide.category}
        </Badge>
        {guide.tags.map((tag, idx) => (
          <Badge key={idx} variant="outline" className="bg-gray-100 text-gray-700">
            {tag}
          </Badge>
        ))}
      </div>

      {/* Title and Description */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{guide.title}</h1>
        <p className="text-gray-600 text-lg">{guide.description}</p>
      </div>

      {/* Work Steps */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <CheckCircle2 className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Arbeitsschritte</h2>
        </div>

        <div className="space-y-4">
          {guide.stepDetails && guide.stepDetails.length > 0 ? (
            guide.stepDetails.map((step, index) => (
              <div key={step.id} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  index < 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600 border-2 border-gray-300'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{step.title}</h3>
                  <p className="text-gray-600 mb-3">{step.description}</p>
                  {step.detailedInstructions && step.detailedInstructions.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                      {step.detailedInstructions.map((instruction, instIndex) => (
                        <div key={instIndex} className="flex items-start gap-2">
                          <span className="text-gray-500 mt-1">{instIndex + 1}.</span>
                          <p className="text-gray-700">{instruction}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Keine Schritte definiert</p>
            </div>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="flex items-center gap-6 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{guide.steps} Schritte</span>
        </div>
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4" />
          <span>{guide.files} Dateien</span>
        </div>
      </div>
    </div>
  );
}


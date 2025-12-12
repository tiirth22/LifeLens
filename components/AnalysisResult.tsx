import React from 'react';
import { VisionRefinementResponse, IssueDetected, CaptureStep } from '../types';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Target, 
  Move, 
  Eye, 
  Sun, 
  Maximize2, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight,
  RotateCw,
  Zap,
  ShieldAlert
} from 'lucide-react';

interface AnalysisResultProps {
  data: VisionRefinementResponse;
  onRetake: () => void;
}

const getConfidenceColor = (score: number) => {
  if (score >= 0.8) return 'text-emerald-400';
  if (score >= 0.5) return 'text-yellow-400';
  return 'text-red-400';
};

const getConfidenceBg = (score: number) => {
  if (score >= 0.8) return 'bg-emerald-500/10 border-emerald-500/20';
  if (score >= 0.5) return 'bg-yellow-500/10 border-yellow-500/20';
  return 'bg-red-500/10 border-red-500/20';
};

const IssueBadge: React.FC<{ issue: IssueDetected }> = ({ issue }) => {
  const formatType = (type: string) => type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
      <div>
        <h4 className="font-semibold text-red-200 text-sm">{formatType(issue.type)}</h4>
        <p className="text-xs text-red-300/80 mt-1 leading-relaxed">{issue.explanation}</p>
      </div>
    </div>
  );
};

const HintIcon: React.FC<{ type: 'distance' | 'angle' | 'lighting', value: string }> = ({ type, value }) => {
  if (value === 'not_applicable') return null;

  let Icon = Target;
  let text = '';
  let color = 'text-blue-400';

  if (type === 'distance') {
    if (value === 'closer') { Icon = Maximize2; text = 'Move Closer'; }
    if (value === 'farther') { Icon = Maximize2; text = 'Move Back'; } // Using Maximize2 generically
    if (value === 'maintain_distance') { Icon = Target; text = 'Hold Distance'; }
  } else if (type === 'angle') {
    if (value.includes('top')) { Icon = ArrowDown; text = 'Top View'; }
    if (value.includes('side')) { Icon = ArrowRight; text = 'Side View'; }
    if (value.includes('front')) { Icon = Target; text = 'Front View'; }
    if (value.includes('lower')) { Icon = ArrowUp; text = 'Lower Angle'; }
    if (value.includes('higher')) { Icon = ArrowDown; text = 'Higher Angle'; }
    if (value.includes('rotation')) { Icon = RotateCw; text = 'Rotate'; }
    color = 'text-purple-400';
  } else if (type === 'lighting') {
    Icon = Sun;
    text = 'Adjust Light';
    if (value.includes('turn_on')) text = 'Turn On Light';
    if (value.includes('face_toward')) text = 'Face Light';
    color = 'text-yellow-400';
  }

  return (
    <div className={`flex items-center gap-1.5 text-xs font-medium ${color} bg-white/5 px-2 py-1 rounded-full`}>
      <Icon className="w-3.5 h-3.5" />
      <span>{text}</span>
    </div>
  );
};

const StepCard: React.FC<{ step: CaptureStep }> = ({ step }) => {
  return (
    <div className="relative pl-8 pb-8 last:pb-0 border-l border-slate-700 last:border-0">
      <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center border-2 border-slate-900 text-xs font-bold text-white shadow-lg shadow-blue-500/20">
        {step.step_number}
      </div>
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 hover:border-blue-500/30 transition-colors">
        <p className="text-slate-100 font-medium text-lg mb-2">{step.instruction}</p>
        <p className="text-slate-400 text-sm mb-4 leading-relaxed">{step.rationale}</p>
        
        <div className="flex flex-wrap gap-2 mb-3">
          <HintIcon type="distance" value={step.distance_hint} />
          <HintIcon type="angle" value={step.angle_hint} />
          <HintIcon type="lighting" value={step.lighting_hint} />
        </div>

        {step.safety_advice && (
          <div className="flex items-start gap-2 bg-orange-900/20 border border-orange-500/20 p-2.5 rounded-lg">
             <ShieldAlert className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
             <p className="text-xs text-orange-200">{step.safety_advice}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, onRetake }) => {
  const { current_scene_analysis, capture_instructions, confidence_summary, minimum_success_criteria } = data;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* Header Summary */}
      <div className={`p-5 rounded-2xl border ${getConfidenceBg(confidence_summary.overall_confidence)} transition-all`}>
        <div className="flex justify-between items-start mb-2">
          <h2 className="text-lg font-bold text-slate-100">Analysis Complete</h2>
          <span className={`text-2xl font-bold ${getConfidenceColor(confidence_summary.overall_confidence)}`}>
            {Math.round(confidence_summary.overall_confidence * 100)}%
          </span>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{confidence_summary.notes}</p>
      </div>

      {/* Issues Detected */}
      {current_scene_analysis.issues_detected.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Issues Detected
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {current_scene_analysis.issues_detected.map((issue, idx) => (
              <IssueBadge key={idx} issue={issue} />
            ))}
          </div>
        </div>
      )}

      {/* Missing Details */}
      {current_scene_analysis.critical_missing_details.length > 0 && (
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
           <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4" /> Missing Details
          </h3>
           <ul className="list-disc list-inside space-y-1">
            {current_scene_analysis.critical_missing_details.map((detail, idx) => (
              <li key={idx} className="text-slate-300 text-sm">{detail}</li>
            ))}
           </ul>
        </div>
      )}

      {/* Instructions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Move className="w-4 h-4" /> Refinement Plan
          </h3>
          <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-full">
            ~{capture_instructions.estimated_shots_needed} shots needed
          </span>
        </div>
        
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
           <h4 className="text-white font-medium mb-6 text-center text-lg">{capture_instructions.primary_goal}</h4>
           <div className="pl-2">
             {capture_instructions.steps.map((step) => (
               <StepCard key={step.step_number} step={step} />
             ))}
           </div>
        </div>
      </div>

       {/* Success Criteria */}
       <div className="bg-emerald-900/10 border border-emerald-500/20 p-5 rounded-xl">
         <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Success Criteria
          </h3>
         <ul className="space-y-2">
           {minimum_success_criteria.map((criteria, idx) => (
             <li key={idx} className="flex items-start gap-2 text-sm text-emerald-100/80">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
               {criteria}
             </li>
           ))}
         </ul>
       </div>

       {/* Unresolvable Fallback */}
       {data.if_unresolvable && (
          <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">If unable to resolve</h4>
            <p className="text-sm text-slate-400">{data.if_unresolvable.fallback_action}</p>
          </div>
       )}

      {/* Action Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-900 via-slate-900 to-transparent">
        <button 
          onClick={onRetake}
          className="w-full max-w-2xl mx-auto bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <Zap className="w-5 h-5" />
          Start New Capture
        </button>
      </div>
    </div>
  );
};
